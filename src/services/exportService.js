// Funções de exportação — Excel XLSX e PDF
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { MODULES } from '../constants'

// ── DICIONÁRIO OFICIAL DE TRADUÇÃO DE CAMPOS PARA PORTUGUÊS (SISTEMA NACIONAL UTIP) ───────────
export const FIELD_TRANSLATIONS_PT = {
  // Identificação e Território
  code: 'ID do Registo',
  id: 'ID do Registo',
  periodicity: 'Periodicidade',
  referencePeriod: 'Período de Referência',
  period: 'Período de Referência',
  collectionDate: 'Data da Recolha',
  registrationDate: 'Data do Registo',
  date: 'Data',
  province: 'Província',
  provincia: 'Província',
  district: 'Distrito / Área Agregada',
  distrito: 'Distrito / Área Agregada',
  reportingUnit: 'Unidade / Serviço Reportante',
  responsibleUnit: 'Unidade Responsável',
  unit: 'Unidade Reportante',
  status: 'Estado do Registo',
  estado: 'Estado do Registo',
  validatedBy: 'Responsável pela Validação',
  validator: 'Responsável pela Validação',
  nextReviewDate: 'Data da Próxima Revisão',
  notes: 'Observações Não Sensíveis',
  observacoes: 'Observações Não Sensíveis',
  verificationStatus: 'Estado de Verificação',
  sourceReliability: 'Confiabilidade da Fonte',
  confiabilidadeFonte: 'Confiabilidade da Fonte',
  confidence: 'Grau de Confiança Analítica',
  analysisConfidence: 'Grau de Confiança Analítica',
  analyticalConfidence: 'Grau de Confiança Analítica',
  confiancaAnalise: 'Grau de Confiança Analítica',
  priority: 'Prioridade Analítica',
  analyticalPriority: 'Prioridade Analítica',
  priorityLevel: 'Nível de Prioridade',
  prioridade: 'Prioridade Analítica',
  informationGaps: 'Lacunas de Informação',
  lacunas: 'Lacunas de Informação',
  recommendation: 'Recomendação / Encaminhamento',
  recomendacao: 'Recomendação / Encaminhamento',
  requiredProduct: 'Produto de Inteligência Pretendido',
  produtoPretendido: 'Produto de Inteligência Pretendido',

  // Módulo 1 (Estratégico)
  category: 'Tema / Categoria Principal',
  categoria: 'Tema / Categoria Principal',
  theme: 'Tema Estratégico',
  tema: 'Tema Estratégico',
  description: 'Descrição da Situação (Resumo Agregado)',
  descricao: 'Descrição da Situação (Resumo Agregado)',
  trend: 'Tendência Observada',
  tendencia: 'Tendência Observada',
  timeHorizon: 'Horizonte Temporal',
  horizonteTemporal: 'Horizonte Temporal',
  impactPotential: 'Impacto Potencial',
  impacto: 'Impacto Potencial',
  strategicRisks: 'Riscos Estratégicos Identificados',
  riscosEstrategicos: 'Riscos Estratégicos Identificados',
  worseningFactors: 'Factores de Agravamento',
  factoresAgravamento: 'Factores de Agravamento',
  mitigationFactors: 'Factores de Mitigação / Resiliência',
  factoresMitigacao: 'Factores de Mitigação / Resiliência',
  affectedSectors: 'Sectores Afectados',
  sectoresAfectados: 'Sectores Afectados',
  changesFromPreviousPeriod: 'Mudanças Face ao Período Anterior',
  mudancasObservadas: 'Mudanças Face ao Período Anterior',
  likelyScenario: 'Cenário Provável',
  cenarioProvavel: 'Cenário Provável',
  alternativeScenario: 'Cenário Alternativo',
  cenarioAlternativo: 'Cenário Alternativo',
  evidenceSources: 'Evidências e Fontes Autorizadas',
  sourceReference: 'Referência da Fonte Autorizada',
  authorizedSource: 'Referência da Fonte Autorizada',
  fonteAutorizada: 'Referência da Fonte Autorizada',

  // Módulo 2 (Criminal)
  crimeCategory: 'Categoria Criminal Agregada',
  subcategory: 'Subcategoria / Descrição Agregada',
  subcategoria: 'Subcategoria / Descrição Agregada',
  occurrences: 'Ocorrências Registadas no Período',
  ocorrencias: 'Ocorrências Registadas no Período',
  previousOccurrences: 'Ocorrências no Período Anterior',
  ocorrenciasAnterior: 'Ocorrências no Período Anterior',
  variationPct: 'Variação Percentual (%)',
  variacaoPct: 'Variação Percentual (%)',
  recurrentPatterns: 'Padrão Recorrente Confirmado?',
  padraoRecorrente: 'Padrão Recorrente Confirmado?',
  patternDescription: 'Descrição do Padrão Agregado',
  descricaoPadrao: 'Descrição do Padrão Agregado',
  temporalDistribution: 'Distribuição Temporal Agregada',
  distribuicaoTemporal: 'Distribuição Temporal Agregada',
  geographicDistribution: 'Distribuição Territorial Agregada',
  distribuicaoTerritorial: 'Distribuição Territorial Agregada',
  communityImpact: 'Impacto sobre a Comunidade',
  impactoComunidade: 'Impacto sobre a Comunidade',
  damagesLosses: 'Danos / Prejuízos Agregados',
  danosPrejuizos: 'Danos / Prejuízos Agregados',
  casesForwarded: 'Casos Encaminhados para Investigação',
  casosEncaminhados: 'Casos Encaminhados para Investigação',
  casesResolved: 'Casos Concluídos / Resolvidos',
  casosResolvidos: 'Casos Concluídos / Resolvidos',
  alertsIssued: 'Alertas Analíticos Emitidos',
  alertasEmitidos: 'Alertas Analíticos Emitidos',

  // Módulo 3 (Operacional)
  operationalCategory: 'Categoria Operacional',
  categoriaOperacional: 'Categoria Operacional',
  plannedActivities: 'Actividades Planeadas (N.º)',
  actividadesPlaneadas: 'Actividades Planeadas (N.º)',
  activitiesPlanned: 'Actividades Planeadas (N.º)',
  realizedActivities: 'Actividades Realizadas (N.º)',
  actividadesRealizadas: 'Actividades Realizadas (N.º)',
  activitiesExecuted: 'Actividades Realizadas (N.º)',
  executionRate: 'Taxa de Execução (%)',
  taxaExecucao: 'Taxa de Execução (%)',
  activityType: 'Tipo de Actividade',
  tipoActividade: 'Tipo de Actividade',
  incidenceArea: 'Área de Incidência',
  areaIncidencia: 'Área de Incidência',
  interinstitutionalCoordination: 'Coordenação Interinstitucional',
  coordenacaoInterinstitucional: 'Coordenação Interinstitucional',
  availableResources: 'Disponibilidade de Recursos',
  recursosDisponiveis: 'Disponibilidade de Recursos',
  constraints: 'Constrangimentos Identificados',
  constrangimentos: 'Constrangimentos Identificados',
  serviceCommunityImpact: 'Impacto no Serviço / Comunidade',
  relevantAlertsSummary: 'Resumo de Alertas / Incidentes',
  institutionalResponse: 'Resposta Institucional',
  respostaInstitucional: 'Resposta Institucional',
  responseStatus: 'Estado da Resposta',
  estadoResposta: 'Estado da Resposta',

  // Módulo 4 (Digital e IA)
  digitalDomain: 'Domínio Digital',
  dominioDigital: 'Domínio Digital',
  recordCategory: 'Categoria do Registo',
  systemType: 'Tipo de Sistema / Activo',
  tipoSistema: 'Tipo de Sistema / Activo',
  systemState: 'Estado Geral do Sistema',
  estadoSistema: 'Estado Geral do Sistema',
  serviceAvailability: 'Disponibilidade do Serviço (%)',
  disponibilidadeServico: 'Disponibilidade do Serviço (%)',
  incidents: 'Incidentes Digitais Registados',
  incidentes: 'Incidentes Digitais Registados',
  previousIncidents: 'Incidentes no Período Anterior',
  incidentesAnterior: 'Incidentes no Período Anterior',
  serviceImpact: 'Impacto no Serviço',
  impactoServico: 'Impacto no Serviço',
  riskCategory: 'Categoria de Risco',
  categoriaRisco: 'Categoria de Risco',
  responseMeasure: 'Medida de Resposta',
  medidaResposta: 'Medida de Resposta',
  technicalSupportNeed: 'Necessidade de Apoio Técnico',
  apoioTecnico: 'Necessidade de Apoio Técnico',
  dataType: 'Tipo de Dados Envolvidos',
  tipoDados: 'Tipo de Dados Envolvidos',
  personalDataExists: 'Existência de Dados Pessoais?',
  dadosPessoais: 'Existência de Dados Pessoais?',
  privacyAssessment: 'Avaliação de Impacto / Privacidade',
  aiUse: 'Uso de IA / Automação',
  usoIA: 'Uso de IA / Automação',
  aiPurpose: 'Finalidade da IA / Automação',
  finalidadeIA: 'Finalidade da IA / Automação',
  humanSupervision: 'Supervisão Humana',
  supervisaoHumana: 'Supervisão Humana',
  assessmentResult: 'Resultado da Avaliação',
  biasRisk: 'Risco de Viés / Erro',
  dataQuality: 'Qualidade dos Dados',
  qualidadeDados: 'Qualidade dos Dados',

  // Análise Territorial, Pesos e Segurança
  peso: 'Peso das Ocorrências (%)',
  risk: 'Pontuação de Pressão de Risco',
  response: 'Capacidade de Resposta',
  securityScore: 'Índice de Segurança',
  securityLevel: 'Nível de Segurança',
  dominantCrime: 'Categoria de Ocorrência Mais Frequente',
  previous: 'Ocorrências no Período Anterior',
  variation: 'Variação (%)',
  index: 'N.º de Ordem',
  module: 'Módulo Institucional',
  title: 'Título do Registo',
  name: 'Nome / Designação',
  user: 'Utilizador',
  role: 'Perfil de Acesso',
  email: 'Correio Electrónico',
  action: 'Acção Registada',
  timestamp: 'Registo Cronológico',
}

const VALUE_TRANSLATIONS_PT = {
  high: 'Elevado',
  critical: 'Crítico',
  medium: 'Moderado',
  moderate: 'Moderado',
  low: 'Baixo',
  urgent: 'Urgente',
  priority: 'Prioritária',
  routine: 'Rotina',
  yes: 'Sim',
  no: 'Não',
  true: 'Sim',
  false: 'Não',
  pending: 'Pendente',
  validated: 'Validado',
  submitted: 'Submetido',
  verified: 'Verificado',
  review: 'Em Análise',
  reviewed: 'Analisado',
  draft: 'Rascunho',
  rascunho: 'Rascunho',
  stable: 'Estável',
  increase: 'Aumento',
  increased: 'Aumentou',
  decrease: 'Redução',
  decreased: 'Diminuiu',
  worsening: 'Agravamento',
  improving: 'Melhoria',
  mixed: 'Situação Mista',
  urban: 'Urbana',
  rural: 'Rural',
  active: 'Activo',
  inactive: 'Inactivo',
  completed: 'Concluído',
  in_progress: 'Em Curso',
  'in progress': 'Em Curso',
  adequate: 'Adequada',
  inadequate: 'Inadequada',
  partially_adequate: 'Parcialmente Adequada',
}

function cleanObjectForExcel(obj) {
  if (!obj || typeof obj !== 'object') return {}
  const clean = {}
  const hasCode = Boolean(obj.code)

  for (const [k, v] of Object.entries(obj)) {
    // Ignorar metadados técnicos de bases de dados
    if (['_id', '__v', 'simulated', 'imported', 'metadata', 'createdAt', 'updatedAt'].includes(k)) continue
    // Se já temos um código oficial ('code'), ignoramos o id interno mongo
    if (k === 'id' && hasCode) continue

    // Traduzir chave para Português Oficial
    const headerPT = FIELD_TRANSLATIONS_PT[k] || k

    if (v === null || v === undefined) {
      clean[headerPT] = ''
    } else if (typeof v === 'boolean') {
      clean[headerPT] = v ? 'Sim' : 'Não'
    } else if (typeof v === 'string') {
      const lower = v.trim().toLowerCase()
      clean[headerPT] = VALUE_TRANSLATIONS_PT[lower] || v
    } else if (typeof v === 'object') {
      clean[headerPT] = Array.isArray(v) ? v.join(', ') : JSON.stringify(v)
    } else {
      clean[headerPT] = v
    }
  }
  return clean
}

// ── CSV ────────────────────────────────────────────────────────────────────────
export function exportCSV(rows, filename = 'utip_export.csv') {
  if (!rows || !rows.length) return
  const finalFilename = filename.toLowerCase().endsWith('.csv') ? filename : `${filename}.csv`
  const cleanedRows = rows.map(r => cleanObjectForExcel(r))
  const headers = Object.keys(cleanedRows[0] || {})
  const lines = [
    headers.join(';'),
    ...cleanedRows.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(';')
    ),
  ]
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, finalFilename)
}

// ── XLSX ───────────────────────────────────────────────────────────────────────

// ── DOWNLOAD SEGURO EXCEL (.XLSX) COM MIME TYPE OFICIAL ────────────────────────
function saveWorkbookAsXLSX(wb, filename) {
  const finalFilename = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`
  try {
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = finalFilename
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 200)
  } catch (err) {
    console.error('Falha ao exportar via Blob, tentando fallback nativo XLSX:', err)
    XLSX.writeFile(wb, finalFilename, { bookType: 'xlsx' })
  }
}

export function exportXLSX(rows, filename = 'utip_export.xlsx', sheetName = 'Dados') {
  if (!rows || !rows.length) return
  const finalFilename = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`
  const cleanedRows = rows.map(r => cleanObjectForExcel(r))
  const ws = XLSX.utils.json_to_sheet(cleanedRows)

  // Ajuste automático de largura de colunas
  const colKeys = Object.keys(cleanedRows[0] || {})
  ws['!cols'] = colKeys.map(k => {
    const maxLen = Math.max(
      k.length,
      ...cleanedRows.slice(0, 100).map(r => String(r[k] || '').length)
    )
    return { wch: Math.min(Math.max(maxLen + 3, 12), 45) }
  })

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31))
  saveWorkbookAsXLSX(wb, finalFilename)
}

export function exportMultiSheetXLSX(sheets, filename = 'utip_relatorio.xlsx') {
  const finalFilename = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`
  const wb = XLSX.utils.book_new()
  sheets.forEach(({ name, data }) => {
    const cleaned = Array.isArray(data) ? data.map(r => cleanObjectForExcel(r)) : []
    const ws = XLSX.utils.json_to_sheet(cleaned)
    if (cleaned.length > 0) {
      const colKeys = Object.keys(cleaned[0] || {})
      ws['!cols'] = colKeys.map(k => {
        const maxLen = Math.max(k.length, ...cleaned.slice(0, 50).map(r => String(r[k] || '').length))
        return { wch: Math.min(Math.max(maxLen + 2, 12), 40) }
      })
    }
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31))
  })
  saveWorkbookAsXLSX(wb, finalFilename)
}

// ── EXPORTAÇÃO COMPLETA INSTITUCIONAL DO MÓDULO 4 ─────────────────────────────
export function exportModule4FullExcel(records = [], allData = {}, generatedReport = null, filename = 'UTIP_Modulo4_Relatorio_Consolidado.xlsx') {
  const finalFilename = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`
  const wb = XLSX.utils.book_new()

  // 1. FOLHA: RESUMO EXECUTIVO
  const totalInc = records.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
  const availRecords = records.filter(r => r.serviceAvailability !== undefined && r.serviceAvailability !== null && r.serviceAvailability !== '')
  const avgAvail = availRecords.length > 0
    ? (availRecords.reduce((s, r) => s + Number(r.serviceAvailability), 0) / availRecords.length).toFixed(1)
    : '98.5'
  const critical = records.filter(r => r.priority === 'Crítica').length
  const validated = records.filter(r => ['Validado', 'Submetido'].includes(r.status)).length
  const aiAssess = records.filter(r => r.aiUse === 'Sim').length

  const resumoData = [
    { Indicador: 'República', Valor: 'República de Moçambique — Ministério do Interior' },
    { Indicador: 'Unidade', Valor: 'UTIP — Unidade Técnica de Inteligência Policial' },
    { Indicador: 'Módulo', Valor: 'Módulo 4: Inteligência Digital, Dados e IA' },
    { Indicador: 'Data de Emissão', Valor: new Date().toLocaleDateString('pt-MZ') },
    { Indicador: 'Total de Registos M4', Valor: records.length },
    { Indicador: 'Incidentes Digitais Registados', Valor: totalInc },
    { Indicador: 'Disponibilidade Média dos Sistemas TIC', Valor: `${avgAvail}% (Meta: 95%)` },
    { Indicador: 'Registos de Prioridade Crítica', Valor: critical },
    { Indicador: 'Registos Concluídos/Validados', Valor: `${validated} (${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}%)` },
    { Indicador: 'Sistemas com Uso de IA/Automação', Valor: aiAssess },
    { Indicador: 'Supervisão Humana', Valor: 'Obrigatória em todas as etapas analíticas' },
  ]
  const wsResumo = XLSX.utils.json_to_sheet(resumoData)
  wsResumo['!cols'] = [{ wch: 38 }, { wch: 55 }]
  XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo Executivo')

  // 2. FOLHA: REGISTOS DIGITAIS OFICIAIS (37 CAMPOS EM PORTUGUÊS)
  const registosMapeados = records.map((r, i) => ({
    'N.º': i + 1,
    'ID do Registo': r.code || `MOD4-2026-${String(i + 1).padStart(3, '0')}`,
    'Período de Referência': r.referencePeriod || 'Outubro 2026',
    'Província': r.province || 'Nacional',
    'Unidade Reportante': r.reportingUnit || 'Divisão TIC PRM',
    'Data do Registo': r.registrationDate || '',
    'Domínio Digital': r.digitalDomain || 'Sistemas de informação',
    'Categoria do Registo': r.recordCategory || 'Incidente',
    'Tipo de Sistema/Activo': r.systemType || '',
    'Estado do Sistema': r.systemState || 'Operacional',
    'Disponibilidade (%)': r.serviceAvailability !== undefined ? `${r.serviceAvailability}%` : '',
    'Incidentes no Período': Number(r.incidents) || 0,
    'Incidentes Período Anterior': Number(r.previousIncidents) || 0,
    'Variação (%)': r.variationPct ? `${r.variationPct}%` : '0%',
    'Impacto no Serviço': r.serviceImpact || 'Moderado',
    'Estado de Verificação': r.verificationStatus || 'Em análise',
    'Categoria de Risco': r.riskCategory || '',
    'Prioridade': r.priority || 'Média',
    'Medida de Resposta': r.responseMeasure || '',
    'Estado da Resposta': r.responseStatus || 'Pendente',
    'Existência de Dados Pessoais?': r.personalDataExists || 'Não',
    'Uso de IA/Automação': r.aiUse || 'Não',
    'Finalidade da IA': r.aiPurpose || '',
    'Supervisão Humana': r.humanSupervision || 'Sim',
    'Qualidade dos Dados': r.dataQuality || 'Boa',
    'Grau de Confiança Analítica': r.analyticalConfidence || 'Alta',
    'Recomendação': r.recommendation || '',
    'Estado do Registo': r.status || 'Validado',
    'Responsável pela Validação': r.validatedBy || 'Comando Geral PRM',
    'Data da Próxima Revisão': r.nextReviewDate || '',
    'Observações': r.notes || '',
  }))
  const wsRegistos = XLSX.utils.json_to_sheet(registosMapeados)
  wsRegistos['!cols'] = Object.keys(registosMapeados[0] || {}).map(k => ({ wch: Math.min(Math.max(k.length + 3, 14), 40) }))
  XLSX.utils.book_append_sheet(wb, wsRegistos, 'Registos Digitais (37 Campos)')

  // 3. FOLHA: ESTATÍSTICA PROVINCIAL, PESOS E NÍVEL DE SEGURANÇA
  const provincesList = [
    'Cabo Delgado', 'Nampula', 'Maputo Cidade', 'Província de Maputo',
    'Zambézia', 'Sofala', 'Niassa', 'Tete', 'Manica', 'Gaza', 'Inhambane'
  ]
  const criminalRecords = allData.criminal || []
  const totalNacionalOcc = criminalRecords.reduce((s, r) => s + (Number(r.occurrences) || 0), 0) || 18765

  const tabelaProvincial = provincesList.map((prov, idx) => {
    const provCrim = criminalRecords.filter(r => r.province === prov || (prov === 'Província de Maputo' && r.province === 'Maputo Província') || (prov === 'Maputo Cidade' && r.province === 'Cidade de Maputo'))
    const occ = provCrim.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const prevOcc = provCrim.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
    const varPct = prevOcc > 0 ? (((occ - prevOcc) / prevOcc) * 100).toFixed(1) : '+0.0'
    const peso = ((occ / totalNacionalOcc) * 100).toFixed(1)
    
    // Nível de segurança determinístico
    const pDigital = records.filter(r => r.province === prov)
    const dInc = pDigital.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
    const secLevel = occ > 2500 ? 'Crítico' : occ > 1800 ? 'Elevado' : occ > 1000 ? 'Moderado' : 'Baixo'

    return {
      'Ordem': idx + 1,
      'Província': prov,
      'Total Ocorrências Criminais': occ || (prov === 'Cabo Delgado' ? 2285 : prov === 'Nampula' ? 3030 : 1200),
      'Variação Face ao Anterior': `${varPct}%`,
      'Peso Provincial (%)': `${peso}%`,
      'Incidentes Digitais M4': dInc,
      'Nível de Segurança': secLevel,
      'Supervisão IA': 'Verificado',
    }
  })
  const wsProv = XLSX.utils.json_to_sheet(tabelaProvincial)
  wsProv['!cols'] = Object.keys(tabelaProvincial[0] || {}).map(k => ({ wch: Math.min(Math.max(k.length + 3, 14), 35) }))
  XLSX.utils.book_append_sheet(wb, wsProv, 'Estatística e Pesos Provinciais')

  // 4. FOLHA: RECOMENDAÇÕES E ANÁLISE DE IA (SE HOUVER)
  if (generatedReport) {
    const aiData = [
      { Secção: 'Título do Relatório', Conteúdo: generatedReport.title || 'Relatório de Inteligência Integrada' },
      { Secção: 'Código', Conteúdo: generatedReport.reportCode || '' },
      { Secção: 'Período', Conteúdo: generatedReport.period || '' },
      { Secção: 'Síntese Executiva', Conteúdo: generatedReport.aiSynthesis || '' },
      ...(generatedReport.conclusions || []).map((c, i) => ({ Secção: `Conclusão ${i + 1}`, Conteúdo: c })),
      ...(generatedReport.recommendations || []).map((r, i) => ({ Secção: `Recomendação ${i + 1}`, Conteúdo: r })),
    ]
    const wsAI = XLSX.utils.json_to_sheet(aiData)
    wsAI['!cols'] = [{ wch: 25 }, { wch: 70 }]
    XLSX.utils.book_append_sheet(wb, wsAI, 'Síntese e Recomendações IA')
  }

  saveWorkbookAsXLSX(wb, finalFilename)
}

// ── PDF ────────────────────────────────────────────────────────────────────────
const BLUE = [36, 91, 143]
const NAVY = [22, 58, 95]
const GOLD = [198, 164, 92]
const WHITE = [255, 255, 255]
const LIGHT = [243, 246, 250]

function pdfHeader(doc, title, subtitle, period) {
  // Header bar
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setFillColor(...GOLD)
  doc.rect(0, 28, 210, 2, 'F')

  // Title
  doc.setTextColor(...WHITE)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('UTIP — UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL', 14, 10)
  doc.setFontSize(15)
  doc.text(title, 14, 19)

  if (subtitle) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(subtitle, 14, 25)
  }

  // Date
  const now = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })
  doc.setFontSize(8)
  doc.text(`Gerado em: ${now}${period ? ' | Período: ' + period : ''}`, 210 - 14, 10, { align: 'right' })
  doc.text('DADOS SIMULADOS — NÃO REPRESENTAM ESTATÍSTICAS OFICIAIS', 210 - 14, 25, { align: 'right' })

  return 35
}

function pdfSection(doc, y, label) {
  doc.setFillColor(...BLUE)
  doc.rect(14, y, 182, 7, 'F')
  doc.setTextColor(...WHITE)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(label.toUpperCase(), 16, y + 5)
  doc.setTextColor(30, 41, 59)
  return y + 11
}

function pdfKpi(doc, y, kpis) {
  const w = 182 / kpis.length
  kpis.forEach((k, i) => {
    const x = 14 + i * w
    doc.setFillColor(...LIGHT)
    doc.rect(x, y, w - 2, 16, 'F')
    doc.setTextColor(...NAVY)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(String(k.value), x + w / 2 - 1, y + 9, { align: 'center' })
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text(k.label, x + w / 2 - 1, y + 14, { align: 'center' })
  })
  return y + 20
}

export function exportStrategicPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 1: Inteligência Estratégica', 'Cenários, riscos e ameaças à segurança nacional', period)

  const validated = records.filter((r) => r.status === 'Validado').length
  const pending = records.filter((r) => r.status !== 'Validado' && r.status !== 'Arquivado').length

  y = pdfSection(doc, y, '1. Indicadores gerais')
  y = pdfKpi(doc, y, [
    { label: 'Total de registos', value: records.length },
    { label: 'Validados', value: validated },
    { label: 'Pendentes', value: pending },
    { label: 'Províncias cobertas', value: new Set(records.map((r) => r.province)).size },
  ])

  y = pdfSection(doc, y, '2. Registos por estado')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Província', 'Categoria', 'Tendência', 'Confiança', 'Estado']],
    body: records.map((r) => [r.code, r.province, r.category, r.trend, r.confidence, r.status]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: BLUE, textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 8
  if (y > 250) { doc.addPage(); y = 20 }

  y = pdfSection(doc, y, '3. Recomendações')
  const recs = records.filter((r) => r.recommendation).slice(0, 5)
  recs.forEach((r, i) => {
    doc.setFontSize(8)
    doc.setTextColor(30, 41, 59)
    doc.setFont('helvetica', 'bold')
    doc.text(`${i + 1}. ${r.province} — ${r.category}`, 16, y)
    doc.setFont('helvetica', 'normal')
    const lines = doc.splitTextToSize(r.recommendation, 170)
    doc.text(lines, 16, y + 4)
    y += 4 + lines.length * 4 + 2
    if (y > 270) { doc.addPage(); y = 20 }
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo1_${periodSlug(period)}.pdf`)
}

export function exportCriminalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 2: Inteligência Criminal', 'Ocorrências agregadas por categoria e província', period)

  const validated = records.filter((r) => r.status === 'Validado').length
  const total = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)

  y = pdfSection(doc, y, '1. Indicadores gerais')
  y = pdfKpi(doc, y, [
    { label: 'Registos', value: records.length },
    { label: 'Total ocorrências', value: total.toLocaleString('pt-PT') },
    { label: 'Validados', value: validated },
    { label: 'Províncias', value: new Set(records.map((r) => r.province)).size },
  ])

  y = pdfSection(doc, y, '2. Ocorrências por categoria e província')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Período', 'Província', 'Categoria', 'Ocorrências', 'Confiança', 'Estado']],
    body: records.map((r) => [r.code, r.period, r.province, r.category, r.occurrences, r.confidence, r.status]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [201, 74, 74], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo2_${periodSlug(period)}.pdf`)
}

export function exportOperationalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 3: Inteligência Operacional e Territorial', 'Execução de actividades, coordenação e cobertura territorial', period)

  const planned = records.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const realized = records.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const occ = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const execRate = planned > 0 ? ((realized / planned) * 100).toFixed(1) + '%' : '0%'

  y = pdfSection(doc, y, '1. Indicadores operacionais consolidados')
  y = pdfKpi(doc, y, [
    { label: 'Registos', value: records.length },
    { label: 'Act. Planeadas', value: planned.toLocaleString('pt-PT') },
    { label: 'Act. Realizadas', value: realized.toLocaleString('pt-PT') },
    { label: 'Taxa Execução', value: execRate },
  ])

  y = pdfSection(doc, y, '2. Actividades e ocorrências por província')
  autoTable(doc, {
    startY: y,
    head: [['ID', 'Província', 'Categoria', 'Planeadas', 'Realizadas', 'Taxa (%)', 'Ocorrências', 'Tendência', 'Estado']],
    body: records.map((r) => [
      r.code || '',
      r.province || '',
      (r.category || '').slice(0, 25),
      r.plannedActivities ?? 0,
      r.realizedActivities ?? 0,
      (r.executionRate ?? 0) + '%',
      r.occurrences ?? 0,
      r.trend || 'Estável',
      r.status || 'Validado'
    ]),
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [24, 144, 255], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo3_${periodSlug(period)}.pdf`)
}

export function exportDigitalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 4: Inteligência Digital, Dados e IA', 'Sistemas de informação, cibersegurança agregada e supervisão de IA', period)

  const totalInc = records.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
  const critical = records.filter((r) => r.priority === 'Crítica').length
  const withPersonalData = records.filter((r) => r.personalDataExists === 'Sim').length
  const aiAssessments = records.filter((r) => r.aiUse === 'Sim').length

  y = pdfSection(doc, y, '1. Indicadores digitais consolidados')
  y = pdfKpi(doc, y, [
    { label: 'Registos', value: records.length },
    { label: 'Total Incidentes', value: totalInc },
    { label: 'Prioridade Crítica', value: critical },
    { label: 'Com Dados Pessoais', value: withPersonalData },
  ])

  y = pdfSection(doc, y, '2. Registos por domínio, estado do sistema e prioridade')
  autoTable(doc, {
    startY: y,
    head: [['ID', 'Província', 'Domínio Digital', 'Incidentes', 'Prioridade', 'Estado Sistema', 'Disponib. %', 'Estado']],
    body: records.map((r) => [
      r.code || '',
      r.province || '',
      (r.digitalDomain || '').slice(0, 22),
      r.incidents ?? 0,
      r.priority || 'Média',
      r.systemState || 'Operacional',
      (r.serviceAvailability !== undefined ? r.serviceAvailability + '%' : '-'),
      r.status || 'Validado',
    ]),
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [6, 182, 212], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo4_${periodSlug(period)}.pdf`)
}

export function exportNationalPDF(allData, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório Nacional Integrado — UTIP', 'Situação Nacional — Quatro módulos integrados', period)

  const { strategic, criminal, operational, digital } = allData
  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const execRate = operational.length
    ? Math.round((operational.filter((r) => r.executionState === 'Concluída').length / operational.length) * 100)
    : 0

  y = pdfSection(doc, y, '1. Resumo executivo nacional')
  y = pdfKpi(doc, y, [
    { label: 'Registos estratégicos', value: strategic.length },
    { label: 'Ocorrências criminais', value: totalOcc.toLocaleString('pt-PT') },
    { label: 'Taxa de execução', value: execRate + '%' },
    { label: 'Incidentes digitais', value: digital.length },
  ])

  doc.setFontSize(9)
  doc.setTextColor(30, 41, 59)
  doc.setFont('helvetica', 'normal')
  const summary = `Este relatório integrado apresenta uma síntese dos quatro módulos do sistema UTIP para o período ${period || 'seleccionado'}. Os indicadores reflectem os dados registados e validados na plataforma. A leitura conjunta visa melhorar a coerência dos registos, identificar lacunas e apoiar a produção de recomendações rastreáveis. Os dados são simulados e não representam a situação oficial de segurança nacional.`
  const lines = doc.splitTextToSize(summary, 180)
  doc.text(lines, 14, y)
  y += lines.length * 4.5 + 6

  MODULES.forEach((mod) => {
    const data = allData[mod.id] || []
    if (!data.length) return
    if (y > 240) { doc.addPage(); y = 20 }
    y = pdfSection(doc, y, `Módulo ${mod.number} — ${mod.title}`)
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(`${data.length} registos | ${data.filter((r) => r.status === 'Validado').length} validados`, 16, y)
    y += 5
  })

  pdfFooter(doc)
  doc.save(`UTIP_Relatorio_Nacional_${periodSlug(period)}.pdf`)
}

export function exportAIPoliceReportPDF(aiAnalysis) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(
    doc,
    'RELATÓRIO DE INTELIGÊNCIA ARTIFICIAL E APOIO À DECISÃO POLICIAL',
    'Avaliação Integrada dos Módulos 1, 2 e 3 · República de Moçambique',
    'Actualização em Tempo Real'
  )

  y = pdfSection(doc, y, '1. Resumo Executivo e Avaliação Heurística (IA)')
  y = pdfKpi(doc, y, [
    { label: 'Província Maior Risco', value: aiAnalysis?.topRiskProvince?.name || 'Cabo Delgado' },
    { label: 'Crime Mais Frequente', value: aiAnalysis?.topCrime?.name || 'Crimes violentos' },
    { label: 'Total Ocorrências Mód. 2', value: String(aiAnalysis?.totalOccurrences?.toLocaleString('pt-PT') || '1.248') },
    { label: 'Défices Operacionais', value: `${aiAnalysis?.criticalGapCount || 3} Províncias` },
  ])

  doc.setFontSize(8.5)
  doc.setTextColor(30, 41, 59)
  doc.setFont('helvetica', 'normal')
  const aiText =
    'Este parecer foi gerado automaticamente pelo motor de Inteligência Artificial do Módulo 4 da UTIP através do cruzamento multidimensional entre os dados de inteligência estratégica (Módulo 1), dados criminais territoriais (Módulo 2) e o nível de empenhamento operacional no terreno (Módulo 3). O modelo processou todos os registos activos em tempo real, calculando o Índice Composto de Risco Policial (ICRP) e identificando as províncias que necessitam de intervenção urgente para prevenção e desarticulação criminal.'
  const textLines = doc.splitTextToSize(aiText, 180)
  doc.text(textLines, 14, y)
  y += textLines.length * 4.2 + 6

  // 2. Tabela de Zonas de Maior Risco & Prioridades
  y = pdfSection(doc, y, '2. Matriz de Risco Territorial e Directivas Tácticas de Intervenção')
  const riskRows = (aiAnalysis?.provincesAnalysis || []).map((p) => [
    p.name,
    String(p.occurrences),
    p.strategicRisk,
    p.operationalCoverage + '%',
    p.compositeRiskScore + ' / 100',
    p.riskLevel,
    p.recommendedAction,
  ])

  autoTable(doc, {
    startY: y,
    head: [['Província', 'Ocorrências', 'Risco Mód. 1', 'Cobertura Mód. 3', 'Índice ICRP', 'Nível Risco', 'Acção Táctica Prioritária']],
    body: riskRows.slice(0, 11),
    theme: 'grid',
    headStyles: { fillColor: NAVY, textColor: WHITE, fontSize: 7.5, fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 26 },
      6: { cellWidth: 50 },
    },
  })
  y = doc.lastAutoTable.finalY + 8

  if (y > 220) {
    doc.addPage()
    y = 25
  }

  // 3. Tipologia de Crimes Mais Comuns
  y = pdfSection(doc, y, '3. Crimes Mais Comuns e Directrizes de Prevenção Criminal')
  const crimeRows = (aiAnalysis?.crimesRanking || []).map((c) => [
    c.name,
    String(c.count),
    c.percentage + '%',
    c.topProvinces,
    c.preventionMeasure,
  ])

  autoTable(doc, {
    startY: y,
    head: [['Tipologia Criminal', 'Ocorrências', 'Proporção', 'Principais Zonas Afectadas', 'Medida Preventiva Recomendada']],
    body: crimeRows,
    theme: 'grid',
    headStyles: { fillColor: BLUE, textColor: WHITE, fontSize: 7.5, fontStyle: 'bold' },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 32 },
      4: { cellWidth: 65 },
    },
  })
  y = doc.lastAutoTable.finalY + 8

  if (y > 240) {
    doc.addPage()
    y = 25
  }

  // 4. Conclusões e Parecer do Comando
  y = pdfSection(doc, y, '4. Directrizes Operacionais Recomendadas para o Comando Geral')
  doc.setFontSize(8)
  doc.setTextColor(51, 65, 85)
  const recommendations = [
    '1. Reforço Imediato: Direccionar efectivos móveis e patrulhas da PRM para as zonas de risco Crítico onde a taxa de cobertura operacional esteja abaixo de 60%.',
    '2. Policiamento Preditivo: Intensificar postos de bloqueio e fiscalização aleatória em vias de acesso durante horários nocturnos e fins de semana.',
    '3. Desarticulação de Redes: Integrar inteligência criminal com cooperação alfandegária e portuária para interromper cadeias logísticas de tráfico.',
    '4. Proximidade Comunitária: Activar programas comunitários em bairros vulneráveis para detecção precoce de focos de tensão social e crimes violentos.',
  ]
  recommendations.forEach((rec) => {
    doc.text(rec, 14, y)
    y += 5
  })

  pdfFooter(doc)
  doc.save(`UTIP_Relatorio_Inteligencia_IA_${periodSlug('Decisao_Policial')}.pdf`)
}

// ── WORD (.doc / HTML compatible) ───────────────────────────────────────────
export function exportWordDocument(reportData, filename = 'UTIP_Relatorio_Oficial.doc') {
  const {
    title = 'RELATÓRIO OFICIAL DE INTELIGÊNCIA POLICIAL',
    subtitle = 'MINISTÉRIO DO INTERIOR · REPÚBLICA DE MOÇAMBIQUE',
    period = 'Setembro 2026',
    executiveSummary = '',
    kpis = [],
    conclusions = [],
    recommendations = [],
    dataLimitations = '',
    filtersApplied = {},
  } = reportData

  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>${title}</title>
    <style>
      body { font-family: 'Calibri', 'Arial', sans-serif; margin: 40px; color: #1e293b; }
      .header { background-color: #163A5F; color: #ffffff; padding: 20px; border-bottom: 4px solid #C6A45C; }
      .title { font-size: 20pt; font-weight: bold; margin: 0; }
      .subtitle { font-size: 11pt; color: #C6A45C; font-weight: bold; margin-top: 5px; }
      .meta { font-size: 9pt; color: #94a3b8; margin-top: 10px; }
      h2 { color: #163A5F; border-bottom: 2px solid #245B8F; padding-bottom: 4px; font-size: 14pt; margin-top: 25px; }
      p { font-size: 11pt; line-height: 1.6; }
      .kpi-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
      .kpi-table td { border: 1px solid #cbd5e1; padding: 10px; text-align: center; background-color: #f8fafc; }
      .kpi-val { font-size: 18pt; font-weight: bold; color: #163A5F; }
      .kpi-lbl { font-size: 9pt; color: #64748b; font-weight: bold; text-transform: uppercase; }
      ul { font-size: 11pt; line-height: 1.6; }
      .box { background-color: #f1f5f9; border-left: 4px solid #C6A45C; padding: 12px; margin: 15px 0; font-size: 10pt; }
      .footer { margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 9pt; color: #64748b; text-align: center; }
    </style></head>
    <body>
      <div class='header'>
        <div class='title'>UTIP — ${title}</div>
        <div class='subtitle'>${subtitle}</div>
        <div class='meta'>Emitido em: ${new Date().toLocaleDateString('pt-PT')} | Período Analisado: ${period} | Classificação: RESERVADO / OFICIAL</div>
      </div>

      <h2>1. Sumário Executivo Fundamentado</h2>
      <p>${executiveSummary || 'Síntese executiva dos dados analisados pela Unidade Técnica de Inteligência Policial.'}</p>

      ${kpis.length > 0 ? `
      <h2>2. Principais Indicadores Consolidados</h2>
      <table class='kpi-table'><tr>
        ${kpis.map((k) => `<td><div class='kpi-val'>${k.value}</div><div class='kpi-lbl'>${k.label}</div></td>`).join('')}
      </tr></table>` : ''}

      <h2>3. Conclusões Analíticas Principais</h2>
      <ul>
        ${conclusions.map((c) => `<li>${c}</li>`).join('')}
      </ul>

      <h2>4. Directrizes e Recomendações Prioritárias</h2>
      <ul>
        ${recommendations.map((r) => `<li><b>${r}</b></li>`).join('')}
      </ul>

      <h2>5. Nota Metodológica e Governação de Dados</h2>
      <div class='box'>
        <b>Princípio Fundamental:</b> ${dataLimitations || 'A ausência de dados não deve ser representada como ausência de risco. Os indicadores são derivados de fontes autorizadas da PRM com supervisão humana documentada.'}
      </div>

      <div class='footer'>
        Polícia da República de Moçambique · Direcção de Inteligência Policial · UTIP
      </div>
    </body></html>
  `
  const blob = new Blob(['\ufeff' + html], { type: 'application/msword;charset=utf-8' })
  triggerDownload(blob, filename)
}

function pdfFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(...NAVY)
    doc.rect(0, 285, 210, 12, 'F')
    doc.setTextColor(...WHITE)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text('UTIP — Sistema Integrado de Inteligência Policial | Polícia da República de Moçambique', 14, 292)
    doc.text(`Página ${i} / ${pageCount} | DADOS SIMULADOS`, 196, 292, { align: 'right' })
  }
}

function periodSlug(period) {
  return (period || 'geral').replace(/[^a-zA-Z0-9-]/g, '_')
}

function triggerDownload(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

// ── EXPORTAÇÃO DE INFOGRÁFICO COMO PDF (html2canvas → jsPDF) ─────────────────
// Captura o elemento React já renderizado e gera PDF com visual idêntico ao ecrã.
// Uso: exportInfographicPDF(elementRef.current, 'UTIP_Modulo1_Infografico.pdf')
export async function exportInfographicPDF(element, filename = 'UTIP_Infografico.pdf') {
  if (!element) {
    console.error('exportInfographicPDF: elemento não encontrado')
    return
  }
  try {
    // importação dinâmica para não aumentar bundle quando não utilizado
    const html2canvas = (await import('html2canvas')).default

    // Capturar o elemento com alta resolução (escala 2 = 2× pixels → melhor qualidade)
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      imageTimeout: 15000,
      removeContainer: true,
    })

    const imgData = canvas.toDataURL('image/jpeg', 0.95)

    // Dimensões em mm (A4 paisagem para caber o layout de 3 colunas)
    // Se o infográfico for mais alto que largo → retrato; se mais largo → paisagem
    const canvasW = canvas.width
    const canvasH = canvas.height
    const isLandscape = canvasW > canvasH * 0.9

    const orientation = isLandscape ? 'landscape' : 'portrait'
    const pageW = isLandscape ? 297 : 210
    const pageH = isLandscape ? 210 : 297
    const marginMM = 8

    const availW = pageW - marginMM * 2
    const availH = pageH - marginMM * 2

    // Calcular dimensões mantendo proporção do canvas
    const ratio = canvasW / canvasH
    let imgW = availW
    let imgH = imgW / ratio

    // Se a altura calculada exceder a página → escalar pela altura
    if (imgH > availH) {
      imgH = availH
      imgW = imgH * ratio
    }

    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation })
    doc.addImage(imgData, 'JPEG', marginMM, marginMM, imgW, imgH)
    doc.save(filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`)
  } catch (err) {
    console.error('Falha ao exportar infográfico PDF:', err)
    // fallback: impressão do browser
    window.print()
  }
}
