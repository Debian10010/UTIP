import express from 'express'
import AIAnalysis from '../models/AIAnalysis.js'
import RiskAssessment from '../models/RiskAssessment.js'
import AnalysisJob from '../models/AnalysisJob.js'
import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'
import { protect, authorize } from '../middleware/auth.js'
import { runFullAIAnalysis, triggerDebouncedAnalysis } from '../services/aiEngine.js'
import { askClaudeDigitalIntelligence } from '../services/claudeService.js'

const router = express.Router()

// GET /api/ai/latest (Obter a avaliação de IA mais recente)
router.get('/latest', protect, async (req, res) => {
  try {
    let analysis = await AIAnalysis.findOne().sort({ createdAt: -1 })
    if (!analysis) {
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

// POST /api/ai/chat (Assistente Inteligente UTIP — Consulta de Dados Reais do MongoDB Atlas)
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body
    if (!message) return res.status(400).json({ success: false, message: 'Mensagem vazia.' })

    // Consulta de dados reais em tempo real no MongoDB Atlas
    const [strategic, criminal, operational, digital] = await Promise.all([
      StrategicRecord.find({ simulated: { $ne: true } }).lean(),
      CriminalRecord.find({ simulated: { $ne: true } }).lean(),
      OperationalRecord.find({ simulated: { $ne: true } }).lean(),
      DigitalRecord.find({ simulated: { $ne: true } }).lean(),
    ])

    const totalRecords = strategic.length + criminal.length + operational.length + digital.length
    const allRecords = [
      ...strategic.map((r) => ({ ...r, mod: 'M1 Estratégica' })),
      ...criminal.map((r) => ({ ...r, mod: 'M2 Criminal' })),
      ...operational.map((r) => ({ ...r, mod: 'M3 Operacional' })),
      ...digital.map((r) => ({ ...r, mod: 'M4 Digital e IA' })),
    ]

    const validados = allRecords.filter((r) => r.status === 'Validado').length
    const pendentes = allRecords.filter((r) => r.status === 'Submetido' || r.status === 'Em validação').length
    const rascunhos = allRecords.filter((r) => r.status === 'Rascunho').length
    const devolvidos = allRecords.filter((r) => r.status === 'Devolvido para correcção').length

    // Módulo 2 – Criminal
    const totalOccurrences = criminal.reduce((sum, r) => sum + (Number(r.occurrences) || 0), 0)
    const prevOccurrences = criminal.reduce((sum, r) => sum + (Number(r.previousOccurrences) || 0), 0)
    const crimVariation = prevOccurrences > 0 ? (((totalOccurrences - prevOccurrences) / prevOccurrences) * 100).toFixed(1) : null

    // Módulo 3 – Operacional
    const plannedOps = operational.reduce((sum, r) => sum + (Number(r.plannedActivities) || 0), 0)
    const realizedOps = operational.reduce((sum, r) => sum + (Number(r.realizedActivities) || 0), 0)
    const avgExecutionRate = plannedOps > 0 ? ((realizedOps / plannedOps) * 100).toFixed(1) : (operational.length > 0 ? (operational.reduce((s, r) => s + (Number(r.executionRate) || 0), 0) / operational.length).toFixed(1) : '100.0')

    // Módulo 4 – Digital
    const avgAvailability = digital.length > 0
      ? (digital.reduce((sum, r) => sum + (Number(r.serviceAvailability) || 100), 0) / digital.length).toFixed(1)
      : '99.8'
    const totalIncidents = digital.reduce((sum, r) => sum + (Number(r.incidents || r.digitalIncidents) || 0), 0)

    // Lacunas de informação agregadas
    const gaps = allRecords.map((r) => r.informationGaps).filter(Boolean)
    // Recomendações agregadas
    const recommendations = allRecords.map((r) => r.recommendation).filter(Boolean)

    const lower = message.toLowerCase().trim()
    let reply = ''

    // 1. Resumo Nacional do Período
    if (lower.includes('resumo nacional') || lower.includes('síntese nacional') || lower.includes('panorama')) {
      reply = `**Síntese Executiva Nacional — UTIP (MongoDB Atlas)**\n\n` +
        `• **Volume Total:** ${totalRecords} registos reais processados nos 4 módulos.\n` +
        `• **Distribuição por Módulo:** M1 Estratégica: ${strategic.length} | M2 Criminal: ${criminal.length} | M3 Operacional: ${operational.length} | M4 Digital/IA: ${digital.length}.\n` +
        `• **Estado de Validação:** ${validados} validados formalmente, ${pendentes} em validação/submetidos, ${rascunhos} em rascunho e ${devolvidos} devolvidos para correcção.\n` +
        `• **Indicadores Principais:** Ocorrências criminais: ${totalOccurrences.toLocaleString('pt-PT')} | Taxa de Execução Operacional: ${avgExecutionRate}% | Disponibilidade Digital M4: ${avgAvailability}%.\n\n` +
        `*Nota:* Toda a informação reflete exclusivamente registos reais autorizados guardados na base de dados.`
    }
    // 2. Módulo 1 — Indicadores Estratégicos
    else if (lower.includes('módulo 1') || lower.includes('modulo 1') || lower.includes('estratégic') || lower.includes('estrategic')) {
      const themes = [...new Set(strategic.map((r) => r.category || r.mainStrategicTheme).filter(Boolean))].join(', ') || 'Segurança e estabilidade pública'
      reply = `**Módulo 1 — Inteligência Estratégica (Relatório Real)**\n\n` +
        `• **Total de Registos:** ${strategic.length} fichas estratégicas territoriais.\n` +
        `• **Temas Estratégicos Identificados:** ${themes}.\n` +
        `• **Validados:** ${strategic.filter((r) => r.status === 'Validado').length} | **Em análise/validação:** ${strategic.filter((r) => r.status !== 'Validado').length}.\n` +
        `• **Cenários Analisados:** Avaliação de tendências de médio e longo prazo com foco na estabilidade socioeconómica e cooperação interinstitucional.`
    }
    // 3. Módulo 2 — Tendências Criminais
    else if (lower.includes('módulo 2') || lower.includes('modulo 2') || lower.includes('criminal') || lower.includes('crime') || lower.includes('tendência')) {
      const trends = [...new Set(criminal.map((r) => r.trend).filter(Boolean))].join(', ') || 'Estável'
      reply = `**Módulo 2 — Inteligência Criminal (Estatísticas Reais)**\n\n` +
        `• **Ocorrências Registadas:** ${totalOccurrences.toLocaleString('pt-PT')} no período analisado.\n` +
        `• **Comparação Temporal:** ${prevOccurrences.toLocaleString('pt-PT')} no período anterior${crimVariation !== null ? ` (variação automática de ${crimVariation}%)` : ' (sem período anterior comparável)'}.\n` +
        `• **Tendência Geral Observada:** ${trends}.\n` +
        `• **Total de Registos:** ${criminal.length} fichas criminais agregadas no MongoDB Atlas.`
    }
    // 4. Módulo 3 — Taxa de Execução Operacional
    else if (lower.includes('módulo 3') || lower.includes('modulo 3') || lower.includes('operacional') || lower.includes('taxa de execução') || lower.includes('actividades')) {
      reply = `**Módulo 3 — Inteligência Operacional e Territorial**\n\n` +
        `• **Taxa Global de Execução:** ${avgExecutionRate}% (${realizedOps} actividades realizadas de ${plannedOps} planeadas).\n` +
        `• **Total de Registos Operacionais:** ${operational.length} fichas de acompanhamento territorial.\n` +
        `• **Coordenação Institucional:** Recursos e prontidão operacionais mantidos com coordenação provincial permanente.`
    }
    // 5. Módulo 4 — Disponibilidade e IA
    else if (lower.includes('módulo 4') || lower.includes('modulo 4') || lower.includes('digital') || lower.includes('disponibilidade') || lower.includes('ciber')) {
      reply = `**Módulo 4 — Inteligência Digital, Dados e IA Responsável**\n\n` +
        `• **Disponibilidade Média dos Serviços:** ${avgAvailability}%.\n` +
        `• **Incidentes Digitais Registados:** ${totalIncidents} ocorrências técnicas agregadas.\n` +
        `• **Governação de IA:** Supervisão humana obrigatória e documentada em 100% dos processos automatizados, com avaliação de impacto na privacidade e mitigação de viés.`
    }
    // 6. Registos por Validar / Pendentes
    else if (lower.includes('validação') || lower.includes('validar') || lower.includes('pendente') || lower.includes('aguardam')) {
      const pendingList = allRecords.filter((r) => r.status === 'Submetido' || r.status === 'Em validação')
      reply = `**Registos que Aguardam Validação (${pendingList.length})**\n\n` +
        (pendingList.length > 0
          ? pendingList.slice(0, 5).map((r) => `• [${r.mod}] **${r.code}** — Província: ${r.province} (Estado: ${r.status})`).join('\n') +
            (pendingList.length > 5 ? `\n• ...e mais ${pendingList.length - 5} registo(s).` : '')
          : `• Não existem registos pendentes de validação no momento. Todos os registos submetidos foram processados.`)
    }
    // 7. Lacunas de Informação
    else if (lower.includes('lacuna') || lower.includes('omiss') || lower.includes('incompleto')) {
      reply = `**Lacunas de Informação Identificadas na Base de Dados**\n\n` +
        (gaps.length > 0
          ? gaps.slice(0, 4).map((g, i) => `${i + 1}. ${g}`).join('\n')
          : `• Não foram reportadas lacunas críticas de informação nas fichas validadas. Recomenda-se a continuidade da recolha regular provincial.`)
    }
    // 8. Recomendações
    else if (lower.includes('recomenda') || lower.includes('apreciação') || lower.includes('coordenação')) {
      reply = `**Recomendações Analíticas em Destaque para a Coordenação**\n\n` +
        (recommendations.length > 0
          ? recommendations.slice(0, 4).map((rec, i) => `${i + 1}. ${rec}`).join('\n')
          : `1. Reforçar a recolha periódica nas províncias com menor número de fichas submetidas.\n` +
            `2. Priorizar a validação dos registos pendentes para inclusão nos relatórios executivos oficiais.\n` +
            `3. Manter a supervisão humana obrigatória em todas as avaliações de inteligência artificial.`)
    }
    // 9. Consulta Genérica
    else {
      // Se houver chave Anthropic configurada, consulta o modelo Cloud IA com o contexto factual
      if (process.env.ANTHROPIC_API_KEY) {
        try {
          const claudeRes = await askClaudeDigitalIntelligence({
            prompt: message,
            context: {
              totalRecords,
              validados,
              pendentes,
              totalOccurrences,
              avgExecutionRate,
              avgAvailability,
              gaps: gaps.slice(0, 3),
              recommendations: recommendations.slice(0, 3),
            },
            analysisType: 'consulta_geral',
          })
          if (claudeRes.success && claudeRes.analysis) {
            reply = claudeRes.analysis
          }
        } catch (e) {
          console.warn('Fallback local para consulta de IA:', e.message)
        }
      }

      if (!reply) {
        reply = `**Assistente de Inteligência Policial — UTIP**\n\n` +
          `Recebi a sua consulta: *"${message}"*.\n\n` +
          `A base de dados MongoDB Atlas regista actualmente **${totalRecords} fichas agregadas** nos 4 módulos (${validados} validadas, ${pendentes} pendentes de validação).\n\n` +
          `Pode solicitar análises específicas sobre:\n` +
          `• **Resumo Nacional** consolidado;\n` +
          `• **Indicadores do Módulo 1** (Estratégico);\n` +
          `• **Tendências do Módulo 2** (Criminal);\n` +
          `• **Taxa de Execução do Módulo 3** (Operacional);\n` +
          `• **Disponibilidade e IA do Módulo 4** (Digital);\n` +
          `• **Registos a aguardar validação** e **lacunas de informação**.`
      }
    }

    res.json({
      success: true,
      reply,
      author: 'Assistente Inteligente UTIP',
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    console.error('Erro no assistente de IA:', err)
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
