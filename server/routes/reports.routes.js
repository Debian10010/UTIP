import express from 'express'
import IntelligenceReport from '../models/IntelligenceReport.js'
import AIAnalysis from '../models/AIAnalysis.js'
import { protect, authorize } from '../middleware/auth.js'
import {
  generate18SectionOfficialReport,
  buildOfficialPDFReport,
  buildOfficialExcelReport,
} from '../services/reportGenerator.js'
import { runFullAIAnalysis } from '../services/aiEngine.js'

const router = express.Router()

// GET /api/reports (Lista todos os relatórios)
router.get('/', protect, async (req, res) => {
  try {
    const reports = await IntelligenceReport.find().sort({ createdAt: -1 })
    res.json({ success: true, count: reports.length, data: reports })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/reports/generate (Gera novo relatório oficial de 18 secções)
router.post('/generate', protect, authorize('admin', 'comandante', 'analista'), async (req, res) => {
  try {
    let analysis = await AIAnalysis.findOne().sort({ createdAt: -1 })
    if (!analysis) {
      analysis = await runFullAIAnalysis()
    }

    const report = await generate18SectionOfficialReport(analysis, req.user)
    res.status(201).json({
      success: true,
      message: 'Relatório oficial de 18 secções institucionais gerado com sucesso.',
      data: report,
    })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// GET /api/reports/:id/pdf (Download do relatório em PDF)
router.get('/:id/pdf', protect, async (req, res) => {
  try {
    const report = await IntelligenceReport.findById(req.params.id)
    if (!report) return res.status(404).json({ success: false, message: 'Relatório não encontrado.' })

    const analysis = await AIAnalysis.findOne().sort({ createdAt: -1 })
    const pdfBuffer = buildOfficialPDFReport(report, analysis)

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${report.reportCode}.pdf"`)
    res.send(pdfBuffer)
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// GET /api/reports/:id/excel (Download do relatório em Excel)
router.get('/:id/excel', protect, async (req, res) => {
  try {
    const report = await IntelligenceReport.findById(req.params.id)
    if (!report) return res.status(404).json({ success: false, message: 'Relatório não encontrado.' })

    const analysis = await AIAnalysis.findOne().sort({ createdAt: -1 })
    const excelBuffer = buildOfficialExcelReport(report, analysis)

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="${report.reportCode}.xlsx"`)
    res.send(excelBuffer)
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
