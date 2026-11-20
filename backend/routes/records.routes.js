import express from 'express'
import mongoose from 'mongoose'
import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'
import { protect, authorize } from '../middleware/auth.js'
import { auditAction } from '../middleware/audit.js'
import { triggerDebouncedAnalysis } from '../services/aiEngine.js'

const router = express.Router()

const getModel = (moduleName) => {
  switch (moduleName) {
    case 'strategic':
      return StrategicRecord
    case 'criminal':
      return CriminalRecord
    case 'operational':
      return OperationalRecord
    case 'digital':
      return DigitalRecord
    default:
      return null
  }
}

const mapItem = (doc, mod) => {
  const obj = doc.toObject ? doc.toObject() : doc
  return {
    ...obj,
    id: obj._id ? obj._id.toString() : obj.id,
    module: obj.module || mod,
  }
}

const moduleNumberMap = {
  strategic: 1,
  criminal: 2,
  operational: 3,
  digital: 4,
}

// GET /api/records/all (Retorna todos os registos consolidados para o Frontend respeitando âmbito territorial e institucional)
router.get('/all', protect, async (req, res) => {
  try {
    const u = req.user
    const isGlobal =
      u.role === 'admin' ||
      u.role === 'admin_nacional' ||
      u.territorialLevel === 'Nacional' ||
      u.permissions?.includes('all') ||
      u.permissions?.includes('administracao')

    // Âmbito territorial: utilizadores provinciais/distritais só acedem aos dados da sua circunscrição
    const baseFilter = {}
    if (!isGlobal && u.province && u.province !== 'Nacional') {
      baseFilter.province = u.province
    }

    // Âmbito modular: apenas módulos expressamente autorizados para o perfil
    const authMods = u.authorizedModules || [1, 2, 3, 4]
    const canM1 = isGlobal || authMods.includes(1)
    const canM2 = isGlobal || authMods.includes(2)
    const canM3 = isGlobal || authMods.includes(3)
    const canM4 = isGlobal || authMods.includes(4)

    const [strategic, criminal, operational, digital] = await Promise.all([
      canM1 ? StrategicRecord.find(baseFilter).sort({ createdAt: -1 }) : Promise.resolve([]),
      canM2 ? CriminalRecord.find(baseFilter).sort({ createdAt: -1 }) : Promise.resolve([]),
      canM3 ? OperationalRecord.find(baseFilter).sort({ createdAt: -1 }) : Promise.resolve([]),
      canM4 ? DigitalRecord.find(baseFilter).sort({ createdAt: -1 }) : Promise.resolve([]),
    ])

    const s = strategic.map((r) => mapItem(r, 'strategic'))
    const c = criminal.map((r) => mapItem(r, 'criminal'))
    const o = operational.map((r) => mapItem(r, 'operational'))
    const d = digital.map((r) => mapItem(r, 'digital'))
    const all = [...s, ...c, ...o, ...d]

    res.json({
      success: true,
      counts: {
        strategic: s.length,
        criminal: c.length,
        operational: o.length,
        digital: d.length,
        total: all.length,
      },
      data: {
        strategic: s,
        criminal: c,
        operational: o,
        digital: d,
        all,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao carregar dados consolidados.', error: err.message })
  }
})

// GET /api/records/:module
router.get('/:module', protect, async (req, res) => {
  try {
    const { module } = req.params
    const Model = getModel(module)
    if (!Model) {
      return res.status(400).json({ success: false, message: 'Módulo inválido.' })
    }

    const u = req.user
    const isGlobal =
      u.role === 'admin' ||
      u.role === 'admin_nacional' ||
      u.permissions?.includes('all') ||
      u.permissions?.includes('administracao')

    const modNum = moduleNumberMap[module]
    if (!isGlobal && u.authorizedModules && !u.authorizedModules.includes(modNum)) {
      return res.status(403).json({
        success: false,
        message: `Acesso interdito ao Módulo ${modNum}. O seu perfil institucional (${u.institution}) não tem autorização para este módulo.`,
      })
    }

    const filter = {}
    // Restrição territorial
    if (!isGlobal && u.province && u.province !== 'Nacional') {
      filter.province = u.province
    } else if (req.query.province) {
      filter.province = req.query.province
    }

    if (req.query.status) filter.status = req.query.status
    if (req.query.category) filter.category = req.query.category

    const records = await Model.find(filter).sort({ createdAt: -1 })
    const mapped = records.map((r) => mapItem(r, module))
    res.json({ success: true, count: mapped.length, data: mapped })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/records/:module (Criação de novos registos com validação e persistência no MongoDB Atlas)
router.post(
  '/:module',
  protect,
  authorize('admin', 'comandante', 'analista', 'responsavel_provincial', 'operador'),
  auditAction('CREATE_RECORD', 'records'),
  async (req, res) => {
    try {
      const { module } = req.params
      const Model = getModel(module)
      if (!Model) {
        return res.status(400).json({ success: false, message: 'Módulo inválido.' })
      }

      // Código institucional único se não fornecido
      const now = new Date()
      const year = now.getFullYear()
      if (!req.body.code) {
        const count = await Model.countDocuments()
        const modPrefix =
          module === 'strategic' ? 'MOD1' : module === 'criminal' ? 'MOD2' : module === 'operational' ? 'MOD3' : 'MOD4'
        req.body.code = `${modPrefix}-${year}-${String(count + 1).padStart(3, '0')}`
      } else {
        const existing = await Model.findOne({ code: req.body.code })
        if (existing) {
          req.body.code = `${req.body.code}-${Date.now().toString().slice(-4)}`
        }
      }

      const today = now.toISOString().split('T')[0]

      // Normalização e salvaguarda de campos obrigatórios
      if (module === 'strategic') {
        req.body.collectionDate = req.body.collectionDate || req.body.date || today
        req.body.description = req.body.description || req.body.indicator || 'Recolha de informação estratégica'
        req.body.category = req.body.category || 'Segurança e estabilidade pública'
      } else if (module === 'criminal') {
        req.body.collectionDate = req.body.collectionDate || req.body.date || today
        req.body.category = req.body.category || 'Outras categorias criminais'
        req.body.occurrences = Number(req.body.occurrences) || 0
      } else if (module === 'operational') {
        req.body.registrationDate = req.body.registrationDate || req.body.collectionDate || req.body.date || today
        req.body.category = req.body.category || 'Actividade Operacional'
      } else if (module === 'digital') {
        req.body.registrationDate = req.body.registrationDate || req.body.date || today
        req.body.digitalDomain = req.body.digitalDomain || 'Sistemas de informação'
        req.body.recordCategory = req.body.recordCategory || 'Registo Digital'
      }

      // Registo real (não simulado)
      req.body.province = req.body.province || 'Maputo Cidade'
      req.body.simulated = false
      req.body.createdBy = req.user ? req.user._id : null

      const newRecord = await Model.create(req.body)

      // Desencadeia cálculo de IA em segundo plano
      if (['strategic', 'criminal', 'operational'].includes(module)) {
        try {
          triggerDebouncedAnalysis({
            module,
            action: 'CREATE',
            recordId: newRecord.code,
          })
        } catch (e) {
          console.warn('Alerta background AI engine:', e.message)
        }
      }

      const returned = mapItem(newRecord, module)

      res.status(201).json({
        success: true,
        message: 'Registo policial criado com sucesso no MongoDB Atlas.',
        data: returned,
      })
    } catch (err) {
      console.error('Erro ao validar e criar registo no MongoDB Atlas:', err)
      res.status(400).json({ success: false, message: 'Erro ao validar e criar registo.', error: err.message })
    }
  }
)

// PUT /api/records/:module/:id
router.put(
  '/:module/:id',
  protect,
  authorize('admin', 'comandante', 'analista', 'responsavel_provincial'),
  auditAction('UPDATE_RECORD', 'records'),
  async (req, res) => {
    try {
      const { module, id } = req.params
      const Model = getModel(module)
      if (!Model) return res.status(400).json({ success: false, message: 'Módulo inválido.' })

      const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { code: id }
      const updated = await Model.findOneAndUpdate(filter, req.body, { new: true, runValidators: true })

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Registo não encontrado no MongoDB Atlas.' })
      }

      if (['strategic', 'criminal', 'operational'].includes(module)) {
        try {
          triggerDebouncedAnalysis({
            module,
            action: 'UPDATE',
            recordId: updated.code,
          })
        } catch (e) {
          console.warn('Alerta background AI engine:', e.message)
        }
      }

      const returned = mapItem(updated, module)

      res.json({ success: true, message: 'Registo actualizado com sucesso.', data: returned })
    } catch (err) {
      res.status(400).json({ success: false, error: err.message })
    }
  }
)

// DELETE /api/records/:module/:id
router.delete(
  '/:module/:id',
  protect,
  authorize('admin', 'comandante', 'analista'),
  auditAction('DELETE_RECORD', 'records'),
  async (req, res) => {
    try {
      const { module, id } = req.params
      const Model = getModel(module)
      if (!Model) return res.status(400).json({ success: false, message: 'Módulo inválido.' })

      const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { code: id }
      const deleted = await Model.findOneAndDelete(filter)
      if (!deleted) return res.status(404).json({ success: false, message: 'Registo não encontrado no MongoDB Atlas.' })

      if (['strategic', 'criminal', 'operational'].includes(module)) {
        try {
          triggerDebouncedAnalysis({
            module,
            action: 'DELETE',
            recordId: deleted.code,
          })
        } catch (e) {
          console.warn('Alerta background AI engine:', e.message)
        }
      }

      res.json({ success: true, message: 'Registo removido da base de dados.', data: deleted })
    } catch (err) {
      res.status(500).json({ success: false, error: err.message })
    }
  }
)

export default router
