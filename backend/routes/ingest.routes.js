import express from 'express'
import multer from 'multer'
import { protect, authorize } from '../middleware/auth.js'
import { ingestAllExcelFiles, ingestUploadedExcel } from '../services/excelIngestion.js'
import { runFullAIAnalysis } from '../services/aiEngine.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } })

// POST /api/ingest/reload — recarrega todos os questionários simulados (admin)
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

// POST /api/ingest/upload — importa um ficheiro Excel de um módulo específico
// Body: multipart/form-data, field "file" (.xlsx), field/query "module" (1, 2, 3)
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    const moduleNumber = Number(req.body.module || req.query.module)
    if (!moduleNumber || ![1, 2, 3].includes(moduleNumber)) {
      return res.status(400).json({ success: false, message: 'Parâmetro "module" inválido. Use 1, 2 ou 3.' })
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Nenhum ficheiro recebido. Envie um ficheiro .xlsx.' })
    }

    const result = await ingestUploadedExcel(req.file.buffer, moduleNumber)

    // Trigger AI analysis after ingestion (non-blocking)
    runFullAIAnalysis().catch(err => console.warn('⚠️ AI analysis warning:', err.message))

    res.json({
      success: true,
      message: `Módulo ${moduleNumber}: ${result.count} registos importados com sucesso.`,
      module: moduleNumber,
      ingested: result.count,
      errors: result.errors,
      filename: req.file.originalname,
    })
  } catch (err) {
    console.error('❌ Erro ao importar ficheiro Excel:', err)
    res.status(500).json({ success: false, message: 'Erro interno ao processar o ficheiro Excel.', error: err.message })
  }
})

export default router
