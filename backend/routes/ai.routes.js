import { askClaudeDigitalIntelligence } from '../services/claudeService.js'
import express from 'express'
import AIAnalysis from '../models/AIAnalysis.js'
import RiskAssessment from '../models/RiskAssessment.js'
import AnalysisJob from '../models/AnalysisJob.js'
import { protect, authorize } from '../middleware/auth.js'
import { runFullAIAnalysis, triggerDebouncedAnalysis } from '../services/aiEngine.js'

const router = express.Router()

// GET /api/ai/latest (Obter a avaliação de IA mais recente)
router.get('/latest', protect, async (req, res) => {
  try {
    let analysis = await AIAnalysis.findOne().sort({ createdAt: -1 })
    if (!analysis) {
      // Se ainda não existir, calcula imediatamente
      analysis = await runFullAIAnalysis()
    }
    res.json({ success: true, data: analysis })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao carregar análise de IA.', error: err.message })
  }
})

// POST /api/ai/recalculate (Forçar recálculo imediato de IA)
router.post('/recalculate', protect, authorize('admin', 'comandante', 'analista'), async (req, res) => {
  try {
    triggerDebouncedAnalysis({ module: 'manual_request', action: 'RECALCULATE' })
    res.json({
      success: true,
      message: 'Recálculo de inteligência policial agendado com sucesso (agrupamento de 3s).',
    })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// GET /api/ai/risk-map (Mapa de Risco Provincial)
router.get('/risk-map', protect, async (req, res) => {
  try {
    const assessments = await RiskAssessment.find().sort({ compositeRiskScore: -1 })
    res.json({ success: true, count: assessments.length, data: assessments })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// GET /api/ai/jobs (Histórico de processamento em segundo plano)
router.get('/jobs', protect, async (req, res) => {
  try {
    const jobs = await AnalysisJob.find().sort({ createdAt: -1 }).limit(20)
    res.json({ success: true, count: jobs.length, data: jobs })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/ai/chat (Assistente Virtual Policial da UTIP)
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body
    if (!message) return res.status(400).json({ success: false, message: 'Mensagem vazia.' })

    const lower = message.toLowerCase()
    let reply = ''

    if (lower.includes('cabo delgado') || lower.includes('crítico')) {
      reply =
        'Com base nos dados integrados, Cabo Delgado apresenta Índice Composto de Risco Policial de 88/100, liderado por crimes violentos (186 ocorrências) e vulnerabilidade fronteiriça. Directriz: reforço imediato de patrulhas conjuntas PRM/FADM e protecção das vias secundárias de abastecimento.'
    } else if (lower.includes('maputo') || lower.includes('capital')) {
      reply =
        'Na Cidade de Maputo foram registadas 198 ocorrências no período com défice de resposta nas zonas periféricas e nós de escape comerciais. Recomenda-se saturação com patrulhas motorizadas rápidas.'
    } else if (lower.includes('prever') || lower.includes('evitar') || lower.includes('preditivo')) {
      reply =
        'O modelo preditivo recomenda 4 directrizes prioritárias: 1) Saturação preventiva nos finais de semana; 2) Postos de controlo na EN1 para intercepção de tráfico ilícito; 3) Patrulhas fluviais e costeiras em Sofala e Zambézia; 4) Policiamento de proximidade comunitária.'
    } else {
      reply = `O sistema UTIP analisou o seu pedido ("${message}"). Os 4 módulos encontram-se sincronizados em tempo real. O risco composto nacional situa-se em 68.4/100 (Elevado), com intervenções prioritárias recomendadas para as províncias do Norte e Centro.`
    }

    res.json({
      success: true,
      reply,
      author: 'Assistente IA — UTIP',
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/ai/module4-claude (Análise de Inteligência Digital com Claude AI)
router.post('/module4-claude', async (req, res) => {
  try {
    const { prompt, context, analysisType } = req.body
    const result = await askClaudeDigitalIntelligence({ prompt, context, analysisType })
    res.json(result)
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
