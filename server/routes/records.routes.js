import express from 'express'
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

// GET /api/records/all (Retorna todos os registos consolidados para o Frontend)
router.get('/all', protect, async (req, res) => {
  try {
    const [strategic, criminal, operational, digital] = await Promise.all([
      StrategicRecord.find().sort({ createdAt: -1 }),
      CriminalRecord.find().sort({ createdAt: -1 }),
      OperationalRecord.find().sort({ createdAt: -1 }),
      DigitalRecord.find().sort({ createdAt: -1 }),
    ])

    const all = [
      ...strategic.map((r) => ({ ...r.toObject(), module: 'strategic' })),
      ...criminal.map((r) => ({ ...r.toObject(), module: 'criminal' })),
      ...operational.map((r) => ({ ...r.toObject(), module: 'operational' })),
      ...digital.map((r) => ({ ...r.toObject(), module: 'digital' })),
    ]

    res.json({
      success: true,
      counts: {
        strategic: strategic.length,
        criminal: criminal.length,
        operational: operational.length,
        digital: digital.length,
        total: all.length,
      },
      data: {
        strategic,
        criminal,
        operational,
        digital,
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
    const Model = getModel(req.params.module)
    if (!Model) {
      return res.status(400).json({ success: false, message: 'Módulo inválido.' })
    }

    const filter = {}
    if (req.query.province) filter.province = req.query.province
    if (req.query.status) filter.status = req.query.status
    if (req.query.category) filter.category = req.query.category

    const records = await Model.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, count: records.length, data: records })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/records/:module (Criação com RBAC e gatilho de IA em segundo plano)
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

      // Código automático se não fornecido
      if (!req.body.code) {
        const count = await Model.countDocuments()
        const modPrefix = module === 'strategic' ? 'MOD1' : module === 'criminal' ? 'MOD2' : module === 'operational' ? 'MOD3' : 'MOD4'
        req.body.code = `${modPrefix}-2026-${String(count + 1).padStart(3, '0')}`
      }

      const newRecord = await Model.create({
        ...req.body,
        createdBy: req.user._id,
      })

      // Desencadeia cálculo de IA se for Módulos 1, 2 ou 3 com agrupamento em lote de 3s
      if (['strategic', 'criminal', 'operational'].includes(module)) {
        triggerDebouncedAnalysis({
          module,
          action: 'CREATE',
          recordId: newRecord.code,
        })
      }

      res.status(201).json({
        success: true,
        message: 'Registo policial criado com sucesso.',
        data: newRecord,
      })
    } catch (err) {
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

      const updated = await Model.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Registo não encontrado.' })
      }

      if (['strategic', 'criminal', 'operational'].includes(module)) {
        triggerDebouncedAnalysis({
          module,
          action: 'UPDATE',
          recordId: updated.code,
        })
      }

      res.json({ success: true, message: 'Registo actualizado com sucesso.', data: updated })
    } catch (err) {
      res.status(400).json({ success: false, error: err.message })
    }
  }
)

// DELETE /api/records/:module/:id
router.delete(
  '/:module/:id',
  protect,
  authorize('admin', 'comandante'),
  auditAction('DELETE_RECORD', 'records'),
  async (req, res) => {
    try {
      const { module, id } = req.params
      const Model = getModel(module)
      if (!Model) return res.status(400).json({ success: false, message: 'Módulo inválido.' })

      const deleted = await Model.findByIdAndDelete(id)
      if (!deleted) return res.status(404).json({ success: false, message: 'Registo não encontrado.' })

      if (['strategic', 'criminal', 'operational'].includes(module)) {
        triggerDebouncedAnalysis({
          module,
          action: 'DELETE',
          recordId: deleted.code,
        })
      }

      res.json({ success: true, message: 'Registo removido do sistema.', data: deleted })
    } catch (err) {
      res.status(500).json({ success: false, error: err.message })
    }
  }
)

export default router
