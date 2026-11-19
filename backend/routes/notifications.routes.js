import express from 'express'
import Notification from '../models/Notification.js'
import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(100)
    const unreadCount = await Notification.countDocuments({ isRead: false })
    const pendingValidationCount = await Notification.countDocuments({ validationStatus: 'Pendente' })
    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      pendingValidationCount,
      data: notifications,
    })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true })
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// PUT /api/notifications/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true })
    res.json({ success: true, message: 'Todas as notificações foram marcadas como lidas.' })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// PUT /api/notifications/:id/validate (Validação Humana por Autoridade PRM)
router.put('/:id/validate', protect, authorize('admin', 'admin_nacional', 'direcao_nacional', 'comandante', 'validador', 'analista'), async (req, res) => {
  try {
    const { status = 'Homologado', notes = '' } = req.body
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      {
        validationStatus: status,
        validatedBy: req.user?.name || 'Oficial de Inteligência',
        validatedAt: new Date(),
        actionRequired: status === 'Homologado' ? 'Alerta Emitido e Despachado' : 'Alerta Arquivado',
      },
      { new: true }
    )
    res.json({ success: true, message: `Alerta ${status.toLowerCase()} com sucesso.`, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/notifications/generate-alerts (Motor Automático de Alertas Analíticos - Secção 8)
export async function scanAndGenerateAlerts() {
  const [strategic, criminal, operational, digital] = await Promise.all([
    StrategicRecord.find().lean(),
    CriminalRecord.find().lean(),
    OperationalRecord.find().lean(),
    DigitalRecord.find().lean(),
  ])

  const newAlerts = []

  // 1. Aumento estatístico significativo / variação criminal > 15%
  for (const c of criminal) {
    const curr = Number(c.occurrences) || 0
    const prev = Number(c.previousOccurrences) || 0
    if (prev > 0 && curr > prev) {
      const pct = Math.round(((curr - prev) / prev) * 100)
      if (pct >= 20) {
        newAlerts.push({
          title: `Alerta Analítico: Aumento de ${pct}% em ${c.category}`,
          message: `Identificado aumento estatístico relevante em ${c.province}: ${curr} ocorrências vs ${prev} no período anterior (${pct > 0 ? '+' : ''}${pct}%).`,
          type: 'aumento_estatistico',
          severity: pct >= 40 ? 'critica' : 'alta',
          province: c.province,
          module: 'criminal',
          actionRequired: 'Avaliação de reforço de patrulhamento e validação humana',
          sourceType: 'Motor de IA Analítica (M2)',
          evidenceIndicators: [`Ocorrências actuais: ${curr}`, `Ocorrências anteriores: ${prev}`, `Variação: +${pct}%`],
          targetRoles: ['admin_nacional', 'direcao_nacional', 'analista', 'validador'],
        })
      }
    }
  }

  // 2. Registos prioritários por validar
  const unvalidatedPriority = [
    ...strategic.filter((r) => r.status !== 'Validado' && (r.priority === 'Crítica' || r.impactPotential === 'Crítico')),
    ...criminal.filter((r) => r.status !== 'Validado' && (r.analyticalPriority === 'Urgente' || r.communityImpact === 'Crítico')),
    ...operational.filter((r) => r.status !== 'Validado' && r.priorityLevel === 'Crítica'),
    ...digital.filter((r) => r.status !== 'Validado' && r.priority === 'Crítica'),
  ]

  if (unvalidatedPriority.length > 0) {
    newAlerts.push({
      title: `Alerta de Conformidade: ${unvalidatedPriority.length} Registos Críticos Pendentes de Validação`,
      message: `Existem ${unvalidatedPriority.length} fichas prioritárias/críticas que necessitam de homologação formal antes da consolidação executiva.`,
      type: 'sistema',
      severity: 'alta',
      province: 'Nacional',
      module: 'ai',
      actionRequired: 'Apreciação urgente pelos responsáveis de validação',
      sourceType: 'Auditoria de Processos UTIP',
      evidenceIndicators: unvalidatedPriority.slice(0, 4).map((r) => `${r.code || 'Registo'}: ${r.province}`),
      targetRoles: ['validador', 'direcao_nacional', 'admin_nacional'],
    })
  }

  // 3. Degradação de serviços digitais (Módulo 4)
  for (const d of digital) {
    const avail = Number(d.serviceAvailability)
    if (avail !== null && avail !== undefined && avail < 95 && avail > 0) {
      newAlerts.push({
        title: `Alerta Técnico: Disponibilidade Reduzida (${avail}%) em ${d.systemType || 'Sistemas Centrais'}`,
        message: `O serviço reportou disponibilidade de ${avail}%, abaixo do limiar institucional de 95% em ${d.province}.`,
        type: 'ciberseguranca',
        severity: avail < 90 ? 'critica' : 'media',
        province: d.province,
        module: 'digital',
        actionRequired: 'Verificação de continuidade de negócio e suporte técnico',
        sourceType: 'Monitorização Digital UTIP (M4)',
        evidenceIndicators: [`Disponibilidade: ${avail}%`, `Estado: ${d.systemState || 'Degradado'}`],
        targetRoles: ['admin_nacional', 'analista'],
      })
    }
  }

  // 4. Lacunas relevantes de informação
  const allWithGaps = [...strategic, ...criminal, ...operational, ...digital].filter(
    (r) => r.informationGaps && r.informationGaps.trim().length > 5
  )
  if (allWithGaps.length >= 3) {
    newAlerts.push({
      title: `Alerta de Qualidade: Lacunas de Informação em ${allWithGaps.length} Fichas Provinciais`,
      message: `Múltiplas unidades reportaram séries em falta ou confirmações pendentes, o que pode condicionar a precisão da inferência estatística.`,
      type: 'lacuna_critica',
      severity: 'media',
      province: 'Nacional',
      module: 'ai',
      actionRequired: 'Solicitar actualização de dados às unidades de recolha',
      sourceType: 'Motor de Qualidade e Governação UTIP',
      evidenceIndicators: allWithGaps.slice(0, 3).map((r) => `${r.province}: ${r.informationGaps.slice(0, 50)}...`),
      targetRoles: ['direcao_nacional', 'responsavel_provincial', 'analista'],
    })
  }

  // Salvar alertas não duplicados
  let inserted = 0
  for (const a of newAlerts) {
    const existing = await Notification.findOne({
      title: a.title,
      province: a.province,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    })
    if (!existing) {
      await Notification.create(a)
      inserted++
    }
  }

  return { totalScanned: newAlerts.length, newlyCreated: inserted }
}

router.post('/scan', protect, async (req, res) => {
  try {
    const result = await scanAndGenerateAlerts()
    res.json({ success: true, message: 'Varredura de alertas analíticos concluída.', data: result })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
