import express from 'express'
import { protect, authorize } from '../middleware/auth.js'
import { ingestAllExcelFiles } from '../services/excelIngestion.js'
import { runFullAIAnalysis } from '../services/aiEngine.js'

const router = express.Router()

// POST /api/ingest/reload (Recarrega todos os 4 questionários de simulação Excel)
router.post('/reload', protect, authorize('admin', 'comandante'), async (req, res) => {
  try {
    const results = await ingestAllExcelFiles()
    const analysis = await runFullAIAnalysis()

    res.json({
      success: true,
      message: 'Ingestão dos questionários e avaliação de IA concluídas com sucesso.',
      ingested: results,
      analysisSummary: analysis.summaryText,
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao recarregar folhas Excel.', error: err.message })
  }
})

export default router
