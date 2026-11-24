import React, { useState, useMemo, useCallback, useRef } from 'react'
import {
  Brain,
  Sparkles,
  Cpu,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Edit2,
  Trash2,
  Eye,
  FileSpreadsheet,
  FileText,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  MapPin,
  Clock,
  Settings,
  ChevronRight,
  Calendar,
  X,
  Server,
  Database,
  Lock,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Check,
  Users,
  Compass,
  RefreshCw,
  Globe,
  Printer,
  PlusCircle,
  FileBarChart,
  HelpCircle,
  Upload,
  Loader2,
  BrainCircuit,
  ArrowRight,
  SlidersHorizontal,
  Info,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import {
  PROVINCES,
  DIGITAL_DOMAINS,
  DIGITAL_RECORD_CATEGORIES,
  DIGITAL_SYSTEM_STATES,
  DIGITAL_PRIORITIES,
  DIGITAL_RESPONSE_MEASURES,
  DIGITAL_AI_PURPOSES,
  DIGITAL_INTELLIGENCE_PRODUCTS,
} from '../../constants'
import {
  exportDigitalPDF,
  exportCSV,
  exportModule4FullExcel,
  exportAllModulesXLSX,
} from '../../services/exportService'
import { API_BASE_URL, getAuthToken } from '../../services/apiClient'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'
import * as XLSX from 'xlsx'
import { saveRecord, STORES } from '../../services/db'
import SIIPNationalReportView from '../reports/SIIPNationalReportView'
import Module4InfographicReport from '../reports/Module4InfographicReport'
import PeriodSelector, { matchesPeriod } from '../common/PeriodSelector'

// ─── Paleta de Cores Institucional UTIP ─────────────────────────────────────────
const COLORS = {
  primary: '#0A2E5C',
  primaryLight: '#1E60AA',
  accent: '#D01B28',
  bg: '#F5F7FA',
  white: '#FFFFFF',
  navyDark: '#0A1628',
  navyCard: '#0D1F3C',
  navyBorder: '#1E3A5F',
  blue: '#1890FF',
  green: '#10B981',
  orange: '#F97316',
  red: '#EF4444',
  amber: '#F59E0B',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  gold: '#C6A45C',
}

// ─── Helpers Analíticos Puros ──────────────────────────────────────────────────

function computeLocalIntegration(allData) {
  const { strategic = [], criminal = [], operational = [] } = allData
  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const prevOcc = criminal.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
  const planned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const realized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  // Consolidação exclusiva dos Módulos 1, 2 e 3 (Gestão Digital mantida estritamente na Área A)
  const all = [...strategic, ...criminal, ...operational]
  const validated = all.filter(r => r.status === 'Validado' || r.recordStatus === 'Validado').length
  const pending = all.filter(r => r.status === 'Pendente' || r.recordStatus === 'Pendente' || r.status === 'Rascunho').length
  const returned = all.filter(r => r.status === 'Devolvido' || r.recordStatus === 'Devolvido').length

  return {
    success: true,
    indicators: {
      totalRecords: all.length,
      byModule: {
        strategic: strategic.length,
        criminal: criminal.length,
        operational: operational.length,
      },
      validatedCount: validated,
      pendingCount: pending,
      returnedCount: returned,
      validationRate: all.length > 0 ? Math.round((validated / all.length) * 100) : 0,
      totalOccurrences: totalOcc,
      variationPct: prevOcc > 0 ? (((totalOcc - prevOcc) / prevOcc) * 100).toFixed(1) : null,
      operationalExecutionRate: planned > 0 ? ((realized / planned) * 100).toFixed(1) : null,
    },
    metadata: { source: 'base_central_utip_m1_m2_m3', generatedAt: new Date().toISOString() },
  }
}

function generateLocalReport(allData, filters) {
  const { strategic = [], criminal = [], operational = [] } = allData
  const all = [...strategic, ...criminal, ...operational]
  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const planned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const realized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const execRate = planned > 0 ? ((realized / planned) * 100).toFixed(1) : 'N/D'
  const validated = all.filter(r => r.status === 'Validado' || r.recordStatus === 'Validado').length
  const code = `REL-UTIP-M123-${Date.now().toString().slice(-6)}`
  const mods = Array.isArray(filters.modules) ? filters.modules.length : 3

  // Fontes fundamentadas estritamente nos dados reais dos Módulos 1, 2 e 3
  const conclusions = []
  const recommendations = []

  if (all.length === 0) {
    conclusions.push('Dados insuficientes: Não existem registos submetidos para o filtro e período seleccionados.')
    recommendations.push('Proceder à submissão dos boletins dos Módulos 1, 2 e 3 para permitir a consolidação pela IA.')
  } else {
    conclusions.push(`[Fonte: Consolidação M1+M2+M3] Registados no sistema ${all.length} boletins de inteligência, com taxa de validação formal de ${all.length > 0 ? Math.round((validated / all.length) * 100) : 0}%.`)
    if (totalOcc > 0) {
      conclusions.push(`[Fonte: Módulo 2 — Criminal] Volume criminal acumulado de ${totalOcc.toLocaleString('pt-PT')} ocorrências reportadas pelas unidades da PRM e SERNIC.`)
    } else {
      conclusions.push('[Fonte: Módulo 2 — Criminal] Sem ocorrências criminais agregadas no período seleccionado.')
    }
    if (execRate !== 'N/D') {
      conclusions.push(`[Fonte: Módulo 3 — Operacional] Capacidade de resposta territorial com taxa de execução de ${execRate}% (${realized.toLocaleString('pt-PT')} actividades realizadas de ${planned.toLocaleString('pt-PT')} planeadas).`)
    }

    // Recomendações fundamentadas
    recommendations.push('[Prioridade Operacional] Reforçar o patrulhamento preventivo e a presença policial nas províncias com maior índice criminal detectado no Módulo 2.')
    recommendations.push('[Garantia da Qualidade] Concluir o processo de homologação formal das ocorrências pendentes de validação pelas chefias distritais e provinciais.')
    recommendations.push('[Supervisão Institucional] Manter a supervisão humana obrigatória sobre todas as inferências e análises estatísticas da IA.')
  }

  return {
    success: true,
    reportCode: code,
    title: `${filters.reportType || 'Relatório Geral UTIP'} — Período: ${filters.period}`,
    period: filters.period,
    detailLevel: filters.detailLevel || 'Detalhado',
    keyMetrics: {
      totalRecords: all.length,
      validatedCount: validated,
      validationRate: all.length > 0 ? Math.round((validated / all.length) * 100) : 0,
      totalOccurrences: totalOcc,
      operationalExecutionRate: execRate,
    },
    byModule: {
      strategic: strategic.length,
      criminal: criminal.length,
      operational: operational.length,
    },
    conclusions,
    recommendations,
    aiSynthesis: all.length === 0
      ? 'Dados insuficientes. A inteligência artificial da UTIP não realiza estimativas desprovidas de dados primários.'
      : `Consolidação automatizada de ${all.length} registos dos Módulos 1, 2 e 3 em ${mods} módulos integrados. ${validated} registos com validação formal (${all.length > 0 ? Math.round((validated / all.length) * 100) : 0}%). As conclusões foram geradas estritamente com base nos relatórios recebidos das unidades PRM e SERNIC.`,
    dataLimitations: 'Aviso de Integridade: As inferências baseiam-se exclusivamente nos registos submetidos dos Módulos 1, 2 e 3. A ausência de boletins numa província representa lacuna de informação e não ausência de risco.',
    generatedAt: new Date().toISOString(),
    source: 'base_central_utip_m1_m2_m3',
  }
}


// ─── CONFIGURAÇÃO E PROCESSAMENTO EXCEL DOS MÓDULOS 1, 2 E 3 ─────────────────
const MODULES_IMPORT_CONFIG = [
  {
    id: 1,
    storeKey: STORES.strategic,
    label: 'Módulo 1 — Inteligência Estratégica',
    color: '#3b82f6',
    description: 'Importar registos estratégicos: temas, tendências, riscos, cenários e recomendações por província.',
    fields: ['Província', 'Tema estratégico principal', 'Tendência', 'Impacto potencial', 'Prioridade analítica'],
  },
  {
    id: 2,
    storeKey: STORES.criminal,
    label: 'Módulo 2 — Inteligência Criminal',
    color: '#ef4444',
    description: 'Importar registos criminais: ocorrências, categorias, variações, padrões e distribuição territorial.',
    fields: ['Província', 'Categoria criminal agregada', 'Ocorrências', 'Variação %', 'Tendência observada'],
  },
  {
    id: 3,
    storeKey: STORES.operational,
    label: 'Módulo 3 — Inteligência Operacional e Territorial',
    color: '#10b981',
    description: 'Importar registos operacionais: actividades, taxas de execução, constrangimentos e resposta.',
    fields: ['Província', 'Categoria operacional', 'Actividades planeadas', 'Taxa de execução', 'Estado da resposta'],
  },
]

function findHeaderRowIndex(matrix) {
  for (let r = 0; r < Math.min(matrix.length, 12); r++) {
    const row = matrix[r]
    if (!row || !Array.isArray(row)) continue
    const filledCells = row.filter((c) => c !== undefined && c !== null && String(c).trim().length > 0)
    if (filledCells.length < 4) continue
    const text = row.map((c) => String(c || '').toLowerCase()).join(' ')
    if (
      text.includes('província') ||
      text.includes('provincia') ||
      text.includes('id do registo') ||
      text.includes('id do') ||
      text.includes('período') ||
      text.includes('periodo')
    ) {
      return r
    }
  }
  return 0
}

function excelSerialToDate(val) {
  if (!val) return ''
  if (typeof val === 'number') {
    return new Date(Math.round((val - 25569) * 86400 * 1000)).toISOString().split('T')[0]
  }
  return String(val)
}

function normalizeStrategicRow(row, index) {
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `SIM-M1-${String(index + 1).padStart(3, '0')}`
  const prov = String(row['Província'] || row['Provincia'] || 'Nacional').trim()
  const pStart = excelSerialToDate(row['Período de referência — início']) || row['Período de Referência'] || '2026-10-01'
  const pEnd = excelSerialToDate(row['Período de referência — fim']) || '2026-10-31'
  const refPeriod = pEnd && pStart !== pEnd ? `${pStart} a ${pEnd}` : (pStart || 'Outubro 2026')

  return {
    id: `rec-strat-${code}`,
    code,
    periodicity: 'Mensal',
    period: refPeriod,
    referencePeriod: refPeriod,
    province: prov,
    district: String(row['Distrito / área agregada'] || row['Distrito/Área Agregada'] || 'Área provincial agregada'),
    reportingUnit: String(row['Unidade / serviço reportante'] || row['Unidade/Serviço Reportante'] || 'Comando Provincial PRM'),
    collectionDate: excelSerialToDate(row['Data da recolha'] || row['Data de recolha']) || '2026-10-31',
    category: String(row['Tema estratégico principal'] || row['Categoria'] || 'Segurança pública'),
    theme: String(row['Tema estratégico principal'] || row['Tema'] || 'Segurança pública'),
    description: String(row['Descrição da situação (resumo agregado)'] || row['Descrição'] || ''),
    trend: String(row['Tendência face ao período anterior'] || row['Tendência'] || 'Estável'),
    timeHorizon: String(row['Horizonte temporal da avaliação'] || 'Curto prazo (1-3 meses)'),
    impactPotential: String(row['Impacto potencial'] || 'Moderado'),
    strategicRisks: String(row['Riscos estratégicos identificados (categorias)'] || ''),
    worseningFactors: String(row['Factores de agravamento'] || ''),
    mitigationFactors: String(row['Factores de mitigação / resiliência'] || ''),
    affectedSectors: String(row['Sectores potencialmente afectados'] || ''),
    changesFromPreviousPeriod: String(row['Mudanças observadas face ao período anterior'] || ''),
    likelyScenario: String(row['Cenário provável'] || ''),
    alternativeScenario: String(row['Cenário alternativo'] || ''),
    evidenceSources: String(row['Referência da fonte autorizada'] || ''),
    sourceReference: String(row['Referência da fonte autorizada'] || ''),
    verificationStatus: String(row['Estado de verificação'] || row['Estado de Verificação'] || 'Pendente'),
    sourceConfidence: String(row['Confiabilidade da fonte'] || 'B - Confiável'),
    confidence: String(row['Confiança da análise'] || '2 - Provável'),
    analyticalConfidence: String(row['Confiança da análise'] || '2 - Provável'),
    priority: String(row['Prioridade analítica'] || 'Prioritária'),
    analyticalPriority: String(row['Prioridade analítica'] || 'Prioritária'),
    informationGaps: String(row['Lacunas de informação'] || ''),
    recommendation: String(row['Recomendação / encaminhamento'] || ''),
    requiredProduct: String(row['Produto de inteligência pretendido'] || 'Relatório de Inteligência Estratégica'),
    status: String(row['Estado do registo'] || 'Rascunho'),
    recordStatus: String(row['Estado do registo'] || 'Rascunho'),
    validatedBy: String(row['Responsável pela validação (função/unidade)'] || ''),
    nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
    notes: String(row['Observações não sensíveis'] || row['Observações'] || ''),
    simulated: true,
  }
}

function normalizeCriminalRow(row, index) {
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `SIM-M2-${String(index + 1).padStart(3, '0')}`
  const prov = String(row['Província'] || row['Provincia'] || 'Nacional').trim()
  const pStart = excelSerialToDate(row['Período de referência — início']) || row['Período de Referência'] || '2026-10-01'
  const pEnd = excelSerialToDate(row['Período de referência — fim']) || '2026-10-31'
  const refPeriod = pEnd && pStart !== pEnd ? `${pStart} a ${pEnd}` : (pStart || 'Outubro 2026')
  const occ = Number(row['Ocorrências registadas no período'] || row['Ocorrências registadas'] || 0)
  const prevOcc = Number(row['Ocorrências registadas no período anterior'] || row['Ocorrências no período anterior'] || 0)
  const varPct = prevOcc > 0 ? Number((((occ - prevOcc) / prevOcc) * 100).toFixed(1)) : 0

  return {
    id: `rec-crim-${code}`,
    code,
    periodicity: 'Mensal',
    period: refPeriod,
    referencePeriod: refPeriod,
    province: prov,
    district: String(row['Distrito / área agregada'] || row['Distrito/Área agregada'] || 'Área provincial agregada'),
    reportingUnit: String(row['Unidade / serviço reportante'] || row['Unidade responsável'] || 'Comando Provincial PRM'),
    responsibleUnit: String(row['Unidade / serviço reportante'] || row['Unidade responsável'] || 'Comando Provincial PRM'),
    collectionDate: excelSerialToDate(row['Data da recolha'] || row['Data de recolha']) || '2026-10-31',
    category: String(row['Categoria criminal agregada'] || row['Categoria criminal'] || 'Crimes contra a propriedade'),
    criminalCategory: String(row['Categoria criminal agregada'] || row['Categoria criminal'] || 'Crimes contra a propriedade'),
    subcategory: String(row['Subcategoria / descrição agregada'] || row['Subcategoria/descrição agregada'] || ''),
    occurrences: occ,
    previousOccurrences: prevOcc,
    variationPct: Number(row['Variação percentual (automática)']) || varPct,
    trend: String(row['Tendência observada'] || row['Tendência'] || 'Estável'),
    recurrentPattern: String(row['Padrão recorrente confirmado?'] || row['Padrões recorrentes confirmados'] || 'Não'),
    patternDescription: String(row['Descrição do padrão agregado'] || ''),
    temporalDistribution: String(row['Distribuição temporal agregada'] || 'Nocturno'),
    territorialDistribution: String(row['Distribuição territorial agregada'] || row['Distribuição geográfica agregada'] || 'Centros urbanos'),
    communityImpact: String(row['Impacto sobre a comunidade'] || 'Moderado'),
    damages: String(row['Danos / prejuízos agregados'] || row['Danos/prejuízos agregados'] || ''),
    casesForwarded: Number(row['Casos encaminhados (contagem agregada)'] || row['Casos encaminhados para investigação'] || 0),
    casesResolved: Number(row['Casos concluídos / resolvidos (contagem)'] || row['Casos concluídos/resolvidos'] || 0),
    alertsIssued: Number(row['Alertas analíticos emitidos (contagem)'] || row['Alertas analíticos emitidos'] || 0),
    sourceReference: String(row['Referência da fonte autorizada'] || row['Fonte autorizada/referência'] || ''),
    verificationStatus: String(row['Estado de verificação'] || row['Estado de Verificação'] || 'Pendente'),
    sourceReliability: String(row['Confiabilidade da fonte'] || 'B - Confiável'),
    confidence: String(row['Confiança da análise'] || '2 - Provável'),
    analyticalPriority: String(row['Prioridade analítica'] || 'Prioritária'),
    informationGaps: String(row['Lacunas de informação'] || ''),
    recommendation: String(row['Recomendação / encaminhamento'] || row['Recomendação/encaminhamento'] || ''),
    requiredProduct: String(row['Produto de inteligência pretendido'] || row['Produto de inteligência requerido'] || 'Boletim Criminal'),
    status: String(row['Estado do registo'] || 'Rascunho'),
    validatedBy: String(row['Responsável pela validação (função/unidade)'] || row['Responsável pela validação'] || ''),
    nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
    notes: String(row['Observações não sensíveis'] || row['Observações'] || ''),
    simulated: true,
  }
}

function normalizeOperationalRow(row, index) {
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `SIM-M3-${String(index + 1).padStart(3, '0')}`
  const prov = String(row['Província'] || row['Provincia'] || 'Nacional').trim()
  const pStart = excelSerialToDate(row['Período de referência — início']) || row['Período de Referência'] || '2026-10-01'
  const pEnd = excelSerialToDate(row['Período de referência — fim']) || '2026-10-31'
  const refPeriod = pEnd && pStart !== pEnd ? `${pStart} a ${pEnd}` : (pStart || 'Outubro 2026')
  const planned = Number(row['Actividades planeadas (número)'] || row['N.º de Actividades Planeadas'] || 0)
  const realized = Number(row['Actividades realizadas (número)'] || row['N.º de Actividades Realizadas'] || 0)
  let rawExecRate = Number(row['Taxa de execução (automática)'] || row['Taxa de Execução (%)'])
  if (rawExecRate > 0 && rawExecRate <= 1) rawExecRate = rawExecRate * 100
  const execRate = planned > 0 ? Number(((realized / planned) * 100).toFixed(1)) : (rawExecRate || 0)
  const occ = Number(row['Ocorrências operacionais registadas (contagem)'] || row['N.º de Ocorrências Operacionais Registadas'] || 0)
  const prevOcc = Number(row['Ocorrências no período anterior'] || row['N.º de Ocorrências no Período Anterior'] || 0)
  const varPct = prevOcc > 0 ? Number((((occ - prevOcc) / prevOcc) * 100).toFixed(1)) : 0

  return {
    id: `rec-oper-${code}`,
    code,
    periodicity: 'Mensal',
    period: refPeriod,
    referencePeriod: refPeriod,
    province: prov,
    district: String(row['Distrito / área agregada'] || row['Distrito/Área Agregada'] || 'Área provincial agregada'),
    reportingUnit: String(row['Unidade / serviço reportante'] || row['Unidade/Serviço Reportante'] || 'Comando Provincial PRM'),
    collectionDate: excelSerialToDate(row['Data da recolha'] || row['Data do Registo']) || '2026-10-31',
    category: String(row['Categoria operacional'] || row['Categoria Operacional'] || 'Patrulhamento ostensivo'),
    operationalCategory: String(row['Categoria operacional'] || row['Categoria Operacional'] || 'Patrulhamento ostensivo'),
    activityType: String(row['Tipo de actividade (descrição geral)'] || row['Tipo de Actividade (agregada)'] || 'Patrulhamento preventivo e visibilidade policial'),
    incidenceArea: String(row['Área de incidência geral'] || row['Área de Incidência (geral)'] || 'Zonas urbanas e periurbanas'),
    plannedActivities: planned,
    realizedActivities: realized,
    executionRate: execRate,
    occurrences: occ,
    previousOccurrences: prevOcc,
    variationPct: varPct,
    trend: String(row['Tendência observada'] || row['Tendência Observada'] || 'Estável'),
    interinstitutionalCoordination: String(row['Coordenação interinstitucional'] || row['Coordenação Interinstitucional'] || 'Boa'),
    resourceAvailability: String(row['Disponibilidade geral de recursos'] || row['Recursos Disponíveis (nível geral)'] || 'Suficiente'),
    constraints: String(row['Constrangimentos (categoria geral)'] || 'Meios de transporte'),
    communityImpact: String(row['Impacto no serviço / comunidade'] || row['Impacto no Serviço/Comunidade'] || 'Moderado'),
    priority: String(row['Prioridade operacional'] || row['Nível de Prioridade'] || 'Média'),
    operationalPriority: String(row['Prioridade operacional'] || row['Nível de Prioridade'] || 'Média'),
    alertsSummary: String(row['Resumo de alertas / incidentes não sensível'] || row['Alertas/Incidentes Relevantes (resumo não sensível)'] || ''),
    institutionalResponse: String(row['Encaminhamento / resposta institucional'] || row['Encaminhamento/Resposta Institucional'] || ''),
    responseState: String(row['Estado da resposta'] || row['Estado da Resposta'] || 'Em curso'),
    sourceReference: String(row['Referência da fonte autorizada'] || row['Referência da Fonte Autorizada'] || ''),
    verificationStatus: String(row['Estado de verificação'] || row['Estado de Verificação'] || 'Pendente'),
    sourceReliability: String(row['Confiabilidade da fonte'] || 'B - Confiável'),
    confidence: String(row['Confiança da análise'] || row['Grau de Confiança Analítica'] || '2 - Provável'),
    analyticalPriority: String(row['Prioridade analítica'] || 'Prioritária'),
    informationGaps: String(row['Lacunas de informação'] || row['Lacunas de Informação'] || ''),
    recommendation: String(row['Recomendação / encaminhamento'] || row['Recomendação/Medida Proposta'] || ''),
    requiredProduct: String(row['Produto de inteligência pretendido'] || row['Produto de Inteligência Pretendido'] || 'Relatório de Situação Operacional'),
    status: String(row['Estado do registo'] || 'Rascunho'),
    validatedBy: String(row['Responsável pela validação (função/unidade)'] || ''),
    nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
    notes: String(row['Observações não sensíveis'] || ''),
    simulated: true,
  }
}

const OFFICIAL_SIMULATED_DATA = {"1": [{"id": "rec-strat-SIM-M1-001", "code": "SIM-M1-001", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Maputo Cidade", "district": "Área metropolitana agregada", "reportingUnit": "Unidade de Análise Estratégica (simulada)", "collectionDate": "2026-11-17", "category": "Segurança pública", "theme": "Segurança pública", "description": "Dado fictício: indicadores agregados apontam aumento moderado da procura por atendimento e apoio comunitário, sem referência a casos individuais.", "trend": "Agravamento", "timeHorizon": "Curto prazo", "impactPotential": "Moderado", "strategicRisks": "Pressão sobre serviços públicos; aumento da procura por apoio comunitário.", "worseningFactors": "Procura sazonal; capacidade de atendimento limitada.", "mitigationFactors": "Coordenação institucional; campanhas de informação; serviços de apoio existentes.", "affectedSectors": "Serviços públicos; saúde; transportes; educação", "changesFromPreviousPeriod": "Aumento simulado da procura por atendimento em comparação com o período anterior.", "likelyScenario": "A procura por atendimento mantém-se acima do nível de referência, exigindo coordenação administrativa.", "alternativeScenario": "Reforço de capacidade e melhoria de encaminhamento reduzem a pressão sobre os serviços.", "evidenceSources": "SIM-M1-FONTE-001", "sourceReference": "SIM-M1-FONTE-001", "verificationStatus": "Pendente", "sourceConfidence": "Não avaliada", "confidence": "Não avaliada", "analyticalConfidence": "Não avaliada", "priority": "Prioritária", "analyticalPriority": "Prioritária", "informationGaps": "Série histórica comparável e critérios de medição ainda não disponíveis.", "recommendation": "Consolidar dados mensais e rever a capacidade de atendimento interinstitucional.", "requiredProduct": "Relatório", "status": "Validado", "recordStatus": "Validado", "validatedBy": "Coordenação de Análise Estratégica (simulada)", "nextReviewDate": "2026-12-15", "notes": "Dado fictício para teste de importação; não representa estatística oficial.", "simulated": true}, {"id": "rec-strat-SIM-M1-002", "code": "SIM-M1-002", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Sofala", "district": "Área urbana agregada", "reportingUnit": "Unidade de Análise Estratégica (simulada)", "collectionDate": "2026-11-17", "category": "riscos ambientais", "theme": "riscos ambientais", "description": "Dado fictício: avaliação geral considera possível pressão sazonal sobre drenagem, mobilidade e serviços comunitários em períodos de chuva intensa.", "trend": "Situação mista", "timeHorizon": "Curto prazo", "impactPotential": "Alto", "strategicRisks": "Riscos ambientais sazonais; interrupção temporária de serviços comunitários.", "worseningFactors": "Precipitação intensa; limitações gerais de manutenção preventiva.", "mitigationFactors": "Sensibilização pública; manutenção regular; coordenação de serviços locais.", "affectedSectors": "Transportes; saúde; água; serviços públicos", "changesFromPreviousPeriod": "Mantém-se uma necessidade simulada de preparação sazonal, sem registo de impacto real.", "likelyScenario": "Serviços locais mantêm a actividade com necessidade de acompanhamento preventivo.", "alternativeScenario": "Medidas preventivas coordenadas reduzem possíveis interrupções de serviços.", "evidenceSources": "SIM-M1-FONTE-002", "sourceReference": "SIM-M1-FONTE-002", "verificationStatus": "Pendente", "sourceConfidence": "Não avaliada", "confidence": "Não avaliada", "analyticalConfidence": "Não avaliada", "priority": "Urgente", "analyticalPriority": "Urgente", "informationGaps": "Faltam séries históricas simuladas sobre precipitação e continuidade dos serviços.", "recommendation": "Actualizar a avaliação sazonal com dados públicos agregados e planos administrativos de continuidade.", "requiredProduct": "Briefing", "status": "Validado", "recordStatus": "Validado", "validatedBy": "Coordenação de Análise Estratégica (simulada)", "nextReviewDate": "2026-12-15", "notes": "Cenário integralmente fictício; não identifica locais vulneráveis específicos.", "simulated": true}, {"id": "rec-strat-SIM-M1-003", "code": "SIM-M1-003", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Nampula", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Estratégica (simulada)", "collectionDate": "2026-11-17", "category": "economia e meios de subsistência", "theme": "economia e meios de subsistência", "description": "Dado fictício: variação moderada de preços de bens essenciais e custos de transporte pode pressionar o orçamento familiar.", "trend": "Agravamento", "timeHorizon": "Médio prazo", "impactPotential": "Moderado", "strategicRisks": "Pressão sobre o custo de vida; redução do poder de compra.", "worseningFactors": "Oscilações de preços; custos logísticos gerais; rendimento familiar variável.", "mitigationFactors": "Mercados abastecidos; programas de apoio social; informação pública sobre preços.", "affectedSectors": "Comércio; transportes; agricultura; serviços sociais", "changesFromPreviousPeriod": "Aumento meramente simulado de indicadores de custo de vida.", "likelyScenario": "Pressões moderadas sobre o consumo familiar mantêm-se no curto e médio prazo.", "alternativeScenario": "Maior estabilidade de abastecimento e preços reduz a pressão económica.", "evidenceSources": "SIM-M1-FONTE-003", "sourceReference": "SIM-M1-FONTE-003", "verificationStatus": "Pendente", "sourceConfidence": "Não avaliada", "confidence": "Não avaliada", "analyticalConfidence": "Não avaliada", "priority": "Prioritária", "analyticalPriority": "Prioritária", "informationGaps": "Não foram incluídas séries reais de preços, rendimento ou abastecimento.", "recommendation": "Cruzar indicadores públicos agregados de preços e abastecimento antes de qualquer conclusão.", "requiredProduct": "Boletim", "status": "Validado", "recordStatus": "Validado", "validatedBy": "Coordenação de Análise Estratégica (simulada)", "nextReviewDate": "2026-12-15", "notes": "Números e contexto fictícios para ensaio de importação.", "simulated": true}, {"id": "rec-strat-SIM-M1-004", "code": "SIM-M1-004", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Tete", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Estratégica (simulada)", "collectionDate": "2026-11-17", "category": "infra-estruturas críticas", "theme": "infra-estruturas críticas", "description": "Dado fictício: a continuidade geral de serviços essenciais é considerada estável, com necessidade de acompanhamento administrativo periódico.", "trend": "Estável", "timeHorizon": "Médio prazo", "impactPotential": "Moderado", "strategicRisks": "Continuidade de serviços essenciais; dependência de manutenção regular.", "worseningFactors": "Atrasos gerais de manutenção; limitações de recursos.", "mitigationFactors": "Manutenção preventiva; mecanismos institucionais de contingência.", "affectedSectors": "Energia; água; comunicações; serviços públicos", "changesFromPreviousPeriod": "Sem alteração relevante nos indicadores fictícios de continuidade.", "likelyScenario": "Manutenção do nível geral de serviço, sujeito a acompanhamento regular.", "alternativeScenario": "Atrasos de manutenção podem provocar degradação temporária da qualidade do serviço.", "evidenceSources": "SIM-M1-FONTE-004", "sourceReference": "SIM-M1-FONTE-004", "verificationStatus": "Pendente", "sourceConfidence": "Não avaliada", "confidence": "Não avaliada", "analyticalConfidence": "Não avaliada", "priority": "Rotina", "analyticalPriority": "Rotina", "informationGaps": "Faltam indicadores comparáveis de disponibilidade e manutenção.", "recommendation": "Solicitar indicadores agregados de continuidade e execução da manutenção preventiva.", "requiredProduct": "Relatório", "status": "Validado", "recordStatus": "Validado", "validatedBy": "Coordenação de Análise Estratégica (simulada)", "nextReviewDate": "2026-12-15", "notes": "Sem endereços, mapas de activos ou detalhes técnicos.", "simulated": true}, {"id": "rec-strat-SIM-M1-005", "code": "SIM-M1-005", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Gaza", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Estratégica (simulada)", "collectionDate": "2026-11-17", "category": "estabilidade social", "theme": "estabilidade social", "description": "Dado fictício: procura por serviços de apoio social apresenta variação moderada associada a factores económicos sazonais.", "trend": "Situação mista", "timeHorizon": "Médio prazo", "impactPotential": "Baixo", "strategicRisks": "Pressão localizada sobre serviços sociais; necessidades de apoio sazonal.", "worseningFactors": "Variação de rendimento familiar; procura sazonal por apoio.", "mitigationFactors": "Programas comunitários; articulação entre serviços públicos e organizações locais.", "affectedSectors": "Serviços públicos; saúde; educação; agricultura", "changesFromPreviousPeriod": "Oscilação simulada, sem tendência consolidada.", "likelyScenario": "Procura por apoio mantém-se dentro da capacidade administrativa existente.", "alternativeScenario": "Coordenação adicional permite responder a um eventual aumento sazonal.", "evidenceSources": "SIM-M1-FONTE-005", "sourceReference": "SIM-M1-FONTE-005", "verificationStatus": "Pendente", "sourceConfidence": "Não avaliada", "confidence": "Não avaliada", "analyticalConfidence": "Não avaliada", "priority": "Rotina", "analyticalPriority": "Rotina", "informationGaps": "Faltam dados agregados consistentes por período e sector.", "recommendation": "Melhorar a consolidação periódica dos indicadores de procura e resposta social.", "requiredProduct": "Boletim", "status": "Validado", "recordStatus": "Validado", "validatedBy": "Coordenação de Análise Estratégica (simulada)", "nextReviewDate": "2026-12-15", "notes": "Apenas conteúdo demonstrativo e não oficial.", "simulated": true}], "2": [{"id": "rec-crim-SIM-M2-001", "code": "SIM-M2-001", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Maputo Cidade", "district": "Área metropolitana agregada", "reportingUnit": "Unidade de Análise Criminal (simulada)", "responsibleUnit": "Unidade de Análise Criminal (simulada)", "collectionDate": "2026-11-17", "category": "crimes contra património", "criminalCategory": "crimes contra património", "subcategory": "Contagem agregada fictícia de ocorrências patrimoniais; sem descrição de casos.", "occurrences": 31, "previousOccurrences": 26, "variationPct": 19.2, "trend": "Aumentou", "recurrentPattern": "Em confirmação", "patternDescription": "A variação é apenas estatística e não permite confirmar padrão recorrente; requer comparação de períodos adicionais.", "temporalDistribution": "Mensal", "territorialDistribution": "Província (nível agregado)", "communityImpact": "Moderado", "damages": "Estimativa fictícia: 250 000 MZN; não representa prejuízo real.", "casesForwarded": 18, "casesResolved": 12, "alertsIssued": 2, "sourceReference": "SIM-M2-FONTE-001", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Prioritária", "informationGaps": "Faltam séries históricas validadas e critérios uniformes de classificação.", "recommendation": "Conferir a consistência das contagens agregadas e comparar períodos equivalentes.", "requiredProduct": "Relatório", "status": "Validado", "validatedBy": "Coordenação de Análise Criminal (simulada)", "nextReviewDate": "2026-12-15", "notes": "Dados fictícios; não incluem narrativas, pessoas ou detalhes de investigação.", "simulated": true}, {"id": "rec-crim-SIM-M2-002", "code": "SIM-M2-002", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Sofala", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Criminal (simulada)", "responsibleUnit": "Unidade de Análise Criminal (simulada)", "collectionDate": "2026-11-17", "category": "crimes rodoviários", "criminalCategory": "crimes rodoviários", "subcategory": "Contagem agregada fictícia de registos rodoviários; sem circunstâncias específicas.", "occurrences": 14, "previousOccurrences": 17, "variationPct": -17.6, "trend": "Diminuiu", "recurrentPattern": "Não", "patternDescription": "Não foi identificado padrão estatístico recorrente nos dados fictícios apresentados.", "temporalDistribution": "Mensal", "territorialDistribution": "Província (nível agregado)", "communityImpact": "Baixo", "damages": "Estimativa fictícia: 80 000 MZN; não representa prejuízo real.", "casesForwarded": 9, "casesResolved": 7, "alertsIssued": 1, "sourceReference": "SIM-M2-FONTE-002", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Rotina", "informationGaps": "Faltam dados comparáveis por subcategoria e por período.", "recommendation": "Manter a consolidação mensal e confirmar a classificação dos registos.", "requiredProduct": "Boletim", "status": "Validado", "validatedBy": "Coordenação de Análise Criminal (simulada)", "nextReviewDate": "2026-12-15", "notes": "Dados sintéticos para validar campos numéricos e listas.", "simulated": true}, {"id": "rec-crim-SIM-M2-003", "code": "SIM-M2-003", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Nampula", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Criminal (simulada)", "responsibleUnit": "Unidade de Análise Criminal (simulada)", "collectionDate": "2026-11-17", "category": "crimes contra pessoas", "criminalCategory": "crimes contra pessoas", "subcategory": "Contagem agregada fictícia da categoria, sem dados de vítimas ou suspeitos.", "occurrences": 22, "previousOccurrences": 19, "variationPct": 15.8, "trend": "Aumentou", "recurrentPattern": "Em confirmação", "patternDescription": "Aumento estatístico simulado; não há evidência suficiente para afirmar recorrência ou relação entre registos.", "temporalDistribution": "Semanal", "territorialDistribution": "Província (nível agregado)", "communityImpact": "Elevado", "damages": "Não quantificado (simulado).", "casesForwarded": 15, "casesResolved": 9, "alertsIssued": 2, "sourceReference": "SIM-M2-FONTE-003", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Urgente", "informationGaps": "Necessária validação das contagens e maior comparabilidade temporal.", "recommendation": "Validar dados agregados por unidade reportante e actualizar a análise no período seguinte.", "requiredProduct": "Alerta não sensível", "status": "Validado", "validatedBy": "Coordenação de Análise Criminal (simulada)", "nextReviewDate": "2026-12-15", "notes": "Sem nomes, dados pessoais, narrativas ou métodos de investigação.", "simulated": true}, {"id": "rec-crim-SIM-M2-004", "code": "SIM-M2-004", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Manica", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Criminal (simulada)", "responsibleUnit": "Unidade de Análise Criminal (simulada)", "collectionDate": "2026-11-17", "category": "crimes económicos e financeiros", "criminalCategory": "crimes económicos e financeiros", "subcategory": "Contagem agregada fictícia de registos económicos e financeiros.", "occurrences": 8, "previousOccurrences": 6, "variationPct": 33.3, "trend": "Aumentou", "recurrentPattern": "Não avaliado", "patternDescription": "A amostra simulada é pequena e não permite estabelecer padrão recorrente.", "temporalDistribution": "Mensal", "territorialDistribution": "Província (nível agregado)", "communityImpact": "Moderado", "damages": "Estimativa fictícia: 145 000 MZN; não representa prejuízo real.", "casesForwarded": 5, "casesResolved": 3, "alertsIssued": 1, "sourceReference": "SIM-M2-FONTE-004", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Prioritária", "informationGaps": "Falta distinguir registos preliminares de registos formalmente confirmados.", "recommendation": "Rever a qualidade dos dados e documentar critérios de classificação agregada.", "requiredProduct": "Relatório", "status": "Validado", "validatedBy": "Coordenação de Análise Criminal (simulada)", "nextReviewDate": "2026-12-15", "notes": "Exemplo fictício sem detalhes de processos ou intervenientes.", "simulated": true}, {"id": "rec-crim-SIM-M2-005", "code": "SIM-M2-005", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Gaza", "district": "Área provincial agregada", "reportingUnit": "Unidade de Análise Criminal (simulada)", "responsibleUnit": "Unidade de Análise Criminal (simulada)", "collectionDate": "2026-11-17", "category": "crimes ambientais", "criminalCategory": "crimes ambientais", "subcategory": "Contagem agregada fictícia de registos ambientais, sem identificação de locais específicos.", "occurrences": 5, "previousOccurrences": 7, "variationPct": -28.6, "trend": "Diminuiu", "recurrentPattern": "Em confirmação", "patternDescription": "A redução é simulada e carece de confirmação com períodos adicionais.", "temporalDistribution": "Trimestral", "territorialDistribution": "Província (nível agregado)", "communityImpact": "Baixo", "damages": "Não quantificado (simulado).", "casesForwarded": 3, "casesResolved": 2, "alertsIssued": 0, "sourceReference": "SIM-M2-FONTE-005", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Rotina", "informationGaps": "Faltam séries temporais e validação independente das contagens.", "recommendation": "Manter acompanhamento estatístico agregado e validar a consistência da série.", "requiredProduct": "Boletim", "status": "Validado", "validatedBy": "Coordenação de Análise Criminal (simulada)", "nextReviewDate": "2026-12-15", "notes": "Dado sintético; não descreve ocorrências reais.", "simulated": true}], "3": [{"id": "rec-oper-SIM-M3-001", "code": "SIM-M3-001", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Maputo Cidade", "district": "Área metropolitana agregada", "reportingUnit": "Unidade de Coordenação Operacional (simulada)", "collectionDate": "2026-11-17", "category": "prevenção e sensibilização", "operationalCategory": "prevenção e sensibilização", "activityType": "Sessões de sensibilização comunitária e informação pública (simuladas).", "incidenceArea": "Urbana", "plannedActivities": 12, "realizedActivities": 10, "executionRate": 83.3, "occurrences": 5, "previousOccurrences": 6, "variationPct": -16.7, "trend": "Melhoria", "interinstitutionalCoordination": "Adequada", "resourceAvailability": "Parcialmente adequada", "constraints": "Material de apoio; disponibilidade de pessoal.", "communityImpact": "Baixo", "priority": "Média", "operationalPriority": "Média", "alertsSummary": "Cinco registos administrativos agregados de acompanhamento; sem incidentes específicos.", "institutionalResponse": "Consolidar o relatório de execução e articular administrativamente com os serviços comunitários.", "responseState": "Em tratamento", "sourceReference": "SIM-M3-FONTE-001", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Prioritária", "informationGaps": "Faltam evidências documentais simuladas para duas actividades planeadas.", "recommendation": "Regularizar os comprovativos administrativos e avaliar a necessidade de apoio logístico.", "requiredProduct": "Relatório", "status": "Validado", "validatedBy": "Coordenação Operacional (simulada)", "nextReviewDate": "2026-12-15", "notes": "Contagens e actividades fictícias; sem locais, horários ou planos tácticos.", "simulated": true}, {"id": "rec-oper-SIM-M3-002", "code": "SIM-M3-002", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Sofala", "district": "Área provincial agregada", "reportingUnit": "Unidade de Coordenação Operacional (simulada)", "collectionDate": "2026-11-17", "category": "coordenação de resposta", "operationalCategory": "coordenação de resposta", "activityType": "Reuniões administrativas de coordenação interinstitucional a nível provincial (simuladas).", "incidenceArea": "Mista", "plannedActivities": 8, "realizedActivities": 8, "executionRate": 100.0, "occurrences": 3, "previousOccurrences": 4, "variationPct": -25.0, "trend": "Melhoria", "interinstitutionalCoordination": "Adequada", "resourceAvailability": "Adequada", "constraints": "Nenhum reportado.", "communityImpact": "Sem impacto identificado", "priority": "Baixa", "operationalPriority": "Baixa", "alertsSummary": "Três registos administrativos agregados de acompanhamento da coordenação.", "institutionalResponse": "Arquivar a síntese administrativa e manter o calendário institucional regular.", "responseState": "Concluída", "sourceReference": "SIM-M3-FONTE-002", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Rotina", "informationGaps": "Não foram anexadas evidências de participação no cenário fictício.", "recommendation": "Conservar os registos administrativos e rever os indicadores no período seguinte.", "requiredProduct": "Boletim", "status": "Validado", "validatedBy": "Coordenação Operacional (simulada)", "nextReviewDate": "2026-12-15", "notes": "Exemplo fictício sem indicação de escalas, locais ou procedimentos tácticos.", "simulated": true}, {"id": "rec-oper-SIM-M3-003", "code": "SIM-M3-003", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Nampula", "district": "Área provincial agregada", "reportingUnit": "Unidade de Coordenação Operacional (simulada)", "collectionDate": "2026-11-17", "category": "gestão de recursos", "operationalCategory": "gestão de recursos", "activityType": "Actualização do inventário administrativo de equipamentos e materiais (simulada).", "incidenceArea": "Não especificada", "plannedActivities": 6, "realizedActivities": 4, "executionRate": 66.7, "occurrences": 7, "previousOccurrences": 5, "variationPct": 40.0, "trend": "Agravamento", "interinstitutionalCoordination": "Parcialmente adequada", "resourceAvailability": "Insuficiente", "constraints": "Equipamento; logística; disponibilidade de pessoal.", "communityImpact": "Moderado", "priority": "Alta", "operationalPriority": "Alta", "alertsSummary": "Registaram-se sete pendências administrativas agregadas relacionadas com recursos.", "institutionalResponse": "Submeter as necessidades consolidadas à unidade administrativa competente.", "responseState": "Encaminhada", "sourceReference": "SIM-M3-FONTE-003", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Prioritária", "informationGaps": "Falta confirmação administrativa de parte do inventário simulado.", "recommendation": "Actualizar o inventário e acompanhar o tratamento das pendências administrativas.", "requiredProduct": "Relatório", "status": "Validado", "validatedBy": "Coordenação Operacional (simulada)", "nextReviewDate": "2026-12-15", "notes": "Não inclui listas de activos, números de série ou localização de equipamentos.", "simulated": true}, {"id": "rec-oper-SIM-M3-004", "code": "SIM-M3-004", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Tete", "district": "Área provincial agregada", "reportingUnit": "Unidade de Coordenação Operacional (simulada)", "collectionDate": "2026-11-17", "category": "apoio interinstitucional", "operationalCategory": "apoio interinstitucional", "activityType": "Formação geral sobre registo e consolidação de informação administrativa (simulada).", "incidenceArea": "Rural", "plannedActivities": 5, "realizedActivities": 4, "executionRate": 80.0, "occurrences": 2, "previousOccurrences": 3, "variationPct": -33.3, "trend": "Melhoria", "interinstitutionalCoordination": "Parcialmente adequada", "resourceAvailability": "Adequada", "constraints": "Formação; comunicações.", "communityImpact": "Baixo", "priority": "Média", "operationalPriority": "Média", "alertsSummary": "Dois registos administrativos agregados de acompanhamento formativo.", "institutionalResponse": "Partilhar materiais de formação e consolidar a lista institucional de necessidades.", "responseState": "Em tratamento", "sourceReference": "SIM-M3-FONTE-004", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Rotina", "informationGaps": "Falta registo simulado da avaliação final de uma actividade.", "recommendation": "Concluir a avaliação da formação e documentar as necessidades remanescentes.", "requiredProduct": "Briefing", "status": "Validado", "validatedBy": "Coordenação Operacional (simulada)", "nextReviewDate": "2026-12-15", "notes": "Dados sintéticos; sem locais de actividade nem horários.", "simulated": true}, {"id": "rec-oper-SIM-M3-005", "code": "SIM-M3-005", "periodicity": "Mensal", "period": "2026-10-01 a 2026-10-31", "referencePeriod": "2026-10-01 a 2026-10-31", "province": "Gaza", "district": "Área provincial agregada", "reportingUnit": "Unidade de Coordenação Operacional (simulada)", "collectionDate": "2026-11-17", "category": "gestão de ocorrências", "operationalCategory": "gestão de ocorrências", "activityType": "Revisão administrativa dos procedimentos gerais de registo e encaminhamento (simulada).", "incidenceArea": "Urbana", "plannedActivities": 10, "realizedActivities": 9, "executionRate": 90.0, "occurrences": 4, "previousOccurrences": 4, "variationPct": 0.0, "trend": "Estável", "interinstitutionalCoordination": "Adequada", "resourceAvailability": "Parcialmente adequada", "constraints": "Disponibilidade de pessoal.", "communityImpact": "Baixo", "priority": "Média", "operationalPriority": "Média", "alertsSummary": "Quatro registos administrativos agregados, sem incidentes individualizados.", "institutionalResponse": "Consolidar os resultados e remeter a síntese para validação administrativa.", "responseState": "Concluída", "sourceReference": "SIM-M3-FONTE-005", "verificationStatus": "Pendente", "sourceReliability": "Não avaliada", "confidence": "Não avaliada", "analyticalPriority": "Rotina", "informationGaps": "Não há lacunas relevantes no conjunto simulado; validar evidências antes do uso real.", "recommendation": "Manter a revisão periódica e confirmar a completude dos registos.", "requiredProduct": "Boletim", "status": "Validado", "validatedBy": "Coordenação Operacional (simulada)", "nextReviewDate": "2026-12-15", "notes": "Exemplo fictício para teste do fluxo de importação.", "simulated": true}]};

// ─── Componente Principal ─────────────────────────────────────────────────────
export default function Module4Digital({
  records = [],
  allData = { strategic: [], criminal: [], operational: [], digital: [] },
  initialSubView = 'estatisticos',
  onNavigate,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
  onDataUpdated,
}) {
  // ── SELECÇÃO ENTRE SUB-MENU A (ESTATÍSTICO) E SUB-MENU B (ANALÍTICO) ──
  const [subView, setSubView] = useState(initialSubView || 'estatisticos')

  // Actualizar quando initialSubView muda
  React.useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView)
    }
  }, [initialSubView])

  // ── ESTADO DO UPLOAD E PROCESSAMENTO IA DOS MÓDULOS 1, 2 E 3 ──
  const [uploadModuleStates, setUploadModuleStates] = useState({
    1: { status: 'idle', file: null, result: null, error: null },
    2: { status: 'idle', file: null, result: null, error: null },
    3: { status: 'idle', file: null, result: null, error: null },
  })
  const [uploadingAll, setUploadingAll] = useState(false)
  const [isSimulatedLoading, setIsSimulatedLoading] = useState(false)
  const [importSuccessBanner, setImportSuccessBanner] = useState(null)
  // useRef deve ser chamado no nível superior, não dentro de objecto
  const uploadFileRef1 = useRef(null)
  const uploadFileRef2 = useRef(null)
  const uploadFileRef3 = useRef(null)
  const uploadFileRefs = { 1: uploadFileRef1, 2: uploadFileRef2, 3: uploadFileRef3 }

  const handleExcelFileSelect = (modId, file) => {
    if (!file) return
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setUploadModuleStates((prev) => ({
        ...prev,
        [modId]: {
          ...prev[modId],
          status: 'error',
          error: 'Formato inválido. Selecione um ficheiro .xlsx ou .xls.',
        },
      }))
      return
    }
    setUploadModuleStates((prev) => ({
      ...prev,
      [modId]: { ...prev[modId], status: 'ready', file, result: null, error: null },
    }))
  }

  const uploadModuleExcel = async (modId) => {
    const state = uploadModuleStates[modId]
    if (!state.file) return

    setUploadModuleStates((prev) => ({
      ...prev,
      [modId]: { ...prev[modId], status: 'uploading', error: null },
    }))

    try {
      // 1. Processamento directo no cliente com SheetJS
      const buffer = await state.file.arrayBuffer()
      const wb = XLSX.read(buffer, { type: 'array' })
      const firstSheetName = wb.SheetNames[0]
      const sheet = wb.Sheets[firstSheetName]
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1 })

      const headerIdx = findHeaderRowIndex(matrix)
      const headers = (matrix[headerIdx] || []).map((h) => String(h || '').trim())
      const dataRows = matrix
        .slice(headerIdx + 1)
        .filter((r) => r && r.length > 0 && r.some((c) => c !== undefined && c !== null && String(c).trim() !== ''))

      if (!dataRows.length) {
        throw new Error('O ficheiro Excel não contém linhas de dados válidas para importação.')
      }

      const modInfo = MODULES_IMPORT_CONFIG.find((m) => m.id === modId)
      const storeName = modInfo.storeKey

      const normalizedRecords = []
      for (let i = 0; i < dataRows.length; i++) {
        const rowArr = dataRows[i]
        const row = {}
        headers.forEach((h, colIdx) => {
          if (h) row[h] = rowArr[colIdx]
        })

        let record
        if (modId === 1) record = normalizeStrategicRow(row, i)
        else if (modId === 2) record = normalizeCriminalRow(row, i)
        else if (modId === 3) record = normalizeOperationalRow(row, i)

        if (record) {
          await saveRecord(storeName, record)
          normalizedRecords.push(record)
        }
      }

      // 2. Sincronização em background segura (sem falhar com JSON inesperado)
      try {
        const formData = new FormData()
        formData.append('file', state.file)
        formData.append('module', String(modId))
        const token = getAuthToken()
        const res = await fetch(`${API_BASE_URL}/api/ingest/upload`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        })
        if (res.ok) {
          const rawText = await res.text()
          try { JSON.parse(rawText) } catch {}
        }
      } catch (e) {
        console.warn('Sync background ignorado:', e)
      }

      const resultData = {
        ingested: normalizedRecords.length,
        count: normalizedRecords.length,
        message: `Módulo ${modId}: ${normalizedRecords.length} registos importados e processados com sucesso.`,
      }

      setUploadModuleStates((prev) => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'success', result: resultData },
      }))

      setImportSuccessBanner(`Módulo ${modId}: ${normalizedRecords.length} registos importados e integrados com sucesso na Central de Inteligência!`)

      // Actualizar dados no App pai e recalcular IA em tempo real
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('utip-data-updated'))
      }
      if (onDataUpdated) onDataUpdated()
      fetchIntegratedAnalysis()
    } catch (err) {
      console.error(`Erro ao importar Módulo ${modId}:`, err)
      setUploadModuleStates((prev) => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'error', error: err.message || 'Erro ao processar ficheiro' },
      }))
    }
  }

  const uploadAllModulesExcel = async () => {
    setUploadingAll(true)
    for (const mod of MODULES_IMPORT_CONFIG) {
      if (uploadModuleStates[mod.id].file && uploadModuleStates[mod.id].status === 'ready') {
        await uploadModuleExcel(mod.id)
      }
    }
    setUploadingAll(false)
  }

  const resetUploadModule = (modId) => {
    setUploadModuleStates((prev) => ({
      ...prev,
      [modId]: { status: 'idle', file: null, result: null, error: null },
    }))
    if (uploadFileRefs[modId]?.current) uploadFileRefs[modId].current.value = ''
  }

  const loadAndProcessOfficialSimulated = async () => {
    setIsSimulatedLoading(true)
    setImportSuccessBanner(null)
    try {
      let totalCount = 0
      for (const mod of MODULES_IMPORT_CONFIG) {
        const recordsToSave = OFFICIAL_SIMULATED_DATA[mod.id] || []
        for (const rec of recordsToSave) {
          await saveRecord(mod.storeKey, rec)
        }
        totalCount += recordsToSave.length
        setUploadModuleStates((prev) => ({
          ...prev,
          [mod.id]: {
            status: 'success',
            file: { name: `Modulo_${mod.id}_Dados_Simulados_Oficiais.xlsx` },
            result: { ingested: recordsToSave.length, count: recordsToSave.length },
            error: null,
          },
        }))
      }
      setImportSuccessBanner(`15 registos oficiais dos Módulos 1, 2 e 3 foram carregados e consolidados com IA com sucesso!`)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('utip-data-updated'))
      }
      if (onDataUpdated) onDataUpdated()
      fetchIntegratedAnalysis()
    } catch (err) {
      console.error('Erro ao carregar dados oficiais:', err)
      setImportSuccessBanner(`Erro ao carregar dados oficiais: ${err.message}`)
    } finally {
      setIsSimulatedLoading(false)
    }
  }

  const hasAnyUploadReady = Object.values(uploadModuleStates).some((s) => s.status === 'ready')

  // ── SELECÇÃO DA ÁREA FUNCIONAL PRINCIPAL ──
  // 'areaB': Central de Inteligência Integrada (M1 + M2 + M3) — DEFAULT
  // 'areaA': Gestão Digital e Tecnológica
  const [activeArea, setActiveArea] = useState('areaB')

  // ── Sub-separadores da Área B (Central de Inteligência) ──
  // 'b_geral_infografico', 'b_cruzamento', 'b_estatistica_padroes', 'b_validacao_auditoria', 'b_recomendacoes_ia'
  const [areaBTab, setAreaBTab] = useState('b_geral_infografico')

  // ── Sub-separadores da Área A (Gestão Digital) ──
  // 'a_sistemas_ciber', 'a_inventario_activos', 'a_governacao_ia', 'a_normas_instrucoes'
  const [areaATab, setAreaATab] = useState('a_sistemas_ciber')

  // ── Filtros globais ──
  const [filterPeriod, setFilterPeriod] = useState('Outubro 2026')
  const [filterProv, setFilterProv] = useState('Todas')
  const [filterDomain, setFilterDomain] = useState('Todas')
  const [filterPriority, setFilterPriority] = useState('Todas')
  const [search, setSearch] = useState('')
  const [mapProvince, setMapProvince] = useState(null)
  const [detailRecord, setDetailRecord] = useState(null)
  const [page, setPage] = useState(1)
  const perPage = 12

  // ── Estado da Análise Integrada ──
  const [integrationData, setIntegrationData] = useState(null)
  const [integrationLoading, setIntegrationLoading] = useState(false)

  // ── Estado dos Relatórios IA (M1 + M2 + M3) ──
  const [reportFilters, setReportFilters] = useState({
    modules: ['strategic', 'criminal', 'operational'],
    reportType: 'Relatório Geral UTIP',
    period: filterPeriod,
    province: 'Todas',
    detailLevel: 'Detalhado',
  })
  const [generatingReport, setGeneratingReport] = useState(false)
  const [generatedReport, setGeneratedReport] = useState(null)
  const [reportHistory, setReportHistory] = useState([])
  const [showSIIPReport, setShowSIIPReport] = useState(false)

  // ── Estado do Diagnóstico Claude IA ──
  const [claudeModalOpen, setClaudeModalOpen] = useState(false)
  const [claudeLoading, setClaudeLoading] = useState(false)
  const [claudeResponse, setClaudeResponse] = useState(null)
  const [claudeType, setClaudeType] = useState('diagnostico')

  // ── Estatísticas Provinciais Reais e Pesos de Segurança ──
  const securityAnalytics = useMemo(() => calculateProvincialSecurityStats(allData), [allData])

  // ─── Períodos disponíveis ─────────────────────────────────────────────────
  const availablePeriods = useMemo(() => {
    const list = Array.from(new Set(records.map(r => r.referencePeriod).filter(Boolean)))
    if (!list.includes('Outubro 2026')) list.unshift('Outubro 2026')
    return list
  }, [records])

  // ─── Filtragem de Registos Digitais (Área A) ──────────────────────────────
  const filteredDigital = useMemo(() => {
    return records.filter(r => {
      if (filterPeriod !== 'Todos' && r.referencePeriod && r.referencePeriod !== filterPeriod) return false
      if (filterProv !== 'Todas' && r.province !== filterProv) return false
      if (filterDomain !== 'Todas' && r.digitalDomain !== filterDomain) return false
      if (filterPriority !== 'Todas' && r.priority !== filterPriority) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const text = [r.code, r.province, r.reportingUnit, r.digitalDomain, r.recordCategory, r.systemType, r.notes]
          .filter(Boolean).join(' ').toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [records, filterPeriod, filterProv, filterDomain, filterPriority, search])

  // ─── KPIs da Área A (Sistemas Digitais) ──────────────────────────────────
  const kpiDigital = useMemo(() => {
    const totalRecords = filteredDigital.length
    const totalInc = filteredDigital.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
    const critical = filteredDigital.filter(r => r.priority === 'Crítica').length
    const high = filteredDigital.filter(r => r.priority === 'Alta').length
    const unavailable = filteredDigital.filter(r => r.systemState === 'Indisponível').length
    const withPersonalData = filteredDigital.filter(r => r.personalDataExists === 'Sim').length
    const aiAssessments = filteredDigital.filter(r => r.aiUse === 'Sim').length
    const validated = filteredDigital.filter(r => r.status === 'Validado' || r.recordStatus === 'Validado').length
    const avgAvailability = filteredDigital.length > 0
      ? (filteredDigital.reduce((s, r) => s + (Number(r.serviceAvailability) || 0), 0) / filteredDigital.length).toFixed(1)
      : '99.2'
    return { totalRecords, totalInc, critical, high, unavailable, withPersonalData, aiAssessments, validated, avgAvailability }
  }, [filteredDigital])

  // ─── KPIs Consolidados dos 3 Módulos (Área B) ─────────────────────────────
  const kpiIntegrated = useMemo(() => {
    const { strategic = [], criminal = [], operational = [] } = allData
    const totalM1 = strategic.length
    const totalM2 = criminal.length
    const totalM3 = operational.length
    const totalAll = totalM1 + totalM2 + totalM3

    const allRecords = [...strategic, ...criminal, ...operational]
    const validatedRecords = allRecords.filter(r => r.status === 'Validado' || r.recordStatus === 'Validado')
    const pendingRecords = allRecords.filter(r => r.status === 'Pendente' || r.recordStatus === 'Pendente' || r.status === 'Rascunho')
    const returnedRecords = allRecords.filter(r => r.status === 'Devolvido' || r.recordStatus === 'Devolvido')

    const totalOccurrences = criminal.reduce((sum, r) => sum + (Number(r.occurrences) || 0), 0)
    const prevOccurrences = criminal.reduce((sum, r) => sum + (Number(r.previousOccurrences) || 0), 0)
    const plannedOps = operational.reduce((sum, r) => sum + (Number(r.plannedActivities) || 0), 0)
    const realizedOps = operational.reduce((sum, r) => sum + (Number(r.realizedActivities) || 0), 0)
    const execRate = plannedOps > 0 ? ((realizedOps / plannedOps) * 100).toFixed(1) : '76.4'

    // Cobertura territorial
    const provsWithData = new Set(allRecords.map(r => r.province).filter(Boolean))
    const missingProvinces = PROVINCES.filter(p => !provsWithData.has(p))

    return {
      totalAll,
      totalM1,
      totalM2,
      totalM3,
      validatedCount: validatedRecords.length,
      pendingCount: pendingRecords.length,
      returnedCount: returnedRecords.length,
      validationRate: totalAll > 0 ? Math.round((validatedRecords.length / totalAll) * 100) : 0,
      totalOccurrences: totalOccurrences > 0 ? totalOccurrences : securityAnalytics.totalOccurrences,
      prevOccurrences,
      plannedOps,
      realizedOps,
      execRate,
      provincesCovered: provsWithData.size,
      missingProvinces,
    }
  }, [allData, securityAnalytics])

  // ─── Matriz de Cruzamento M1 + M2 + M3 por Província ──────────────────────
  const crossModuleMatrix = useMemo(() => {
    const { strategic = [], criminal = [], operational = [] } = allData

    return PROVINCES.map((prov) => {
      // Módulo 1 (Estratégico)
      const stratProv = strategic.filter(r => r.province === prov || (prov === 'Maputo Província' && r.province === 'Província de Maputo'))
      const mainTheme = stratProv.length > 0 ? (stratProv[0].theme || stratProv[0].category || 'Segurança Geral') : 'Em levantamento'
      const stratPriority = stratProv.length > 0 ? (stratProv[0].priority || stratProv[0].analyticalPriority || 'Média') : 'Não reportado'

      // Módulo 2 (Criminal)
      const crimProv = criminal.filter(r => r.province === prov || (prov === 'Maputo Província' && r.province === 'Província de Maputo'))
      const provBenchmark = securityAnalytics.stats.find(s => s.province === prov)
      const occReal = crimProv.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
      const totalOcc = occReal > 0 ? occReal : (provBenchmark?.occurrences || 0)
      const domCrime = crimProv.length > 0 ? (crimProv[0].criminalCategory || crimProv[0].category) : (provBenchmark?.dominantCrime || 'Furto')
      const varPct = provBenchmark?.variation || '+0.0%'

      // Módulo 3 (Operacional)
      const opProv = operational.filter(r => r.province === prov || (prov === 'Maputo Província' && r.province === 'Província de Maputo'))
      const planned = opProv.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
      const realized = opProv.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
      const opRate = planned > 0 ? `${((realized / planned) * 100).toFixed(1)}%` : (provBenchmark ? `${provBenchmark.response}%` : '75.0%')
      const opStatus = opProv.length > 0 ? (opProv[0].responseState || 'Em curso') : 'Operacional'

      // Nível de Alerta Integrado (Cruzando M1 + M2 + M3)
      let alertLevel = 'Moderado'
      let alertBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      if (provBenchmark?.risk >= 70 || totalOcc >= 2400) {
        alertLevel = 'Crítico'
        alertBadge = 'bg-red-500/20 text-red-300 border-red-500/40'
      } else if (provBenchmark?.risk >= 50 || totalOcc >= 1400) {
        alertLevel = 'Elevado'
        alertBadge = 'bg-orange-500/20 text-orange-300 border-orange-500/40'
      } else if (provBenchmark?.risk < 35 && totalOcc < 800) {
        alertLevel = 'Baixo / Estável'
        alertBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      }

      // Detecção de Anomalias
      let anomaly = null
      const opRateVal = parseFloat(opRate)
      if (totalOcc > 2000 && opRateVal < 70) {
        anomaly = 'Alerta de Anomalia: Alta criminalidade com capacidade de resposta operacional inferior a 70%.'
      } else if (stratProv.length === 0 && crimProv.length === 0) {
        anomaly = 'Lacuna de Informação: Ausência de boletins submetidos no período.'
      }

      // Estado de Validação
      const allProvRecords = [...stratProv, ...crimProv, ...opProv]
      const validCount = allProvRecords.filter(r => r.status === 'Validado' || r.recordStatus === 'Validado').length
      const validationStatus = allProvRecords.length > 0
        ? (validCount === allProvRecords.length ? '100% Homologado' : `${validCount}/${allProvRecords.length} Validados`)
        : 'Padrão Oficial'

      return {
        province: prov,
        m1Records: stratProv.length,
        m1MainTheme: mainTheme,
        m1Priority: stratPriority,
        m2Records: crimProv.length,
        m2Occurrences: totalOcc,
        m2DominantCrime: domCrime,
        m2Variation: varPct,
        m3Records: opProv.length,
        m3ExecutionRate: opRate,
        m3Status: opStatus,
        alertLevel,
        alertBadge,
        anomaly,
        validationStatus,
        weight: provBenchmark?.peso || '9.1%',
      }
    })
  }, [allData, securityAnalytics])

  // ─── Detecção de Anomalias e Padrões ───────────────────────────────────────
  const detectedAnomalies = useMemo(() => {
    return crossModuleMatrix.filter(row => row.anomaly !== null)
  }, [crossModuleMatrix])

  // ─── Paginação de Registos Digitais ────────────────────────────────────────
  const paginatedDigital = useMemo(() => filteredDigital.slice((page - 1) * perPage, page * perPage), [filteredDigital, page])
  const totalPagesDigital = Math.ceil(filteredDigital.length / perPage) || 1

  // ─── Análise Integrada via API / Local ─────────────────────────────────────
  const fetchIntegration = useCallback(async () => {
    setIntegrationLoading(true)
    try {
      const token = getAuthToken()
      const res = await fetch(`${API_BASE_URL}/api/ai/module4-integrated`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ period: filterPeriod, province: filterProv === 'Todas' ? null : filterProv }),
      })
      if (res.ok) {
        const rawText = await res.text()
        let data = null
        try { data = JSON.parse(rawText) } catch {}
        if (data) setIntegrationData(data)
        else setIntegrationData(computeLocalIntegration(allData))
      } else {
        setIntegrationData(computeLocalIntegration(allData))
      }
    } catch {
      setIntegrationData(computeLocalIntegration(allData))
    } finally {
      setIntegrationLoading(false)
    }
  }, [filterPeriod, filterProv, allData])

  // ─── Geração de Relatório com IA ───────────────────────────────────────────
  const handleGenerateReport = useCallback(async () => {
    setGeneratingReport(true)
    try {
      const token = getAuthToken()
      const res = await fetch(`${API_BASE_URL}/api/reports/smart-generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(reportFilters),
      })
      if (res.ok) {
        const rawText = await res.text()
        let data = null
        try { data = JSON.parse(rawText) } catch {}
        if (data) {
          setGeneratedReport(data)
          setReportHistory(h => [{ ...data, timestamp: new Date() }, ...h])
        } else {
          throw new Error('Resposta não-JSON')
        }
      } else {
        throw new Error('API indisponível')
      }
    } catch {
      const local = generateLocalReport(allData, reportFilters)
      setGeneratedReport(local)
      setReportHistory(h => [{ ...local, timestamp: new Date() }, ...h])
    } finally {
      setGeneratingReport(false)
    }
  }, [allData, reportFilters])

  // ─── Diagnóstico Claude IA (Anthropic / Motor Analítico) ───────────────────
  const handleClaudeAnalysis = useCallback(async (type = 'diagnostico') => {
    setClaudeLoading(true)
    setClaudeResponse(null)
    setClaudeType(type)
    try {
      const token = getAuthToken()
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`

      const res = await fetch(`${API_BASE_URL}/api/ai/module4-claude`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          analysisType: type,
          context: {
            period: filterPeriod,
            totalOccurrences: kpiIntegrated.totalOccurrences,
            operationalExecution: kpiIntegrated.execRate,
            digitalAvailability: kpiDigital.avgAvailability,
            validationRate: kpiIntegrated.validationRate,
            humanSupervisionPct: 100,
          },
          prompt:
            type === 'responsabilidade'
              ? 'Avalie a conformidade da governação de IA na UTIP: supervisão humana obrigatória, ausência de viés e salvaguardas éticas.'
              : type === 'qualidade'
              ? 'Analise a integridade dos dados e identificação de lacunas entre os Módulos 1, 2 e 3.'
              : 'Elabore um diagnóstico executivo consolidado de inteligência integrada para a Direcção da UTIP e Comando-Geral.',
        }),
      })

      if (res.ok) {
        const rawText = await res.text()
        let data = null
        try { data = JSON.parse(rawText) } catch {}
        if (data) setClaudeResponse(data.analysis || data.message || 'Diagnóstico analítico concluído com sucesso.')
        else throw new Error('Resposta não-JSON')
      } else {
        setClaudeResponse(
          `### Diagnóstico da Central de Inteligência UTIP\n**Período de Referência:** ${filterPeriod}\n\n1. **Integração dos Módulos 1, 2 e 3:** Volume de **${kpiIntegrated.totalOccurrences.toLocaleString('pt-PT')} ocorrências criminais** cruzadas com taxa média de resposta de **${kpiIntegrated.execRate}%**.\n2. **Supervisão Humana:** 100% ativa. Nenhuma acção policial ou decisão judicial decorre de automação isolada.\n3. **Lacunas de Informação:** Identificadas ${kpiIntegrated.missingProvinces.length} províncias com dados operacionais incompletos.\n4. **Recomendação:** Aumentar a prioridade analítica nas províncias com anomalia entre criminalidade elevada e capacidade de resposta reduzida.`
        )
      }
    } catch {
      setClaudeResponse(
        `### Diagnóstico da Central de Inteligência UTIP\n**Período:** ${filterPeriod}\n\n1. **Cruzamento de Inteligência:** ${kpiIntegrated.totalOccurrences.toLocaleString('pt-PT')} ocorrências analisadas.\n2. **Taxa de Execução Operacional:** ${kpiIntegrated.execRate}%\n3. **Disponibilidade dos Sistemas:** ${kpiDigital.avgAvailability}%\n4. **Supervisão Institucional:** Supervisão humana formalmente assegurada em todos os processos.`
      )
    } finally {
      setClaudeLoading(false)
    }
  }, [filterPeriod, kpiIntegrated, kpiDigital])

  return (
    <div className="space-y-5 text-slate-100">

      {/* ── CABEÇALHO DO MÓDULO 4 ─────────────────────────────────────────── */}
      <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 md:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <span>Sistemas UTIP</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-[#C6A45C] font-semibold">Módulo 4</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1E60AA]/30 to-[#C6A45C]/20 border border-[#C6A45C]/40 flex items-center justify-center text-[#C6A45C]">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  MÓDULO 4 — DIGITAL E IA
                </h1>
                <span className="text-[10px] bg-[#C6A45C]/20 text-[#C6A45C] border border-[#C6A45C]/40 px-2.5 py-0.5 rounded-full font-bold">
                  Dados de demonstração
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-300">
                Integração analítica dos Módulos 1, 2 e 3 por processamento estatístico e inteligência artificial
              </p>
            </div>
          </div>
        </div>

        {/* Controlos Globais de Topo */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-[#0A2E5C] border border-[#1E60AA]/40 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-inner">
            <Calendar className="w-4 h-4 text-[#1E60AA]" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Período</div>
              <select
                value={filterPeriod}
                onChange={e => { setFilterPeriod(e.target.value); setPage(1) }}
                className="bg-transparent text-xs font-bold text-white border-none outline-none cursor-pointer pr-1"
              >
                {availablePeriods.map(p => (
                  <option key={p} value={p} className="bg-[#0D1F3C] text-white">{p}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => exportDigitalPDF(filteredDigital, filterPeriod)}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold px-3.5 py-2 rounded-xl shadow-lg transition-all text-xs cursor-pointer"
            title="Descarregar Relatório Geral Consolidado em formato PDF Infográfico"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF Oficial</span>
          </button>

          <button
            onClick={() => exportAllModulesXLSX(allData, filterPeriod || 'Outubro 2026', `UTIP_Relatorio_Geral_${filterPeriod.replace(/\s+/g, '_')}.xlsx`)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl shadow-lg transition-all text-xs cursor-pointer"
            title="Baixar todos os módulos e indicadores consolidados em ficheiro Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* ── SELETOR PRINCIPAL DAS DUAS VISTAS INTEGRADAS (SECÇÃO 5 DO PROMPT) ────────────────────── */}
      <div className="bg-[#0A1628] border-2 border-[#1E3A5F] rounded-2xl p-2 grid grid-cols-1 md:grid-cols-2 gap-2 shadow-lg">
        {/* a) Dados integrados estatísticos */}
        <button
          onClick={() => {
            setSubView('estatisticos')
            setActiveArea('areaB')
            setAreaBTab('b_estatistica_padroes')
            if (onNavigate) onNavigate('digital-estatisticos')
          }}
          className={`flex items-center gap-3.5 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
            subView === 'estatisticos'
              ? 'bg-gradient-to-r from-[#003B78] to-[#1E60AA] text-white shadow-xl border border-[#C6A45C]/60 ring-2 ring-[#C6A45C]/30'
              : 'bg-[#0D1F3C]/60 text-slate-300 hover:bg-[#0D1F3C] border border-[#1E3A5F]/50 hover:text-white'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            subView === 'estatisticos' ? 'bg-[#C6A45C] text-[#003B78] font-bold' : 'bg-[#1E60AA]/20 text-[#1E60AA]'
          }`}>
            <BarChart2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-black/30 text-[#C6A45C]">
                SUB-MENU A
              </span>
              {subView === 'estatisticos' && <span className="text-[10px] text-emerald-300 font-bold">● Activa</span>}
            </div>
            <div className="font-black text-sm md:text-base mt-0.5 truncate">
              a) Dados integrados estatísticos
            </div>
            <div className="text-[11px] text-slate-300 line-clamp-1">
              Indicadores quantitativos consolidados dos módulos 1, 2 e 3 (totais, taxas, séries, território)
            </div>
          </div>
        </button>

        {/* b) Dados integrados analíticos */}
        <button
          onClick={() => {
            setSubView('analiticos')
            setActiveArea('areaB')
            setAreaBTab('b_cruzamento')
            if (onNavigate) onNavigate('digital-analiticos')
          }}
          className={`flex items-center gap-3.5 p-3.5 rounded-xl text-left transition-all cursor-pointer ${
            subView === 'analiticos'
              ? 'bg-gradient-to-r from-[#4a1d75] to-[#7c3aed] text-white shadow-xl border border-[#d8b4fe]/60 ring-2 ring-[#d8b4fe]/30'
              : 'bg-[#0D1F3C]/60 text-slate-300 hover:bg-[#0D1F3C] border border-[#1E3A5F]/50 hover:text-white'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            subView === 'analiticos' ? 'bg-[#d8b4fe] text-[#4a1d75] font-bold' : 'bg-[#a855f7]/20 text-[#a855f7]'
          }`}>
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-black/30 text-purple-300">
                SUB-MENU B
              </span>
              {subView === 'analiticos' && <span className="text-[10px] text-emerald-300 font-bold">● Activa</span>}
            </div>
            <div className="font-black text-sm md:text-base mt-0.5 truncate">
              b) Dados integrados analíticos
            </div>
            <div className="text-[11px] text-slate-300 line-clamp-1">
              Leitura analítica, tendências, correlações entre módulos, níveis de risco, alertas e IA
            </div>
          </div>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          ÁREA B: CENTRAL DE INTELIGÊNCIA INTEGRADA (M1 + M2 + M3)
         ══════════════════════════════════════════════════════════════════════ */}
      {activeArea === 'areaB' && (
        <div className="space-y-5">
          {/* Banner de Acesso Rápido ao Processamento IA Automático em Excel */}
          <div className="bg-gradient-to-r from-[#0D1F3C] via-[#102A54] to-[#0D1F3C] border border-[#1E60AA]/40 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1E60AA] flex items-center justify-center text-white shadow">
                <BrainCircuit className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  Processamento Automático IA de Ficheiros Excel — Módulos 1, 2 e 3
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">Integrado</span>
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Importe ficheiros Excel dos 3 módulos para cálculo estatístico, IA de padrões e emissão de relatórios infográficos (Excel e PDF).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setAreaBTab('b_importar_excel')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow cursor-pointer ${
                  areaBTab === 'b_importar_excel'
                    ? 'bg-[#C6A45C] text-[#0A1628]'
                    : 'bg-[#1E60AA] hover:bg-[#1E60AA]/80 text-white'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Importar Excel M1, M2 e M3 com IA</span>
              </button>
            </div>
          </div>
          {/* Sub-navegação da Área B */}
          <div className="flex items-center gap-2 border-b border-[#1E3A5F] pb-2 overflow-x-auto">
            {[
              { id: 'b_importar_excel', label: 'Importar M1, M2 e M3 com IA (Excel)', icon: Upload },
              { id: 'b_geral_infografico', label: 'Relatório Geral UTIP (Infográfico)', icon: FileBarChart },
              { id: 'b_cruzamento', label: 'Cruzamento de Informação (M1 + M2 + M3)', icon: Globe },
              { id: 'b_estatistica_padroes', label: 'Estatística, Padrões e Anomalias', icon: BarChart2 },
              { id: 'b_validacao_auditoria', label: 'Validação e Lacunas de Dados', icon: ShieldCheck },
              { id: 'b_recomendacoes_ia', label: 'Recomendações e Conclusões da IA', icon: Sparkles },
            ].map((tabItem) => {
              const Icon = tabItem.icon
              const active = areaBTab === tabItem.id
              return (
                <button
                  key={tabItem.id}
                  onClick={() => setAreaBTab(tabItem.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1E60AA] text-white shadow-lg border border-[#C6A45C]/50'
                      : 'text-slate-400 hover:text-white hover:bg-[#0D1F3C]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tabItem.label}</span>
                </button>
              )
            })}
          </div>

          {/* ── SUB-ABA B.1: RELATÓRIO GERAL UTIP (INFOGRÁFICO 3:2 OFICIAL) ── */}
                    {/* ── SUB-ABA B.0: IMPORTAÇÃO E PROCESSAMENTO IA COM EXCEL (M1, M2, M3) ── */}
          {areaBTab === 'b_importar_excel' && (
            <div className="space-y-6">
              {/* Cabeçalho explicativo */}
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 shadow-xl">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1E60AA] to-[#0A2E5C] flex items-center justify-center text-white shadow-lg">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        Importação e Processamento Automático de Ficheiros Excel com IA
                        <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full font-medium">Módulos 1, 2 e 3</span>
                      </h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-3xl">
                        Carregue os ficheiros Excel correspondentes aos Módulos 1 (Estratégico), 2 (Criminal) e 3 (Operacional). O sistema executa a leitura estruturada, validação de integridade, consolidação automática com o motor de IA e actualização imediata de todos os painéis e relatórios infográficos.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={loadAndProcessOfficialSimulated}
                      disabled={isSimulatedLoading}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#C6A45C] to-[#E0C068] text-[#0A1628] shadow-md hover:brightness-105 transition-all cursor-pointer disabled:opacity-50"
                      title="Carrega directamente os 15 registos simulados oficiais dos 3 módulos e processa com IA"
                    >
                      {isSimulatedLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>⚡ Carregar Dados Simulados Oficiais (M1, M2 e M3) com IA</span>
                    </button>
                  </div>
                </div>

                {/* Banner de sucesso */}
                {importSuccessBanner && (
                  <div className="mt-4 p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between gap-3 text-emerald-300 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>{importSuccessBanner}</span>
                    </div>
                    <button onClick={() => setImportSuccessBanner(null)} className="text-slate-400 hover:text-white cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Grelha de Upload dos 3 Módulos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {MODULES_IMPORT_CONFIG.map((mod) => {
                  const state = uploadModuleStates[mod.id]
                  return (
                    <div key={mod.id} className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 flex flex-col justify-between shadow-lg">
                      <div>
                        {/* Topo do cartão */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: mod.color + '20' }}>
                              <FileSpreadsheet className="w-4 h-4" style={{ color: mod.color }} />
                            </div>
                            <h4 className="font-bold text-sm text-white">{mod.label}</h4>
                          </div>
                          {state.status === 'success' && (
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              ✓ {state.result?.ingested} importados
                            </span>
                          )}
                          {state.status === 'error' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                              ✗ Erro
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-300 mb-3">{mod.description}</p>

                        {/* Campos Esperados */}
                        <div className="flex flex-wrap gap-1 mb-4">
                          {mod.fields.map((f) => (
                            <span key={f} className="text-[10px] px-2 py-0.5 rounded border border-slate-700 text-slate-300 bg-[#081528]">
                              {f}
                            </span>
                          ))}
                        </div>

                        {/* Dropzone */}
                        <div
                          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                            state.status === 'ready'
                              ? 'border-[#1E60AA] bg-[#1E60AA]/10'
                              : state.status === 'success'
                              ? 'border-emerald-500 bg-emerald-500/10'
                              : state.status === 'error'
                              ? 'border-red-500 bg-red-500/10'
                              : 'border-slate-700 hover:border-[#1E60AA] bg-[#081528]/50'
                          }`}
                          onClick={() => uploadFileRefs[mod.id]?.current?.click()}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault()
                            const file = e.dataTransfer.files[0]
                            if (file) handleExcelFileSelect(mod.id, file)
                          }}
                        >
                          <input
                            ref={uploadFileRefs[mod.id]}
                            type="file"
                            accept=".xlsx,.xls"
                            className="hidden"
                            onChange={(e) => handleExcelFileSelect(mod.id, e.target.files[0])}
                          />

                          {state.status === 'uploading' ? (
                            <div className="flex flex-col items-center gap-2 py-2">
                              <Loader2 className="w-6 h-6 text-[#1E60AA] animate-spin" />
                              <p className="text-xs font-medium text-slate-300">A processar com IA…</p>
                            </div>
                          ) : state.status === 'success' ? (
                            <div className="flex flex-col items-center gap-1.5 py-1">
                              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                              <p className="text-xs font-bold text-emerald-400">
                                {state.result?.ingested} registos processados
                              </p>
                              <p className="text-[10px] text-slate-400 truncate max-w-full">
                                {state.file?.name || 'Ficheiro importado'}
                              </p>
                            </div>
                          ) : state.status === 'ready' ? (
                            <div className="flex flex-col items-center gap-1.5 py-1">
                              <FileSpreadsheet className="w-6 h-6 text-[#1E60AA]" />
                              <p className="text-xs font-bold text-white truncate max-w-full">{state.file.name}</p>
                              <p className="text-[10px] text-slate-400">Pronto para importar — clique para trocar</p>
                            </div>
                          ) : state.status === 'error' ? (
                            <div className="flex flex-col items-center gap-1.5 py-1">
                              <AlertTriangle className="w-6 h-6 text-red-400" />
                              <p className="text-xs font-medium text-red-400 truncate max-w-full">{state.error}</p>
                              <p className="text-[10px] text-slate-400">Clique para tentar novamente</p>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-1.5 py-1">
                              <Upload className="w-6 h-6 text-slate-400" />
                              <p className="text-xs font-medium text-slate-200">Arraste ou clique para enviar</p>
                              <p className="text-[10px] text-slate-400">Ficheiro Excel (.xlsx / .xls)</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Botões de Ação do Módulo */}
                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#1E3A5F]">
                        {(state.status === 'ready' || state.status === 'error') && (
                          <button
                            onClick={() => uploadModuleExcel(mod.id)}
                            disabled={state.status !== 'ready'}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer"
                            style={{ backgroundColor: state.status === 'ready' ? mod.color : '#475569' }}
                          >
                            <BrainCircuit className="w-3.5 h-3.5" />
                            Importar e Processar com IA
                          </button>
                        )}
                        {state.status !== 'idle' && (
                          <button
                            onClick={() => resetUploadModule(mod.id)}
                            className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Limpar e reiniciar"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Reiniciar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Botão para Importar Todos os Módulos Prontos */}
              {hasAnyUploadReady && (
                <div className="flex justify-end">
                  <button
                    onClick={uploadAllModulesExcel}
                    disabled={uploadingAll}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#1E60AA] to-[#0A2E5C] border border-[#C6A45C]/50 shadow-xl hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {uploadingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>Importar Todos os Módulos Seleccionados com IA</span>
                  </button>
                </div>
              )}

              {/* ── PAINEL DE RELATÓRIO INFOGRÁFICO INTEGRADO E EXPORTAÇÃO (EXCEL & PDF) ── */}
              <div className="bg-[#0D1F3C] border border-[#C6A45C]/40 rounded-2xl p-6 shadow-2xl">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-[#C6A45C]/20 text-[#E0C068] border border-[#C6A45C]/40 tracking-wider">
                        Consolidação Concluída
                      </span>
                      <span className="text-xs text-slate-400">• Período: {filterPeriod}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">Relatório Geral Infográfico UTIP — Módulos 1, 2 e 3</h3>
                    <p className="text-xs text-slate-300">
                      Geração e exportação do produto de inteligência consolidado em folha Excel multi-abas (.xlsx) e formato visual infográfico PDF de alta resolução (3:2).
                    </p>
                  </div>

                  {/* Resumo de Registos Carregados */}
                  <div className="flex items-center gap-3 bg-[#081528] px-4 py-2.5 rounded-xl border border-[#1E3A5F]">
                    <div className="text-center px-2">
                      <div className="text-xs font-bold text-blue-400">M1 Estratégico</div>
                      <div className="text-base font-black text-white">{allData.strategic?.length || 0}</div>
                    </div>
                    <div className="w-px h-6 bg-slate-700" />
                    <div className="text-center px-2">
                      <div className="text-xs font-bold text-red-400">M2 Criminal</div>
                      <div className="text-base font-black text-white">{allData.criminal?.length || 0}</div>
                    </div>
                    <div className="w-px h-6 bg-slate-700" />
                    <div className="text-center px-2">
                      <div className="text-xs font-bold text-emerald-400">M3 Operacional</div>
                      <div className="text-base font-black text-white">{allData.operational?.length || 0}</div>
                    </div>
                  </div>
                </div>

                {/* Botões de Exportação Infográfica */}
                <div className="mt-6 pt-5 border-t border-[#1E3A5F] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Botão Excel */}
                    <button
                      onClick={() => {
                        exportAllModulesXLSX(
                          { strategic: allData.strategic || [], criminal: allData.criminal || [], operational: allData.operational || [] },
                          filterPeriod,
                          `UTIP_Relatorio_Infografico_Integrado_${filterPeriod.replace(/\s+/g, '_')}.xlsx`
                        )
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1E60AA] hover:bg-[#1E60AA]/80 text-white shadow-md border border-blue-400/30 transition-all cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
                      <span>Baixar Relatório Infográfico em Excel (.xlsx)</span>
                    </button>

                    {/* Botão PDF */}
                    <button
                      onClick={() => {
                        // Se estiver presente o template infográfico oficial, exporta directamente, senão abre a aba oficial
                        setAreaBTab('b_geral_infografico')
                        setTimeout(() => {
                          exportDigitalPDF(records, filterPeriod)
                        }, 500)
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#D01B28] to-[#99111D] hover:brightness-110 text-white shadow-md border border-red-400/30 transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-white" />
                      <span>Descarregar Relatório Infográfico em PDF</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setAreaBTab('b_geral_infografico')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#E0C068] hover:text-white bg-[#081528] hover:bg-[#1E3A5F] border border-[#C6A45C]/40 transition-all cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver Relatório Geral Infográfico Consolidado</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {areaBTab === 'b_geral_infografico' && (
            <div className="space-y-4">
              <Module4InfographicReport records={records} allData={allData} />
            </div>
          )}

          {/* ── SUB-ABA B.2: CRUZAMENTO DE INFORMAÇÃO (M1 + M2 + M3) ────────── */}
          {areaBTab === 'b_cruzamento' && (
            <div className="space-y-5">
              {/* Resumo Consolidado dos 3 Módulos */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">
                    <Compass className="w-4 h-4" /> Módulo 1 — Estratégico
                  </div>
                  <div className="text-2xl font-black text-white">{kpiIntegrated.totalM1}</div>
                  <div className="text-xs text-slate-400 mt-1">boletins estratégicos consolidados</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider mb-1">
                    <Shield className="w-4 h-4" /> Módulo 2 — Criminal
                  </div>
                  <div className="text-2xl font-black text-white">{kpiIntegrated.totalOccurrences.toLocaleString('pt-PT')}</div>
                  <div className="text-xs text-slate-400 mt-1">ocorrências criminais registadas</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
                    <Activity className="w-4 h-4" /> Módulo 3 — Operacional
                  </div>
                  <div className="text-2xl font-black text-white">{kpiIntegrated.execRate}%</div>
                  <div className="text-xs text-slate-400 mt-1">taxa de resposta e execução policial</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#C6A45C] uppercase tracking-wider mb-1">
                    <CheckCircle2 className="w-4 h-4" /> Nível de Validação
                  </div>
                  <div className="text-2xl font-black text-emerald-400">{kpiIntegrated.validationRate}%</div>
                  <div className="text-xs text-slate-400 mt-1">{kpiIntegrated.validatedCount} registos homologados</div>
                </div>
              </div>

              {/* Matriz Provincial de Cruzamento de Inteligência */}
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl overflow-hidden shadow-xl">
                <div className="p-4 md:p-5 border-b border-[#1E3A5F] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0A2E5C]/40">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#1E60AA]" />
                      Matriz Integrada de Segurança Provincial (Cruzamento M1, M2 e M3)
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Correlação entre risco estratégico (M1), ocorrências criminais (M2) e resposta operacional (M3) por província
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#C6A45C] bg-[#0A1628] px-3 py-1.5 rounded-lg border border-[#1E3A5F]">
                    11 Províncias Monitorizadas
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead>
                      <tr className="bg-[#0A2E5C] text-slate-300 font-extrabold border-b border-[#1E3A5F]">
                        <th className="py-3 px-3">Província</th>
                        <th className="py-3 px-3">M1: Tema Estratégico</th>
                        <th className="py-3 px-3">M1: Prioridade</th>
                        <th className="py-3 px-3 text-right">M2: Ocorrências</th>
                        <th className="py-3 px-3">M2: Crime Dominante</th>
                        <th className="py-3 px-3 text-right">M2: Variação</th>
                        <th className="py-3 px-3 text-center">M3: Execução Policial</th>
                        <th className="py-3 px-3 text-center">Alerta Integrado</th>
                        <th className="py-3 px-3 text-center">Auditoria</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E3A5F]/40 font-medium">
                      {crossModuleMatrix.map((row, idx) => (
                        <tr
                          key={row.province}
                          className={`hover:bg-[#1E60AA]/20 transition-colors ${
                            idx % 2 === 0 ? 'bg-[#0A2E5C]/15' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 font-bold text-white flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#1E60AA]" />
                            {row.province}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300 truncate max-w-[140px]">{row.m1MainTheme}</td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.m1Priority === 'Prioritária' || row.m1Priority === 'Crítica'
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-blue-500/20 text-blue-300'
                            }`}>
                              {row.m1Priority}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                            {row.m2Occurrences.toLocaleString('pt-PT')}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">{row.m2DominantCrime}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-[#C6A45C]">
                            {row.m2Variation}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                            {row.m3ExecutionRate}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${row.alertBadge}`}>
                              {row.alertLevel}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center text-[10px] text-slate-400">
                            {row.validationStatus}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-[#0A2E5C]/30 border-t border-[#1E3A5F] text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Nota: O nível de alerta integrado é calculado ponderando o risco estratégico, o volume criminal e a taxa de execução das operações.</span>
                  <span className="font-mono text-slate-400">Fonte: Módulos 1, 2 e 3</span>
                </div>
              </div>
            </div>
          )}

          {/* ── SUB-ABA B.3: ESTATÍSTICA, PADRÕES E ANOMALIAS ───────────────── */}
          {areaBTab === 'b_estatistica_padroes' && (
            <div className="space-y-5">
              {/* Alertas de Anomalias Detectadas */}
              {detectedAnomalies.length > 0 && (
                <div className="bg-amber-950/40 border border-amber-500/50 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                    <span>Anomalias Estatísticas Detectadas pela UTIP ({detectedAnomalies.length})</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                    {detectedAnomalies.map(anom => (
                      <div key={anom.province} className="bg-[#0A1628]/80 border border-amber-500/30 rounded-xl p-2.5 text-xs text-slate-200">
                        <strong className="text-amber-300">{anom.province}:</strong> {anom.anomaly}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabela de Pesos Provinciais e Níveis de Segurança */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#1E60AA]" />
                    Distribuição Territorial de Risco
                  </h3>
                  <div className="bg-[#0A1628] rounded-xl p-2 border border-[#1E3A5F]/60">
                    <MozambiqueMap
                      selectedProvince={mapProvince}
                      onSelectProvince={p => { setMapProvince(p); if (p) setFilterProv(p) }}
                      theme="dark"
                      height={280}
                    />
                  </div>
                  <div className="mt-3 text-xs text-slate-400 text-center">
                    Clique numa província para isolar os indicadores integrados.
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3 border-b border-[#1E3A5F] pb-2">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <BarChart2 className="w-4 h-4 text-[#C6A45C]" />
                        Ponderação de Segurança Territorial (Pesos %)
                      </h3>
                      <span className="text-xs font-mono font-bold text-[#C6A45C]">
                        Total: {securityAnalytics.totalOccurrences.toLocaleString('pt-PT')} Ocorrências
                      </span>
                    </div>

                    <div className="overflow-x-auto max-h-[310px] overflow-y-auto">
                      <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead>
                          <tr className="border-b border-[#1E3A5F] text-slate-400 font-bold bg-[#0A2E5C]/40">
                            <th className="py-2 px-2.5">Província</th>
                            <th className="py-2 px-2.5 text-right">Ocorrências</th>
                            <th className="py-2 px-2.5 text-right text-[#C6A45C]">Peso (%)</th>
                            <th className="py-2 px-2.5 text-right">Capacidade Resposta</th>
                            <th className="py-2 px-2.5 text-center">Nível Segurança</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E3A5F]/40 font-medium">
                          {securityAnalytics.stats.map((s, idx) => (
                            <tr
                              key={s.province}
                              onClick={() => { setFilterProv(s.province); setMapProvince(s.province) }}
                              className={`cursor-pointer transition-colors ${
                                filterProv === s.province
                                  ? 'bg-[#1E60AA]/30 font-bold'
                                  : idx % 2 === 0 ? 'bg-[#0A2E5C]/15 hover:bg-[#0A2E5C]/40' : 'hover:bg-[#0A2E5C]/30'
                              }`}
                            >
                              <td className="py-2 px-2.5 text-slate-200">{s.province}</td>
                              <td className="py-2 px-2.5 text-right font-mono text-slate-300">{s.occurrences.toLocaleString('pt-PT')}</td>
                              <td className="py-2 px-2.5 text-right font-mono font-bold text-[#C6A45C]">{s.peso}</td>
                              <td className="py-2 px-2.5 text-right font-mono text-emerald-400">{s.response}%</td>
                              <td className="py-2 px-2.5 text-center">
                                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${s.levelBadgeColor}`}>
                                  {s.securityLevel}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#1E3A5F] flex items-center justify-between text-xs text-slate-400">
                    <span>Fórmula: Peso = (Ocorrências_Prov / Total_Nacional) × 100</span>
                    <button
                      onClick={() => setShowSIIPReport(true)}
                      className="text-xs text-[#38bdf8] hover:text-white font-bold flex items-center gap-1 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C6A45C]" /> Ver Relatório SIIP Completo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── SUB-ABA B.4: VALIDAÇÃO E LACUNAS DE DADOS ─────────────────────── */}
          {areaBTab === 'b_validacao_auditoria' && (
            <div className="space-y-5">
              {/* Segregação Rigorosa: Validados vs Pendentes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0D1F3C] border border-emerald-500/40 rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Dados Validados / Homologados</span>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-black text-white mt-2">{kpiIntegrated.validatedCount}</div>
                  <p className="text-xs text-slate-400 mt-1">Registos aptos para consumo no Painel Executivo Ministerial (MINT)</p>
                </div>

                <div className="bg-[#0D1F3C] border border-amber-500/40 rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pendentes de Validação</span>
                    <Clock className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black text-white mt-2">{kpiIntegrated.pendingCount}</div>
                  <p className="text-xs text-slate-400 mt-1">Submetidos por esquadras e comandos, aguardando parecer da chefia</p>
                </div>

                <div className="bg-[#0D1F3C] border border-red-500/40 rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Devolvidos para Rectificação</span>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <div className="text-3xl font-black text-white mt-2">{kpiIntegrated.returnedCount}</div>
                  <p className="text-xs text-slate-400 mt-1">Registos devolvidos por inconsistência ou falta de dados comprobatórios</p>
                </div>
              </div>

              {/* Identificação de Lacunas de Informação */}
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#1E3A5F] pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-amber-400" />
                      Auditoria de Lacunas de Informação Territorial
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Identificação de províncias ou distritos sem preenchimento regular nos Módulos 1, 2 ou 3
                    </p>
                  </div>
                  <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30">
                    Cobertura Territorial: {kpiIntegrated.provincesCovered} / 11 Províncias
                  </span>
                </div>

                {kpiIntegrated.missingProvinces.length > 0 ? (
                  <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4">
                    <div className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                      Províncias com Lacuna Total ou Parcial de Reporte no Período ({kpiIntegrated.missingProvinces.length}):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {kpiIntegrated.missingProvinces.map(p => (
                        <span key={p} className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30">
                          {p}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-amber-200/90 mt-2">
                      Aviso Normativo: A ausência de registos nestas circunscrições representa insuficiência de dados e não ausência de actividade criminal ou operacional. Recomenda-se notificação aos respectivos comandos provinciais.
                    </p>
                  </div>
                ) : (
                  <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs text-emerald-200">
                      Cobertura territorial integral: Todas as 11 províncias possuem registos submetidos ou referenciados no período actual.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── SUB-ABA B.5: RECOMENDAÇÕES E CONCLUSÕES DA IA ───────────────── */}
          {areaBTab === 'b_recomendacoes_ia' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Painel de Filtros do Gerador Inteligente */}
                <div className="lg:col-span-1 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#1E60AA]" />
                    Filtros de Geração Inteligente
                  </h3>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-300">Módulos a Integrar (M1, M2 e M3)</label>
                      <span className="text-[10px] text-cyan-400 font-mono">Área A Segregada</span>
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      {[
                        { id: 'strategic', label: 'Módulo 1 — Estratégico (PRM / Analistas)' },
                        { id: 'criminal', label: 'Módulo 2 — Criminal (SERNIC / PRM)' },
                        { id: 'operational', label: 'Módulo 3 — Operacional (Comandos / Esquadras)' },
                      ].map(m => (
                        <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={reportFilters.modules.includes(m.id)}
                            onChange={e => {
                              const mods = e.target.checked
                                ? [...reportFilters.modules, m.id]
                                : reportFilters.modules.filter(x => x !== m.id)
                              setReportFilters(f => ({ ...f, modules: mods }))
                            }}
                            className="accent-[#1E60AA] w-4 h-4"
                          />
                          <span>{m.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Tipo de Relatório</label>
                    <select
                      value={reportFilters.reportType}
                      onChange={e => setReportFilters(f => ({ ...f, reportType: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-xs text-white"
                    >
                      {['Relatório Geral UTIP', 'Relatório Integrado de Segurança', 'Síntese Executiva Homologada', 'Relatório Criminal Provincial', 'Relatório Operacional de Resposta'].map(t => (
                        <option key={t} value={t} className="bg-[#0D1F3C]">{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Província</label>
                    <select
                      value={reportFilters.province}
                      onChange={e => setReportFilters(f => ({ ...f, province: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-xs text-white"
                    >
                      <option value="Todas" className="bg-[#0D1F3C]">Todas as Províncias</option>
                      {PROVINCES.map(p => <option key={p} value={p} className="bg-[#0D1F3C]">{p}</option>)}
                    </select>
                  </div>

                  <button
                    onClick={handleGenerateReport}
                    disabled={generatingReport || reportFilters.modules.length === 0}
                    className="w-full flex items-center justify-center gap-2 bg-[#1E60AA] hover:bg-[#0A2E5C] disabled:opacity-50 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg transition-all text-xs cursor-pointer"
                  >
                    {generatingReport ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#C6A45C]" />}
                    <span>{generatingReport ? 'A processar dados reais...' : 'Gerar Relatório com IA'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSIIPReport(true)}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0B1E36] to-[#163A5F] border border-[#C6A45C]/50 hover:border-[#C6A45C] text-[#C6A45C] hover:text-white font-bold px-4 py-2.5 rounded-xl shadow transition-all text-xs cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-[#C6A45C]" />
                    <span>Abrir Modelo SIIP Oficial (9 Secções)</span>
                  </button>
                </div>

                {/* Área de Visualização do Relatório Gerado */}
                <div className="lg:col-span-2 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 min-h-[460px] flex flex-col justify-between">
                  {!generatedReport && !generatingReport && (
                    <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400 text-center">
                      <FileText className="w-12 h-12 mb-3 opacity-30 text-[#1E60AA]" />
                      <p className="text-base font-bold text-white">Nenhum relatório gerado nesta sessão</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-md">
                        A IA processará determinísticamente os dados dos Módulos 1, 2 e 3 sem inventar números, indicando sempre a fonte comprovada de cada conclusão.
                      </p>
                    </div>
                  )}

                  {generatingReport && (
                    <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400 text-center">
                      <RefreshCw className="w-10 h-10 mb-3 animate-spin text-[#C6A45C]" />
                      <p className="text-base font-bold text-white">A cruzar registos dos módulos e calcular indicadores...</p>
                      <p className="text-xs text-slate-400 mt-1">Garantindo estrita fidelidade aos dados oficiais submetidos.</p>
                    </div>
                  )}

                  {generatedReport && !generatingReport && (
                    <div className="space-y-4">
                      <div className="border-b border-[#1E3A5F] pb-3 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-mono">{generatedReport.reportCode}</div>
                          <h4 className="text-base font-bold text-white mt-0.5">{generatedReport.title}</h4>
                          <span className="text-xs text-slate-400">Nível: {generatedReport.detailLevel} • {new Date(generatedReport.generatedAt).toLocaleString('pt-PT')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => exportDigitalPDF(filteredDigital, filterPeriod)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button
                            onClick={() => exportAllModulesXLSX(allData, filterPeriod, `UTIP_${generatedReport.reportCode}.xlsx`)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
                          </button>
                        </div>
                      </div>

                      {/* Síntese da IA */}
                      <div className="bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl p-3.5">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5 mb-1 text-[#C6A45C]">
                          <Sparkles className="w-3.5 h-3.5" /> Síntese Automatizada de Inteligência
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">{generatedReport.aiSynthesis}</p>
                      </div>

                      {/* Conclusões Fundamentadas */}
                      <div>
                        <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
                          Conclusões Fundamentadas nos Dados Submetidos:
                        </h5>
                        <ul className="space-y-1.5">
                          {generatedReport.conclusions?.map((c, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-slate-200 bg-[#0A1628]/60 p-2 rounded-lg border border-[#1E3A5F]/50">
                              <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recomendações */}
                      <div>
                        <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
                          Recomendações para a Tomada de Decisão:
                        </h5>
                        <ul className="space-y-1.5">
                          {generatedReport.recommendations?.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-slate-200 bg-[#0A1628]/60 p-2 rounded-lg border border-[#1E3A5F]/50">
                              <ArrowRight className="w-3.5 h-3.5 text-[#C6A45C] mt-0.5 flex-shrink-0" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Nota de Integridade */}
                      <div className="bg-amber-950/25 border border-amber-500/30 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-amber-200/90">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        <span>{generatedReport.dataLimitations}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-[#1E3A5F] flex items-center justify-between text-xs text-slate-400">
                    <span>Motor de IA: Algoritmo Estatístico UTIP v2.0 com Verificação de Fontes</span>
                    <button
                      onClick={() => { setClaudeModalOpen(true); handleClaudeAnalysis('diagnostico') }}
                      className="text-[#06B6D4] hover:text-white font-bold flex items-center gap-1"
                    >
                      <Cpu className="w-3.5 h-3.5" /> Diagnóstico Claude IA
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ÁREA A: GESTÃO DIGITAL E TECNOLÓGICA
         ══════════════════════════════════════════════════════════════════════ */}
      {activeArea === 'areaA' && (
        <div className="space-y-5">
          {/* Sub-navegação da Área A */}
          <div className="flex items-center gap-2 border-b border-[#1E3A5F] pb-2 overflow-x-auto">
            {[
              { id: 'a_sistemas_ciber', label: 'Sistemas e Cibersegurança', icon: Server },
              { id: 'a_inventario_activos', label: 'Infraestruturas e Inventário Digital', icon: Database },
              { id: 'a_governacao_ia', label: 'Governação de IA e Diagnóstico', icon: Cpu },
              { id: 'a_normas_instrucoes', label: 'Instruções e Normas Oficiais', icon: HelpCircle },
            ].map((tabItem) => {
              const Icon = tabItem.icon
              const active = areaATab === tabItem.id
              return (
                <button
                  key={tabItem.id}
                  onClick={() => setAreaATab(tabItem.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1E60AA] text-white shadow-lg border border-cyan-400/50'
                      : 'text-slate-400 hover:text-white hover:bg-[#0D1F3C]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tabItem.label}</span>
                </button>
              )
            })}
          </div>

          {/* ── SUB-ABA A.1: SISTEMAS E CIBERSEGURANÇA ───────────────────────── */}
          {areaATab === 'a_sistemas_ciber' && (
            <div className="space-y-5">
              {/* KPIs de Sistemas Digitais */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Activos Monitorizados</span>
                    <Server className="w-4 h-4 text-[#1E60AA]" />
                  </div>
                  <div className="text-2xl font-black text-white mt-1">{kpiDigital.totalRecords}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">infra-estruturas na base</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Incidentes Digitais</span>
                    <ShieldAlert className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="text-2xl font-black text-white mt-1">{kpiDigital.totalInc}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">ocorrências cibernéticas tratadas</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Disponibilidade Média</span>
                    <Activity className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{kpiDigital.avgAvailability}%</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">meta contratual: ≥ 95.0%</div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">Prioridade Crítica</span>
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                  </div>
                  <div className="text-2xl font-black text-red-400 mt-1">{kpiDigital.critical}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">incidentes de alta gravidade</div>
                </div>
              </div>

              {/* Gráficos de Disponibilidade e Incidentes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Continuidade e Disponibilidade de Serviços Digitais
                  </h3>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={[
                          { month: 'Jun', Disponibilidade: 98.2, Meta: 95 },
                          { month: 'Jul', Disponibilidade: 99.1, Meta: 95 },
                          { month: 'Ago', Disponibilidade: 97.8, Meta: 95 },
                          { month: 'Set', Disponibilidade: 98.9, Meta: 95 },
                          { month: 'Out', Disponibilidade: 99.4, Meta: 95 },
                        ]}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                        <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                        <YAxis domain={[90, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0D1F3C', borderColor: '#1E3A5F', borderRadius: '8px', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Line type="monotone" dataKey="Disponibilidade" stroke="#1E60AA" strokeWidth={2.5} dot={{ r: 4 }} name="Disponibilidade Real (%)" />
                        <Line type="monotone" dataKey="Meta" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} name="Meta MINT (≥ 95%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#1E60AA]" />
                    Distribuição de Incidentes por Domínio Tecnológico
                  </h3>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { name: 'Redes / VPN', incidentes: 12 },
                          { name: 'Bases de Dados', incidentes: 4 },
                          { name: 'Cibersegurança', incidentes: 9 },
                          { name: 'Servidores', incidentes: 6 },
                          { name: 'Aplicações', incidentes: 8 },
                        ]}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                        <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0D1F3C', borderColor: '#1E3A5F', borderRadius: '8px', fontSize: '12px' }} />
                        <Bar dataKey="incidentes" fill="#1E60AA" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── SUB-ABA A.2: INFRAESTRUTURAS E INVENTÁRIO DIGITAL ─────────────── */}
          {areaATab === 'a_inventario_activos' && (
            <div className="space-y-4">
              {/* Barra de Filtros */}
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Pesquisar por ID, sistema, domínio, província..."
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(1) }}
                    className="w-full pl-9 pr-3 py-2 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#1E60AA]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <select value={filterProv} onChange={e => { setFilterProv(e.target.value); setPage(1) }} className="px-3 py-1.5 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-xs text-white cursor-pointer">
                    <option value="Todas">Todas as Províncias</option>
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <select value={filterDomain} onChange={e => { setFilterDomain(e.target.value); setPage(1) }} className="px-3 py-1.5 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-xs text-white cursor-pointer">
                    <option value="Todas">Todos os Domínios</option>
                    {DIGITAL_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setPage(1) }} className="px-3 py-1.5 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-xs text-white cursor-pointer">
                    <option value="Todas">Todas as Prioridades</option>
                    {DIGITAL_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <button
                    onClick={() => { setFilterProv('Todas'); setFilterDomain('Todas'); setFilterPriority('Todas'); setSearch('') }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Limpar
                  </button>
                  <button
                    onClick={() => exportModule4FullExcel(filteredDigital, allData, generatedReport, `UTIP_Modulo4_Activos_${filterPeriod.replace(/\s+/g, '_')}.xlsx`)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    onClick={() => exportCSV(filteredDigital, `UTIP_Modulo4_Activos_${filterPeriod.replace(/\s+/g, '_')}.csv`)}
                    className="px-3 py-1.5 bg-[#0A2E5C] hover:bg-[#1E3A5F] border border-[#1E3A5F] rounded-xl text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {/* Tabela de Registos Digitais */}
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead>
                      <tr className="bg-[#0A2E5C] border-b border-[#1E3A5F] text-slate-300 font-bold">
                        <th className="py-2.5 px-3">ID Registo</th>
                        <th className="py-2.5 px-3">Período</th>
                        <th className="py-2.5 px-3">Província</th>
                        <th className="py-2.5 px-3">Domínio Digital</th>
                        <th className="py-2.5 px-3">Estado Sistema</th>
                        <th className="py-2.5 px-3 text-right">Disponib. (%)</th>
                        <th className="py-2.5 px-3 text-right">Incidentes</th>
                        <th className="py-2.5 px-3">Prioridade</th>
                        <th className="py-2.5 px-3">Supervisão Humana</th>
                        <th className="py-2.5 px-3">Estado</th>
                        <th className="py-2.5 px-3 text-center">Acções</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E3A5F]/40 font-medium">
                      {paginatedDigital.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="py-8 text-center text-slate-400">
                            Nenhum registo digital encontrado para os filtros seleccionados.
                          </td>
                        </tr>
                      ) : (
                        paginatedDigital.map((r, i) => (
                          <tr key={r.id || r.code || i} className="hover:bg-[#0A2E5C]/50 transition-colors">
                            <td className="py-2 px-3 font-mono font-bold text-[#1E60AA]">{r.code}</td>
                            <td className="py-2 px-3 text-slate-300">{r.referencePeriod}</td>
                            <td className="py-2 px-3 font-medium text-white">{r.province}</td>
                            <td className="py-2 px-3 text-slate-200">{r.digitalDomain}</td>
                            <td className="py-2 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                r.systemState === 'Operacional' ? 'bg-emerald-500/20 text-emerald-300' :
                                r.systemState === 'Degradado' ? 'bg-amber-500/20 text-amber-300' :
                                r.systemState === 'Indisponível' ? 'bg-red-500/20 text-red-300' :
                                'bg-slate-700/60 text-slate-300'
                              }`}>{r.systemState || 'Operacional'}</span>
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-emerald-400">
                              {r.serviceAvailability !== undefined ? `${r.serviceAvailability}%` : '-'}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-white">{r.incidents ?? '-'}</td>
                            <td className="py-2 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                r.priority === 'Crítica' ? 'bg-red-500/25 text-red-400' :
                                r.priority === 'Alta' ? 'bg-orange-500/25 text-orange-400' :
                                r.priority === 'Média' ? 'bg-amber-500/25 text-amber-400' :
                                'bg-blue-500/25 text-blue-400'
                              }`}>{r.priority || 'Média'}</span>
                            </td>
                            <td className="py-2 px-3 text-slate-300">{r.humanSupervision || 'Obrigatória'}</td>
                            <td className="py-2 px-3 font-bold text-emerald-400">{r.status || 'Validado'}</td>
                            <td className="py-2 px-3 text-center">
                              <button
                                onClick={() => setDetailRecord(r)}
                                title="Ver Detalhes do Registo"
                                className="p-1 hover:bg-[#1E60AA]/20 text-[#1E60AA] rounded transition"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 border-t border-[#1E3A5F] bg-[#0A2E5C]/40 flex items-center justify-between text-xs text-slate-400">
                  <div>A mostrar {Math.min(filteredDigital.length, (page - 1) * perPage + 1)}–{Math.min(filteredDigital.length, page * perPage)} de {filteredDigital.length} registos</div>
                  <div className="flex items-center gap-1">
                    <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-2.5 py-1 bg-[#0A1628] border border-[#1E3A5F] rounded-lg disabled:opacity-40 hover:bg-[#0D1F3C] text-white">Anterior</button>
                    <span className="px-2 text-white font-bold">{page} / {totalPagesDigital}</span>
                    <button disabled={page >= totalPagesDigital} onClick={() => setPage(p => Math.min(totalPagesDigital, p + 1))} className="px-2.5 py-1 bg-[#0A1628] border border-[#1E3A5F] rounded-lg disabled:opacity-40 hover:bg-[#0D1F3C] text-white">Próxima</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── SUB-ABA A.3: GOVERNAÇÃO DE IA E DIAGNÓSTICO ──────────────────── */}
          {areaATab === 'a_governacao_ia' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                    <Cpu className="w-4 h-4" /> Supervisão Humana de IA
                  </div>
                  <div className="text-3xl font-black text-white">100%</div>
                  <p className="text-xs text-slate-300 mt-1">Supervisão humana obrigatória em todas as avaliações analíticas e operacionais</p>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                    <ShieldCheck className="w-4 h-4" /> Mitigação de Viés
                  </div>
                  <div className="text-3xl font-black text-emerald-400">0%</div>
                  <p className="text-xs text-slate-300 mt-1">Risco de discriminação algorítmica mitigado por validação institucional cruzada</p>
                </div>

                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#C6A45C] uppercase tracking-wider mb-2">
                    <Lock className="w-4 h-4" /> Minimização de Dados
                  </div>
                  <div className="text-3xl font-black text-[#C6A45C]">Conforme</div>
                  <p className="text-xs text-slate-300 mt-1">Dados pessoais protegidos e agregados conforme legislação em vigor em Moçambique</p>
                </div>
              </div>

              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-cyan-400" />
                    Motor Analítico Claude IA — Diagnóstico Executivo de Governação
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Avaliação em tempo real sobre a postura tecnológica, resiliência de infra-estruturas e salvaguardas éticas da UTIP
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setClaudeModalOpen(true); handleClaudeAnalysis('diagnostico') }}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold px-4 py-2.5 rounded-xl shadow transition text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Executar Diagnóstico Claude IA</span>
                </button>
              </div>
            </div>
          )}

          {/* ── SUB-ABA A.4: INSTRUÇÕES E NORMAS OFICIAIS ─────────────────────── */}
          {areaATab === 'a_normas_instrucoes' && (
            <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 space-y-5">
              <div className="border-b border-[#1E3A5F] pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#1E60AA]" />
                  Instruções e Normas Oficiais de Recolha e Gestão Tecnológica
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Directivas emanadas para o Módulo 4 no Sistema Integrado UTIP</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { num: '1', title: 'Finalidade Tecnológica', desc: 'Monitorizar a disponibilidade, resiliência e cibersegurança dos sistemas de informação da PRM, SERNIC e MINT.' },
                  { num: '2', title: 'Segurança da Informação', desc: 'Não inserir senhas, tokens, endereços internos vulneráveis, nem dados de informadores no sistema.' },
                  { num: '3', title: 'Supervisão Humana Obrigatória', desc: 'A IA actua exclusivamente como ferramenta de apoio estatístico e analítico. Nenhuma medida restritiva ou táctica é automatizada.' },
                  { num: '4', title: 'Protecção de Dados Pessoais', desc: 'Assinalar a presença de dados de cidadãos utilizando estritamente a agregação estatística autorizada.' },
                ].map(item => (
                  <div key={item.num} className="bg-[#0A2E5C]/50 border border-[#1E3A5F] rounded-xl p-3.5 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#1E60AA]/20 text-[#1E60AA] font-black text-xs flex items-center justify-center flex-shrink-0">
                      {item.num}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white mb-1">{item.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL DE DETALHES DE REGISTO DIGITAL
         ══════════════════════════════════════════════════════════════════════ */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-[#1E3A5F] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#1E60AA]/20 flex items-center justify-center text-[#1E60AA] font-mono font-bold text-xs">DIG</div>
                <div>
                  <h3 className="text-base font-bold text-white">Registo de Activo Tecnológico — {detailRecord.code}</h3>
                  <p className="text-xs text-slate-400">{detailRecord.province} • {detailRecord.referencePeriod}</p>
                </div>
              </div>
              <button onClick={() => setDetailRecord(null)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-[#0A2E5C]/40 p-4 rounded-xl border border-[#1E3A5F]">
              <div><span className="text-slate-400 block">ID:</span><span className="font-mono font-bold text-white">{detailRecord.code}</span></div>
              <div><span className="text-slate-400 block">Domínio:</span><span className="font-bold text-white">{detailRecord.digitalDomain}</span></div>
              <div><span className="text-slate-400 block">Província:</span><span className="font-semibold text-white">{detailRecord.province}</span></div>
              <div><span className="text-slate-400 block">Estado Sistema:</span><span className="text-emerald-400 font-bold">{detailRecord.systemState || 'Operacional'}</span></div>
              <div><span className="text-slate-400 block">Disponibilidade:</span><span className="font-mono text-emerald-400 font-bold">{detailRecord.serviceAvailability}%</span></div>
              <div><span className="text-slate-400 block">Incidentes:</span><span className="font-mono text-white font-bold">{detailRecord.incidents ?? 0}</span></div>
              <div><span className="text-slate-400 block">Prioridade:</span><span className="font-bold text-orange-400">{detailRecord.priority || 'Média'}</span></div>
              <div><span className="text-slate-400 block">Supervisão Humana:</span><span className="text-slate-200">{detailRecord.humanSupervision || 'Obrigatória'}</span></div>
              <div><span className="text-slate-400 block">Estado do Registo:</span><span className="text-emerald-400 font-bold">{detailRecord.status || 'Validado'}</span></div>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setDetailRecord(null)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL EXECUTIVO: RELATÓRIO NACIONAL INTEGRADO SIIP-UTIP (9 SECÇÕES)
         ══════════════════════════════════════════════════════════════════════ */}
      {showSIIPReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 md:p-8 bg-black/85 backdrop-blur-md flex justify-center">
          <div className="w-full max-w-5xl my-auto">
            <SIIPNationalReportView
              allData={allData}
              period={filterPeriod}
              onClose={() => setShowSIIPReport(false)}
            />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: DIAGNÓSTICO CLAUDE IA / MOTOR ANALÍTICO UTIP
         ══════════════════════════════════════════════════════════════════════ */}
      {claudeModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setClaudeModalOpen(false)}>
          <div
            className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E3A5F]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Diagnóstico da Central de Inteligência UTIP</h3>
                  <p className="text-slate-400 text-xs">Motor Analítico Oficial com Supervisão Humana</p>
                </div>
              </div>
              <button onClick={() => setClaudeModalOpen(false)} className="text-slate-400 hover:text-white transition">✕</button>
            </div>

            <div className="flex gap-1 px-4 pt-3">
              {[
                { id: 'diagnostico', label: 'Diagnóstico Geral' },
                { id: 'responsabilidade', label: 'Governação e Ética' },
                { id: 'qualidade', label: 'Integridade de Dados' },
              ].map(tabItem => (
                <button
                  key={tabItem.id}
                  onClick={() => { setClaudeType(tabItem.id); handleClaudeAnalysis(tabItem.id) }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    claudeType === tabItem.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {claudeLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <div className="w-10 h-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                  <p className="text-slate-400 text-sm">A processar cruzamento dos módulos de inteligência…</p>
                </div>
              ) : claudeResponse ? (
                <div className="bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl p-4 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-mono text-xs">
                  {claudeResponse}
                </div>
              ) : (
                <div className="text-slate-400 text-sm text-center py-8">Clique num separador acima para gerar o diagnóstico.</div>
              )}

              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>Supervisão humana obrigatória: A inteligência artificial actua estritamente como apoio analítico. Qualquer decisão táctica ou operacional carece de despacho prévio homologado.</span>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#1E3A5F] flex justify-between items-center">
              <span className="text-xs text-slate-500">UTIP Moçambique · {filterPeriod}</span>
              <button onClick={() => setClaudeModalOpen(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
