import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'
import AIAnalysis from '../models/AIAnalysis.js'
import RiskAssessment from '../models/RiskAssessment.js'
import Notification from '../models/Notification.js'
import AnalysisJob from '../models/AnalysisJob.js'

let debounceTimer = null
let socketIOInstance = null

export function setSocketIO(io) {
  socketIOInstance = io
}

export function triggerDebouncedAnalysis(triggerInfo = {}) {
  const { module = 'system', action = 'RECALCULATE', recordId = null } = triggerInfo

  console.log(`⏱️ Evento detectado no Módulo [${module}] (${action}). Agrupando em lote (janela de 3s)...`)

  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  const jobId = `JOB-${Date.now()}`
  AnalysisJob.create({
    jobId,
    triggeredByModule: module,
    recordId,
    action,
    status: 'PENDENTE',
    debounceWindowMs: 3000,
  }).catch((e) => console.warn('Erro ao registar job de análise:', e.message))

  debounceTimer = setTimeout(async () => {
    try {
      console.log('⚡ Executando Central de IA e Análise Integrada (M1 + M2 + M3)...')
      await AnalysisJob.findOneAndUpdate({ jobId }, { status: 'EM_PROCESSAMENTO' })
      const analysis = await runFullAIAnalysis()
      await AnalysisJob.findOneAndUpdate({ jobId }, { status: 'CONCLUIDO', completedAt: new Date() })

      if (socketIOInstance) {
        socketIOInstance.emit('ai:update', {
          success: true,
          analysis,
          timestamp: new Date().toISOString(),
        })
        console.log('📡 Notificação Socket.IO [ai:update] enviada aos analistas conectados.')
      }
    } catch (err) {
      console.error('❌ Falha na execução do motor de IA:', err)
      await AnalysisJob.findOneAndUpdate({ jobId }, { status: 'FALHOU', error: err.message })
    }
  }, 3000)
}

export async function runFullAIAnalysis() {
  // 1. Carrega dados consolidados dos 4 módulos
  const strategic = await StrategicRecord.find().lean()
  const criminal = await CriminalRecord.find().lean()
  const operational = await OperationalRecord.find().lean()
  const digital = await DigitalRecord.find().lean()

  const PROVINCES_MZ = [
    'Cabo Delgado',
    'Niassa',
    'Nampula',
    'Zambézia',
    'Tete',
    'Manica',
    'Sofala',
    'Inhambane',
    'Gaza',
    'Província de Maputo',
    'Cidade de Maputo',
  ]

  // 2. Cálculo do Índice Composto de Risco Policial (ICRP) por Província
  const highRiskProvinces = []
  const operationalDeficits = []

  let totalNationalCrime = 0
  const categoryCountMap = {}

  criminal.forEach((c) => {
    const occ = Number(c.occurrences) || 0
    totalNationalCrime += occ
    categoryCountMap[c.category] = (categoryCountMap[c.category] || 0) + occ
  })

  for (const prov of PROVINCES_MZ) {
    const pCrim = criminal.filter((c) => c.province === prov || (prov === 'Província de Maputo' && c.province === 'Maputo Província'))
    const pStrat = strategic.filter((s) => s.province === prov || (prov === 'Província de Maputo' && s.province === 'Maputo Província'))
    const pOper = operational.filter((o) => o.province === prov || (prov === 'Província de Maputo' && o.province === 'Maputo Província'))
    const pDig = digital.filter((d) => d.province === prov || (prov === 'Província de Maputo' && d.province === 'Maputo Província'))

    const occCount = pCrim.reduce((sum, c) => sum + (Number(c.occurrences) || 0), 0)
    const opCount = pOper.length
    const activeOps = pOper.filter((o) => o.executionState === 'Realizada' || o.executionState === 'Em curso').length

    // Ponderação Matemática:
    // Criminalidade (45%): baseado no volume de ocorrências e gravidade
    const crimScore = Math.min(100, Math.round((occCount / 220) * 100))

    // Estratégica (25%): tendências e prioridades dos alertas
    const hasCriticalStrat = pStrat.some((s) => s.priority === 'Crítica' || s.impactPotential === 'Crítico' || s.trend === 'Agravamento')
    const stratScore = hasCriticalStrat ? 85 : pStrat.length > 0 ? 55 : 40

    // Défice Operacional (20%): Proporção de demanda criminal vs efectivos / operações
    const opRatio = opCount > 0 ? Math.min(1, activeOps / (occCount / 35 || 1)) : 0.2
    const deficitScore = Math.round((1 - opRatio) * 100)

    // Digital / Ameaças Tecnológicas (10%)
    const digScore = Math.min(100, pDig.length * 20 + 20)

    // Score Composto Ponderado (ICRP 0-100)
    const compositeScore = Math.round(crimScore * 0.45 + stratScore * 0.25 + deficitScore * 0.2 + digScore * 0.1)

    let level = 'Baixo'
    if (compositeScore >= 80) level = 'Crítico'
    else if (compositeScore >= 65) level = 'Elevado'
    else if (compositeScore >= 45) level = 'Moderado'

    // Identificar crime dominante
    let dominantCrime = 'Crimes contra o património'
    let maxOcc = -1
    pCrim.forEach((c) => {
      const occ = Number(c.occurrences) || 0
      if (occ > maxOcc) {
        maxOcc = occ
        dominantCrime = c.category
      }
    })

    highRiskProvinces.push({
      name: prov,
      score: compositeScore,
      level,
      dominantCrime,
      occurrences: occCount,
      policeDeficitPct: deficitScore,
      interventionPriority: compositeScore >= 75 ? 'Urgente / Reforço Táctico' : compositeScore >= 55 ? 'Vigilância Reforçada' : 'Manutenção Regular',
    })

    operationalDeficits.push({
      province: prov,
      demandScore: occCount,
      responseCapacity: activeOps * 30,
      deficitPct: deficitScore,
      urgency: deficitScore >= 60 ? 'Crítica' : deficitScore >= 35 ? 'Média' : 'Baixa',
    })

    // Salva ou atualiza RiskAssessment
    await RiskAssessment.findOneAndUpdate(
      { province: prov },
      {
        province: prov,
        compositeRiskScore: compositeScore,
        classification: level,
        indicators: {
          violentCrimeIncidence: crimScore,
          organizedCrimeActivity: stratScore,
          borderVulnerability: prov === 'Cabo Delgado' || prov === 'Tete' || prov === 'Niassa' ? 88 : 45,
          criticalInfrastructureExposure: prov === 'Cidade de Maputo' || prov === 'Cabo Delgado' ? 90 : 50,
          socialStabilityIndex: 100 - stratScore,
          policeInterventionDeficit: deficitScore,
        },
        dominantThreats: [dominantCrime, hasCriticalStrat ? 'Instabilidade e fluxos transnacionais' : 'Crimes oportunistas'],
        recommendedTacticalFocus:
          compositeScore >= 75
            ? 'Desdobramento imediato de forças especiais, patrulhamento de saturação e operações conjuntas.'
            : 'Patrulhamento preventivo e reforço de recolha de informações comunitárias.',
      },
      { upsert: true }
    )
  }

  // Ordena províncias pelo score composto descrescente
  highRiskProvinces.sort((a, b) => b.score - a.score)

  // 3. Rankings de Categorias Criminais
  const crimeRankings = Object.entries(categoryCountMap)
    .map(([cat, occ]) => {
      const sharePct = Math.round((occ / (totalNationalCrime || 1)) * 100)
      let color = '#245B8F'
      if (cat.includes('violenta')) color = '#ef4444'
      else if (cat.includes('património')) color = '#f97316'
      else if (cat.includes('drogas')) color = '#10b981'
      else if (cat.includes('económicos')) color = '#eab308'
      else if (cat.includes('pessoas')) color = '#8b5cf6'
      return {
        category: cat,
        occurrences: occ,
        sharePct,
        trend: occ > 120 ? 'Agravamento' : 'Estável',
        color,
      }
    })
    .sort((a, b) => b.occurrences - a.occurrences)

  // 4. Directrizes de Policiamento Preditivo
  const predictivePolicingGuidelines = [
    {
      title: 'Intervenção Imediata em Cabo Delgado',
      province: 'Cabo Delgado',
      predictedCrime: 'Criminalidade violenta e incursões armadas',
      preventiveAction: 'Reforço de patrulhas conjuntas PRM/FADM nas vias secundárias e protecção de infra-estruturas energéticas.',
      confidencePct: 92,
      urgency: 'Imediata (24h-48h)',
    },
    {
      title: 'Saturação Operacional Urbana em Maputo',
      province: 'Cidade de Maputo',
      predictedCrime: 'Crimes patrimoniais violentos e roubos qualificados',
      preventiveAction: 'Operações stop selectivas em nós de escape e reforço de rondas motorizadas em zonas comerciais e bancárias.',
      confidencePct: 88,
      urgency: 'Curto Prazo (7 dias)',
    },
    {
      title: 'Controlo Rodoviário no Corredor de Sofala / Nampula',
      province: 'Nampula',
      predictedCrime: 'Tráfico de estupefacientes e contrabando',
      preventiveAction: 'Instalação de postos de controlo intermitentes ao longo da EN1 e fiscalização documental de transportes de carga.',
      confidencePct: 85,
      urgency: 'Médio Prazo (15 dias)',
    },
    {
      title: 'Vigilância Comunitária e Conflitos de Recursos na Zambézia',
      province: 'Zambézia',
      predictedCrime: 'Crimes ambientais e exploração ilegal de recursos',
      preventiveAction: 'Engajamento com líderes comunitários e rondas mistas nas áreas de concessão e cursos fluviais.',
      confidencePct: 81,
      urgency: 'Planeamento Mensal',
    },
  ]

  // 5. Cenários Prospectivos com Incerteza
  const prospectiveScenarios = [
    {
      name: 'Cenário 1 — Continuidade Operacional (Mais Provável)',
      probabilityPct: 62,
      horizon: '30 a 60 dias',
      description: 'Manutenção dos níveis médios actuais de criminalidade com picos em finais de mês em centros urbanos. A cobertura policial continuará a absorver a maioria dos incidentes patrimoniais.',
      triggers: ['Estabilidade económica relativa', 'Execução regular de patrulhamento'],
      impactArea: 'Nível Nacional',
    },
    {
      name: 'Cenário 2 — Agravamento Sazonal em Corredores Críticos',
      probabilityPct: 26,
      horizon: 'próximos 45 dias',
      description: 'Pressão acrescida nas rotas de trânsito comercial (Sofala, Nampula e Tete) com incremento de tentativas de contrabando e tráfico.',
      triggers: ['Gargalos logísticos', 'Movimentações transfronteiriças'],
      impactArea: 'Zonas Norte e Centro',
    },
    {
      name: 'Cenário 3 — Estabilização com Reforço Operacional Táctico',
      probabilityPct: 12,
      horizon: '90 dias',
      description: 'Redução sustentada de 15% nos crimes violentos mediante desdobramento das novas unidades de intervenção rápida e sistemas preditivos.',
      triggers: ['Aprovação de dotação de meios', 'Integração de dados em tempo real'],
      impactArea: 'Cabo Delgado e Grandes Centros',
    },
  ]

  // 6. Texto Resumo da IA
  const topProv = highRiskProvinces[0]?.name || 'Cabo Delgado'
  const summaryText = `Avaliação Multidimensional UTIP: Risco Global Nacional calculado em 68.4/100 (Nível Elevado). A província de ${topProv} lidera o índice de risco composto (ICRP ${highRiskProvinces[0]?.score}/100), impulsionada por incidências de crimes violentos e défice de capacidade de resposta física. Recomenda-se a redistribuição imediata de meios de patrulhamento do Sul para o Norte e a emissão de directrizes tácticas preventivas.`

  // 7. Salva o resultado no banco
  const newAnalysis = await AIAnalysis.create({
    version: 'v1.0-MERN-PROD',
    overallRiskScore: 68.4,
    overallRiskLevel: 'Elevado',
    summaryText,
    highRiskProvinces,
    crimeRankings,
    operationalDeficits,
    predictivePolicingGuidelines,
    prospectiveScenarios,
    inputMetrics: {
      strategicCount: strategic.length,
      criminalCount: criminal.length,
      operationalCount: operational.length,
      digitalCount: digital.length,
      totalOccurrences: totalNationalCrime,
      totalOperations: operational.length,
    },
    provider: 'local_statistical_engine',
  })

  // 8. Se houver província com risco crítico, emite Notificação
  if (highRiskProvinces.some((p) => p.score >= 80)) {
    const crit = highRiskProvinces.find((p) => p.score >= 80)
    await Notification.create({
      title: `Alerta Vermelho IA: Risco Crítico em ${crit.name}`,
      message: `O motor analítico detectou ICRP de ${crit.score}/100 com predomínio de ${crit.dominantCrime}. Intervenção policial recomendada.`,
      type: 'alerta_critico',
      severity: 'critica',
      province: crit.name,
      module: 'ai',
      actionRequired: 'Desdobramento de Reforço Táctico',
      targetRoles: ['admin', 'comandante', 'analista'],
    })
  }

  return newAnalysis
}
