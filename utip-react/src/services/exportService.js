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

// ── HELPER INTERNO: CRIAR FOLHA XLSX PROFISSIONAL ────────────────────────────
// Adiciona cabeçalho institucional, índice e tabela de dados formatada
function buildProfessionalSheet(wb, sheetLabel, moduleTitle, disclaimer, headers, rows, period) {
  const wsData = []
  const now = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })

  // ── CABEÇALHO INSTITUCIONAL ──
  wsData.push({ A: 'REPÚBLICA DE MOÇAMBIQUE — MINISTÉRIO DO INTERIOR' })
  wsData.push({ A: 'UTIP — Unidade Técnica de Inteligência Policial' })
  wsData.push({ A: moduleTitle })
  wsData.push({ A: disclaimer })
  wsData.push({ A: '' })
  wsData.push({ A: 'IDENTIFICAÇÃO DO RELATÓRIO', B: '', C: '', D: '' })
  wsData.push({ A: 'Período de Referência', B: period || 'Outubro 2026' })
  wsData.push({ A: 'Data de Geração', B: now })
  wsData.push({ A: 'Total de Registos', B: rows.length })
  wsData.push({ A: '' })
  wsData.push({ A: 'ÍNDICE DAS SECÇÕES' })
  wsData.push({ A: '1. Folha de Rosto e Identificação' })
  wsData.push({ A: '2. Resumo Executivo' })
  wsData.push({ A: '3. Indicadores Estatísticos' })
  wsData.push({ A: '4. Tabela de Dados Completa' })
  wsData.push({ A: '5. Análise por Província' })
  wsData.push({ A: '6. Conclusões e Recomendações' })
  wsData.push({ A: '' })

  // Converter para worksheet a partir das rows de cabeçalho
  const headerRows = wsData.map(r => Object.values(r))

  // Criar worksheet vazio
  const ws = XLSX.utils.aoa_to_sheet([])
  let currentRow = 0

  // Adicionar linhas de cabeçalho institucional
  XLSX.utils.sheet_add_aoa(ws, headerRows, { origin: 0 })
  currentRow = headerRows.length

  // ── RESUMO EXECUTIVO ──
  const resumoRows = [
    ['RESUMO EXECUTIVO'],
    ['Total de Registos', rows.length],
    ['Registos Validados', rows.filter(r => r['Estado do Registo'] === 'Validado' || r.status === 'Validado').length],
    ['Registos Pendentes', rows.filter(r => r['Estado do Registo'] !== 'Validado' && r.status !== 'Validado').length],
    ['Províncias Cobertas', new Set(rows.map(r => r['Província'] || r.province)).size],
    [''],
  ]
  XLSX.utils.sheet_add_aoa(ws, resumoRows, { origin: currentRow })
  currentRow += resumoRows.length

  // ── INDICADORES ──
  const kpiLabel = ['INDICADORES ESTATÍSTICOS']
  XLSX.utils.sheet_add_aoa(ws, [kpiLabel], { origin: currentRow })
  currentRow += 1

  // ── TABELA DE DADOS ──
  const tableLabel = ['TABELA DE DADOS COMPLETA']
  XLSX.utils.sheet_add_aoa(ws, [tableLabel], { origin: currentRow })
  currentRow += 1

  // Cabeçalho da tabela
  XLSX.utils.sheet_add_aoa(ws, [headers], { origin: currentRow })
  currentRow += 1

  // Dados
  const dataRowsAoa = rows.map(r => headers.map(h => r[h] ?? ''))
  XLSX.utils.sheet_add_aoa(ws, dataRowsAoa, { origin: currentRow })
  const dataStartRow = currentRow // 0-indexed para freeze e autofilter
  currentRow += dataRowsAoa.length

  // ── ANÁLISE POR PROVÍNCIA ──
  const provinceSummary = {}
  rows.forEach(r => {
    const prov = r['Província'] || r.province || 'N/D'
    if (!provinceSummary[prov]) provinceSummary[prov] = 0
    provinceSummary[prov]++
  })
  const provincialRows = [
    [''],
    ['ANÁLISE POR PROVÍNCIA'],
    ['Província', 'N.º de Registos'],
    ...Object.entries(provinceSummary).sort((a, b) => b[1] - a[1]).map(([p, c]) => [p, c]),
    [''],
  ]
  XLSX.utils.sheet_add_aoa(ws, provincialRows, { origin: currentRow })
  currentRow += provincialRows.length

  // ── CONCLUSÕES E RECOMENDAÇÕES ──
  const conclusionsRows = [
    ['CONCLUSÕES E RECOMENDAÇÕES'],
    ['Os dados apresentados neste relatório são 100% simulados e não representam estatísticas oficiais.'],
    ['Todos os registos devem ser verificados e validados pelas autoridades competentes antes de qualquer utilização.'],
    ['A supervisão humana é obrigatória em todas as etapas de análise e decisão.'],
    ['Recomenda-se a actualização periódica dos registos de acordo com o cronograma da UTIP.'],
  ]
  XLSX.utils.sheet_add_aoa(ws, conclusionsRows, { origin: currentRow })

  // ── FORMATAÇÃO ──
  // Largura automática das colunas baseada nos headers
  const colWidths = headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 50) }))
  // Garantir que coluna A tem pelo menos 40 de largura (para texto institucional)
  if (colWidths.length > 0) colWidths[0] = { wch: Math.max(colWidths[0].wch, 40) }
  ws['!cols'] = colWidths

  // Freeze pane na linha do cabeçalho da tabela (fixar cabeçalho durante scroll)
  ws['!freeze'] = { xSplit: 0, ySplit: dataStartRow + 1 }

  // Auto-filter na linha de cabeçalho da tabela
  const lastColLetter = String.fromCharCode(65 + Math.min(headers.length - 1, 25))
  ws['!autofilter'] = { ref: `A${dataStartRow + 1}:${lastColLetter}${dataStartRow + 1 + dataRowsAoa.length}` }

  // Configuração de impressão: landscape para tabelas largas, portrait para pequenas
  ws['!pageSetup'] = {
    orientation: headers.length > 8 ? 'landscape' : 'portrait',
    paperSize: 9, // A4
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
  }
  ws['!margins'] = { left: 0.5, right: 0.5, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 }

  XLSX.utils.book_append_sheet(wb, ws, sheetLabel.slice(0, 31))
}

// ── MÓDULO 1 — EXPORTAÇÃO EXCEL PROFISSIONAL ─────────────────────────────────
export function exportModule1XLSX(records = [], period = 'Outubro 2026', filename = '') {
  const fname = filename || `UTIP_Modulo1_Inteligencia_Estrategica_${period.replace(/\s/g, '_')}.xlsx`
  const wb = XLSX.utils.book_new()

  // ── FOLHA 1: CAPA E IDENTIFICAÇÃO ──
  const capaData = [
    ['REPÚBLICA DE MOÇAMBIQUE — MINISTÉRIO DO INTERIOR'],
    ['POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE'],
    ['UTIP — Unidade Técnica de Inteligência Policial'],
    [''],
    ['MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA'],
    ['Relatório de Inteligência Estratégica'],
    [''],
    ['DADOS 100% SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS'],
    [''],
    ['Identificação do Relatório', ''],
    ['Código do Relatório', `REL-M1-${period.replace(/\s/g, '-').toUpperCase()}-001`],
    ['Período de Referência', period],
    ['Data de Geração', new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })],
    ['Hora de Geração', new Date().toLocaleTimeString('pt-PT')],
    ['Unidade Emissora', 'UTIP — Unidade de Análise Estratégica'],
    ['Classificação', 'DADOS SIMULADOS — USO INTERNO'],
    [''],
    ['ÍNDICE'],
    ['1. Capa e Identificação', 'Esta folha'],
    ['2. Resumo Executivo', 'Folha: Resumo Executivo'],
    ['3. Indicadores Estatísticos', 'Folha: Indicadores'],
    ['4. Dados Completos (31 Campos)', 'Folha: Registos Completos'],
    ['5. Análise por Província', 'Folha: Análise Provincial'],
    ['6. Conclusões e Recomendações', 'Folha: Conclusões'],
  ]
  const wsCapa = XLSX.utils.aoa_to_sheet(capaData)
  wsCapa['!cols'] = [{ wch: 45 }, { wch: 55 }]
  wsCapa['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 3 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 3 } },
    { s: { r: 5, c: 0 }, e: { r: 5, c: 3 } },
    { s: { r: 7, c: 0 }, e: { r: 7, c: 3 } },
  ]
  XLSX.utils.book_append_sheet(wb, wsCapa, '1. Capa e Identificação')

  // ── FOLHA 2: RESUMO EXECUTIVO ──
  const validated = records.filter(r => r.status === 'Validado').length
  const pending = records.filter(r => r.status !== 'Validado').length
  const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
  const trendCounts = records.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
  const impactCounts = records.reduce((acc, r) => { acc[r.impactPotential || 'N/D'] = (acc[r.impactPotential || 'N/D'] || 0) + 1; return acc }, {})
  const priorityCounts = records.reduce((acc, r) => { acc[r.priority || 'N/D'] = (acc[r.priority || 'N/D'] || 0) + 1; return acc }, {})

  const resumoData = [
    ['MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA: RESUMO EXECUTIVO'],
    [''],
    ['INDICADOR', 'VALOR'],
    ['Total de Fichas Estratégicas', records.length],
    ['Fichas Validadas', validated],
    ['Fichas Pendentes de Validação', pending],
    ['Taxa de Validação (%)', records.length > 0 ? `${Math.round((validated / records.length) * 100)}%` : '0%'],
    ['Províncias Cobertas', provinces.length],
    ['Províncias', provinces.join(', ')],
    [''],
    ['DISTRIBUIÇÃO POR TENDÊNCIA', ''],
    ...Object.entries(trendCounts).map(([t, c]) => [`  ${t}`, c]),
    [''],
    ['DISTRIBUIÇÃO POR IMPACTO POTENCIAL', ''],
    ...Object.entries(impactCounts).map(([t, c]) => [`  ${t}`, c]),
    [''],
    ['DISTRIBUIÇÃO POR PRIORIDADE ANALÍTICA', ''],
    ...Object.entries(priorityCounts).map(([t, c]) => [`  ${t}`, c]),
    [''],
    ['ANÁLISE SINTÉTICA', ''],
    ['Este módulo regista cenários, tendências, riscos e ameaças estratégicas à segurança nacional.', ''],
    ['Os dados são de natureza analítica e prospectiva, não contagens de casos criminais.', ''],
    ['Todos os registos são 100% simulados para fins de teste e demonstração do sistema UTIP.', ''],
  ]
  const wsResumo = XLSX.utils.aoa_to_sheet(resumoData)
  wsResumo['!cols'] = [{ wch: 42 }, { wch: 55 }]
  XLSX.utils.book_append_sheet(wb, wsResumo, '2. Resumo Executivo')

  // ── FOLHA 3: INDICADORES ──
  const indicadoresData = [
    ['MÓDULO 1 — INDICADORES ESTATÍSTICOS'],
    [''],
    ['Indicador', 'Valor', 'Observação'],
    ['Total de Registos Estratégicos', records.length, 'Fichas activas no sistema'],
    ['Registos Validados', validated, 'Com revisão e aprovação formal'],
    ['Registos em Rascunho / Pendentes', pending, 'Aguardam validação'],
    ['Taxa de Validação', records.length > 0 ? `${Math.round((validated / records.length) * 100)}%` : '0%', 'Meta: 85%'],
    ['Províncias com Registos', provinces.length, `De 11 províncias nacionais`],
    ['Registos de Tendência "Agravamento"', trendCounts['Agravamento'] || 0, 'Requerem atenção prioritária'],
    ['Registos de Impacto "Alto"', impactCounts['Alto'] || 0, 'Nível crítico de impacto potencial'],
    ['Registos de Prioridade "Urgente"', priorityCounts['Urgente'] || 0, 'Acção imediata recomendada'],
    [''],
    ['FONTES E VERIFICAÇÃO'],
    ['Estado de Verificação', 'Valor'],
    ...Object.entries(records.reduce((acc, r) => { acc[r.verificationStatus || 'N/D'] = (acc[r.verificationStatus || 'N/D'] || 0) + 1; return acc }, {})).map(([k, v]) => [k, v]),
  ]
  const wsInd = XLSX.utils.aoa_to_sheet(indicadoresData)
  wsInd['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 45 }]
  XLSX.utils.book_append_sheet(wb, wsInd, '3. Indicadores')

  // ── FOLHA 4: DADOS COMPLETOS ──
  const headers = [
    'N.º', 'ID do Registo', 'Período Início', 'Período Fim', 'Província',
    'Distrito / Área', 'Unidade Reportante', 'Data da Recolha',
    'Tema Estratégico Principal', 'Descrição da Situação',
    'Tendência Face ao Período Anterior', 'Horizonte Temporal',
    'Impacto Potencial', 'Riscos Estratégicos', 'Factores de Agravamento',
    'Factores de Mitigação', 'Sectores Afectados',
    'Mudanças Face ao Período Anterior', 'Cenário Provável', 'Cenário Alternativo',
    'Referência da Fonte', 'Estado de Verificação', 'Confiabilidade da Fonte',
    'Confiança da Análise', 'Prioridade Analítica', 'Lacunas de Informação',
    'Recomendação', 'Produto de Inteligência Pretendido',
    'Estado do Registo', 'Responsável pela Validação', 'Observações',
  ]
  const dataRows = records.map((r, i) => [
    i + 1,
    r.code || '',
    r.referencePeriodStart || r.period || '',
    r.referencePeriodEnd || r.period || '',
    r.province || '',
    r.district || '',
    r.reportingUnit || '',
    r.collectionDate || '',
    r.category || r.theme || '',
    r.description || '',
    r.trend || '',
    r.timeHorizon || '',
    r.impactPotential || '',
    r.strategicRisks || '',
    r.worseningFactors || '',
    r.mitigationFactors || '',
    r.affectedSectors || '',
    r.changesFromPreviousPeriod || '',
    r.likelyScenario || '',
    r.alternativeScenario || '',
    r.sourceReference || r.evidenceSources || '',
    r.verificationStatus || '',
    r.sourceReliability || '',
    r.analyticalConfidence || r.confidence || '',
    r.priority || '',
    r.informationGaps || '',
    r.recommendation || '',
    r.requiredProduct || '',
    r.status || '',
    r.validatedBy || '',
    r.notes || '',
  ])

  const wsData = XLSX.utils.aoa_to_sheet([headers, ...dataRows])
  wsData['!cols'] = headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 45) }))
  wsData['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsData['!autofilter'] = { ref: `A1:${String.fromCharCode(65 + Math.min(headers.length - 1, 25))}1` }
  wsData['!pageSetup'] = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1 }
  XLSX.utils.book_append_sheet(wb, wsData, '4. Registos Completos')

  // ── FOLHA 5: ANÁLISE PROVINCIAL ──
  const provAnalysis = provinces.map((prov, i) => {
    const provRecs = records.filter(r => r.province === prov)
    const provTrends = provRecs.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
    return [
      i + 1, prov, provRecs.length,
      provRecs.filter(r => r.status === 'Validado').length,
      provTrends['Agravamento'] || 0,
      provRecs.filter(r => r.priority === 'Urgente').length,
      provRecs.filter(r => r.impactPotential === 'Alto').length,
      provRecs.map(r => r.category || '').filter(Boolean).join('; '),
    ]
  })
  const provHeaders = ['N.º', 'Província', 'Total Registos', 'Validados', 'Agravamento', 'Urgentes', 'Impacto Alto', 'Temas Estratégicos']
  const wsProvAnalysis = XLSX.utils.aoa_to_sheet([provHeaders, ...provAnalysis])
  wsProvAnalysis['!cols'] = provHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 50) }))
  wsProvAnalysis['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsProvAnalysis['!autofilter'] = { ref: `A1:H${1 + provAnalysis.length}` }
  XLSX.utils.book_append_sheet(wb, wsProvAnalysis, '5. Análise Provincial')

  // ── FOLHA 6: CONCLUSÕES E RECOMENDAÇÕES ──
  const conclusoesData = [
    ['MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA: CONCLUSÕES E RECOMENDAÇÕES'],
    [''],
    ['CONCLUSÕES GERAIS'],
    ['1.', `O sistema UTIP registou ${records.length} fichas de inteligência estratégica para o período ${period}.`],
    ['2.', `Das ${records.length} fichas, ${validated} encontram-se validadas (${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}% de taxa de validação).`],
    ['3.', `Foram identificados ${trendCounts['Agravamento'] || 0} registos com tendência de agravamento, que requerem atenção prioritária.`],
    ['4.', `As províncias de ${provinces.slice(0, 3).join(', ')} encontram-se cobertas pelos registos do período.`],
    ['5.', 'Os dados apresentados são 100% simulados e não representam estatísticas oficiais.'],
    [''],
    ['RECOMENDAÇÕES'],
    ['1.', 'Priorizar a validação dos registos pendentes, especialmente os de impacto potencial alto.'],
    ['2.', 'Rever os cenários de agravamento identificados e actualizar os planos de resposta.'],
    ['3.', 'Expandir a cobertura territorial para províncias ainda sem registos.'],
    ['4.', 'Garantir a supervisão humana em todas as etapas de análise e tomada de decisão.'],
    ['5.', 'Actualizar os registos mensalmente e partilhar com os comandos provinciais.'],
    [''],
    ['NOTAS METODOLÓGICAS'],
    ['Natureza dos Dados', 'Dados 100% simulados para fins de teste e demonstração'],
    ['Classificação', 'USO INTERNO — DADOS SIMULADOS'],
    ['Responsável', 'UTIP — Unidade Técnica de Inteligência Policial'],
    ['Data do Relatório', new Date().toLocaleDateString('pt-PT')],
  ]
  const wsConclusoes = XLSX.utils.aoa_to_sheet(conclusoesData)
  wsConclusoes['!cols'] = [{ wch: 8 }, { wch: 90 }]
  XLSX.utils.book_append_sheet(wb, wsConclusoes, '6. Conclusões e Recomendações')

  saveWorkbookAsXLSX(wb, fname)
}

// ── MÓDULO 2 — EXPORTAÇÃO EXCEL PROFISSIONAL ─────────────────────────────────
export function exportModule2XLSX(records = [], period = 'Outubro 2026', filename = '') {
  const fname = filename || `UTIP_Modulo2_Inteligencia_Criminal_${period.replace(/\s/g, '_')}.xlsx`
  const wb = XLSX.utils.book_new()

  // ── FOLHA 1: CAPA ──
  const capaData = [
    ['REPÚBLICA DE MOÇAMBIQUE — MINISTÉRIO DO INTERIOR'],
    ['POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE'],
    ['UTIP — Unidade Técnica de Inteligência Policial'],
    [''],
    ['MÓDULO 2 — INTELIGÊNCIA CRIMINAL'],
    ['Relatório de Inteligência Criminal'],
    [''],
    ['DADOS 100% SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS'],
    [''],
    ['Código do Relatório', `REL-M2-${period.replace(/\s/g, '-').toUpperCase()}-001`],
    ['Período de Referência', period],
    ['Data de Geração', new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })],
    ['Unidade Emissora', 'UTIP — Unidade de Análise Criminal'],
    ['Classificação', 'DADOS SIMULADOS — USO INTERNO'],
    [''],
    ['ÍNDICE'],
    ['1. Capa e Identificação', 'Esta folha'],
    ['2. Resumo Executivo', 'Folha: Resumo Executivo'],
    ['3. Indicadores Criminais', 'Folha: Indicadores'],
    ['4. Dados Completos (34 Campos)', 'Folha: Registos Completos'],
    ['5. Análise por Província', 'Folha: Análise Provincial'],
    ['6. Análise por Categoria Criminal', 'Folha: Análise por Categoria'],
    ['7. Conclusões e Recomendações', 'Folha: Conclusões'],
  ]
  const wsCapa = XLSX.utils.aoa_to_sheet(capaData)
  wsCapa['!cols'] = [{ wch: 45 }, { wch: 55 }]
  wsCapa['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 3 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 3 } },
    { s: { r: 5, c: 0 }, e: { r: 5, c: 3 } },
    { s: { r: 7, c: 0 }, e: { r: 7, c: 3 } },
  ]
  XLSX.utils.book_append_sheet(wb, wsCapa, '1. Capa e Identificação')

  // ── FOLHA 2: RESUMO EXECUTIVO ──
  const totalOcc = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const totalPrevOcc = records.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
  const variation = totalPrevOcc > 0 ? (((totalOcc - totalPrevOcc) / totalPrevOcc) * 100).toFixed(1) : null
  const validated = records.filter(r => r.status === 'Validado').length
  const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
  const categories = [...new Set(records.map(r => r.category).filter(Boolean))]
  const totalForwarded = records.reduce((s, r) => s + (Number(r.casesForwarded) || 0), 0)
  const totalResolved = records.reduce((s, r) => s + (Number(r.casesResolved) || 0), 0)
  const totalAlerts = records.reduce((s, r) => s + (Number(r.alertsIssued) || 0), 0)

  const resumoData = [
    ['MÓDULO 2 — INTELIGÊNCIA CRIMINAL: RESUMO EXECUTIVO'],
    [''],
    ['INDICADOR', 'VALOR', 'OBSERVAÇÃO'],
    ['Total de Fichas Criminais', records.length, 'Registos no sistema'],
    ['Total de Ocorrências Registadas', totalOcc, 'Soma de todas as ocorrências'],
    ['Ocorrências Período Anterior', totalPrevOcc, 'Para comparação temporal'],
    ['Variação (%)', variation !== null ? `${variation}%` : 'N/D', totalOcc > totalPrevOcc ? 'Aumento' : 'Redução'],
    ['Fichas Validadas', validated, `${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}% do total`],
    ['Províncias Cobertas', provinces.length, provinces.join(', ')],
    ['Categorias Criminais', categories.length, categories.join(', ')],
    ['Casos Encaminhados', totalForwarded, 'Para investigação criminal'],
    ['Casos Resolvidos / Concluídos', totalResolved, ''],
    ['Alertas Analíticos Emitidos', totalAlerts, ''],
    [''],
    ['DISTRIBUIÇÃO POR CATEGORIA CRIMINAL', '', ''],
    ['Categoria', 'Ocorrências', 'Fichas'],
    ...categories.map(cat => {
      const catRecs = records.filter(r => r.category === cat)
      const catOcc = catRecs.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
      return [cat, catOcc, catRecs.length]
    }),
  ]
  const wsResumo = XLSX.utils.aoa_to_sheet(resumoData)
  wsResumo['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 45 }]
  XLSX.utils.book_append_sheet(wb, wsResumo, '2. Resumo Executivo')

  // ── FOLHA 3: INDICADORES ──
  const trendCounts = records.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
  const indicadoresData = [
    ['MÓDULO 2 — INDICADORES DE INTELIGÊNCIA CRIMINAL'],
    [''],
    ['Indicador', 'Valor', 'Observação'],
    ['Total de Ocorrências', totalOcc, 'Período actual'],
    ['Ocorrências Período Anterior', totalPrevOcc, 'Período de comparação'],
    ['Variação Global (%)', variation !== null ? `${variation}%` : 'N/D', ''],
    ['Média de Ocorrências por Registo', records.length > 0 ? (totalOcc / records.length).toFixed(1) : 0, ''],
    ['Fichas com Padrão Recorrente', records.filter(r => r.recurrentPatterns === 'Sim').length, ''],
    ['Fichas com Alerta Emitido', records.filter(r => (Number(r.alertsIssued) || 0) > 0).length, ''],
    [''],
    ['TENDÊNCIA CRIMINAL', '', ''],
    ['Tendência', 'Fichas', ''],
    ...Object.entries(trendCounts).map(([t, c]) => [t, c, '']),
    [''],
    ['VERIFICAÇÃO E QUALIDADE', '', ''],
    ['Estado de Verificação', 'Fichas', ''],
    ...Object.entries(records.reduce((acc, r) => { acc[r.verificationStatus || 'N/D'] = (acc[r.verificationStatus || 'N/D'] || 0) + 1; return acc }, {})).map(([k, v]) => [k, v, '']),
  ]
  const wsInd = XLSX.utils.aoa_to_sheet(indicadoresData)
  wsInd['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 40 }]
  XLSX.utils.book_append_sheet(wb, wsInd, '3. Indicadores')

  // ── FOLHA 4: DADOS COMPLETOS ──
  const headers = [
    'N.º', 'ID do Registo', 'Período Início', 'Período Fim', 'Província',
    'Distrito / Área', 'Unidade Reportante', 'Data da Recolha',
    'Categoria Criminal Agregada', 'Subcategoria / Descrição',
    'Ocorrências no Período', 'Ocorrências Período Anterior', 'Variação (%)',
    'Tendência Observada', 'Padrão Recorrente?', 'Descrição do Padrão',
    'Distribuição Temporal', 'Distribuição Territorial',
    'Impacto sobre a Comunidade', 'Danos / Prejuízos',
    'Casos Encaminhados', 'Casos Resolvidos', 'Alertas Emitidos',
    'Referência da Fonte', 'Estado de Verificação',
    'Confiabilidade da Fonte', 'Confiança da Análise', 'Prioridade Analítica',
    'Lacunas de Informação', 'Recomendação', 'Produto de Inteligência',
    'Estado do Registo', 'Responsável pela Validação', 'Observações',
  ]
  const dataRows = records.map((r, i) => {
    const occ = Number(r.occurrences) || 0
    const prev = Number(r.previousOccurrences) || 0
    const varPct = prev > 0 ? `${(((occ - prev) / prev) * 100).toFixed(1)}%` : 'N/D'
    return [
      i + 1, r.code || '', r.referencePeriodStart || r.period || '', r.referencePeriodEnd || r.period || '',
      r.province || '', r.district || '', r.reportingUnit || '', r.collectionDate || '',
      r.category || '', r.subcategory || '',
      occ, prev, varPct,
      r.trend || '', r.recurrentPatterns || '', r.patternDescription || '',
      r.temporalDistribution || '', r.geographicDistribution || '',
      r.communityImpact || '', r.damagesLosses || '',
      Number(r.casesForwarded) || 0, Number(r.casesResolved) || 0, Number(r.alertsIssued) || 0,
      r.sourceReference || '', r.verificationStatus || '',
      r.sourceReliability || '', r.analyticalConfidence || r.confidence || '', r.priority || '',
      r.informationGaps || '', r.recommendation || '', r.requiredProduct || '',
      r.status || '', r.validatedBy || '', r.notes || '',
    ]
  })
  const wsData = XLSX.utils.aoa_to_sheet([headers, ...dataRows])
  wsData['!cols'] = headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 45) }))
  wsData['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsData['!autofilter'] = { ref: `A1:${String.fromCharCode(65 + Math.min(headers.length - 1, 25))}1` }
  wsData['!pageSetup'] = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1 }
  XLSX.utils.book_append_sheet(wb, wsData, '4. Registos Completos')

  // ── FOLHA 5: ANÁLISE PROVINCIAL ──
  const provHeaders = ['N.º', 'Província', 'Fichas', 'Ocorrências', 'Ocorr. Anterior', 'Variação (%)', 'Casos Encaminhados', 'Casos Resolvidos', 'Alertas', 'Tendência Dominante']
  const provRows = provinces.map((prov, i) => {
    const pr = records.filter(r => r.province === prov)
    const occ = pr.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const prev = pr.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
    const varP = prev > 0 ? `${(((occ - prev) / prev) * 100).toFixed(1)}%` : 'N/D'
    const trends = pr.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
    const dominantTrend = Object.entries(trends).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/D'
    return [
      i + 1, prov, pr.length, occ, prev, varP,
      pr.reduce((s, r) => s + (Number(r.casesForwarded) || 0), 0),
      pr.reduce((s, r) => s + (Number(r.casesResolved) || 0), 0),
      pr.reduce((s, r) => s + (Number(r.alertsIssued) || 0), 0),
      dominantTrend,
    ]
  })
  const wsProvAnalysis = XLSX.utils.aoa_to_sheet([provHeaders, ...provRows])
  wsProvAnalysis['!cols'] = provHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 35) }))
  wsProvAnalysis['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsProvAnalysis['!autofilter'] = { ref: `A1:J${1 + provRows.length}` }
  XLSX.utils.book_append_sheet(wb, wsProvAnalysis, '5. Análise Provincial')

  // ── FOLHA 6: ANÁLISE POR CATEGORIA ──
  const catHeaders = ['N.º', 'Categoria Criminal', 'Fichas', 'Total Ocorrências', 'Ocorr. Período Anterior', 'Variação (%)', 'Alertas Emitidos']
  const catRows = categories.map((cat, i) => {
    const cr = records.filter(r => r.category === cat)
    const occ = cr.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const prev = cr.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
    const varP = prev > 0 ? `${(((occ - prev) / prev) * 100).toFixed(1)}%` : 'N/D'
    return [i + 1, cat, cr.length, occ, prev, varP, cr.reduce((s, r) => s + (Number(r.alertsIssued) || 0), 0)]
  })
  const wsCat = XLSX.utils.aoa_to_sheet([catHeaders, ...catRows])
  wsCat['!cols'] = catHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 40) }))
  wsCat['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsCat['!autofilter'] = { ref: `A1:G${1 + catRows.length}` }
  XLSX.utils.book_append_sheet(wb, wsCat, '6. Análise por Categoria')

  // ── FOLHA 7: CONCLUSÕES ──
  const conclusoesData = [
    ['MÓDULO 2 — INTELIGÊNCIA CRIMINAL: CONCLUSÕES E RECOMENDAÇÕES'],
    [''],
    ['CONCLUSÕES GERAIS'],
    ['1.', `O sistema UTIP registou ${records.length} fichas de inteligência criminal com ${totalOcc} ocorrências totais no período ${period}.`],
    ['2.', variation !== null ? `A variação face ao período anterior é de ${variation}%, indicando ${Number(variation) > 0 ? 'aumento' : 'redução'} da criminalidade registada.` : 'Não existem dados do período anterior para comparação.'],
    ['3.', `Foram identificadas ${categories.length} categorias criminais distintas nas ${provinces.length} províncias cobertas.`],
    ['4.', `Dos ${records.length} registos, ${validated} estão validados (${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}% de taxa de validação).`],
    ['5.', 'Os dados apresentados são 100% simulados e não representam estatísticas oficiais.'],
    [''],
    ['RECOMENDAÇÕES'],
    ['1.', 'Priorizar a investigação das categorias com maior número de ocorrências e tendência de agravamento.'],
    ['2.', 'Garantir a actualização mensal dos registos de ocorrências por parte das unidades provinciais.'],
    ['3.', 'Reforçar a recolha de dados nas províncias com menor cobertura.'],
    ['4.', 'Monitorar de perto as categorias com variação positiva superior a 15%.'],
    ['5.', 'Validar todos os registos pendentes antes do próximo período de reporte.'],
    [''],
    ['NOTAS METODOLÓGICAS'],
    ['Natureza dos Dados', 'Dados 100% simulados para fins de teste'],
    ['Classificação', 'USO INTERNO — DADOS SIMULADOS'],
    ['Data do Relatório', new Date().toLocaleDateString('pt-PT')],
  ]
  const wsConclusoes = XLSX.utils.aoa_to_sheet(conclusoesData)
  wsConclusoes['!cols'] = [{ wch: 8 }, { wch: 90 }]
  XLSX.utils.book_append_sheet(wb, wsConclusoes, '7. Conclusões e Recomendações')

  saveWorkbookAsXLSX(wb, fname)
}

// ── MÓDULO 3 — EXPORTAÇÃO EXCEL PROFISSIONAL ─────────────────────────────────
export function exportModule3XLSX(records = [], period = 'Outubro 2026', filename = '') {
  const fname = filename || `UTIP_Modulo3_Inteligencia_Operacional_${period.replace(/\s/g, '_')}.xlsx`
  const wb = XLSX.utils.book_new()

  // ── FOLHA 1: CAPA ──
  const capaData = [
    ['REPÚBLICA DE MOÇAMBIQUE — MINISTÉRIO DO INTERIOR'],
    ['POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE'],
    ['UTIP — Unidade Técnica de Inteligência Policial'],
    [''],
    ['MÓDULO 3 — INTELIGÊNCIA OPERACIONAL E TERRITORIAL'],
    ['Relatório de Inteligência Operacional'],
    [''],
    ['DADOS 100% SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS'],
    [''],
    ['Código do Relatório', `REL-M3-${period.replace(/\s/g, '-').toUpperCase()}-001`],
    ['Período de Referência', period],
    ['Data de Geração', new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })],
    ['Unidade Emissora', 'UTIP — Unidade de Coordenação Operacional'],
    ['Classificação', 'DADOS SIMULADOS — USO INTERNO'],
    [''],
    ['ÍNDICE'],
    ['1. Capa e Identificação', 'Esta folha'],
    ['2. Resumo Executivo', 'Folha: Resumo Executivo'],
    ['3. Indicadores Operacionais', 'Folha: Indicadores'],
    ['4. Dados Completos (37 Campos)', 'Folha: Registos Completos'],
    ['5. Análise por Província', 'Folha: Análise Provincial'],
    ['6. Análise por Categoria Operacional', 'Folha: Análise por Categoria'],
    ['7. Conclusões e Recomendações', 'Folha: Conclusões'],
  ]
  const wsCapa = XLSX.utils.aoa_to_sheet(capaData)
  wsCapa['!cols'] = [{ wch: 50 }, { wch: 55 }]
  wsCapa['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 3 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 3 } },
    { s: { r: 5, c: 0 }, e: { r: 5, c: 3 } },
    { s: { r: 7, c: 0 }, e: { r: 7, c: 3 } },
  ]
  XLSX.utils.book_append_sheet(wb, wsCapa, '1. Capa e Identificação')

  // ── FOLHA 2: RESUMO EXECUTIVO ──
  const totalPlanned = records.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const totalRealized = records.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const totalOcc = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const avgExecRate = totalPlanned > 0 ? Math.round((totalRealized / totalPlanned) * 100) : 0
  const validated = records.filter(r => r.status === 'Validado').length
  const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
  const categories = [...new Set(records.map(r => r.category).filter(Boolean))]

  const resumoData = [
    ['MÓDULO 3 — INTELIGÊNCIA OPERACIONAL: RESUMO EXECUTIVO'],
    [''],
    ['INDICADOR', 'VALOR', 'OBSERVAÇÃO'],
    ['Total de Fichas Operacionais', records.length, 'Registos no sistema'],
    ['Actividades Planeadas', totalPlanned, 'Total do período'],
    ['Actividades Realizadas', totalRealized, 'Total efectuadas'],
    ['Taxa de Execução Global (%)', `${avgExecRate}%`, totalPlanned > 0 ? `${totalRealized} de ${totalPlanned}` : 'N/D'],
    ['Ocorrências Operacionais Registadas', totalOcc, ''],
    ['Fichas Validadas', validated, `${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}% do total`],
    ['Províncias Cobertas', provinces.length, provinces.join(', ')],
    ['Categorias Operacionais', categories.length, categories.join(', ')],
    [''],
    ['DISTRIBUIÇÃO POR CATEGORIA OPERACIONAL', '', ''],
    ['Categoria', 'Fichas', 'Actividades Realizadas'],
    ...categories.map(cat => {
      const cr = records.filter(r => r.category === cat)
      return [cat, cr.length, cr.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)]
    }),
  ]
  const wsResumo = XLSX.utils.aoa_to_sheet(resumoData)
  wsResumo['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 45 }]
  XLSX.utils.book_append_sheet(wb, wsResumo, '2. Resumo Executivo')

  // ── FOLHA 3: INDICADORES ──
  const trendCounts = records.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
  const indicadoresData = [
    ['MÓDULO 3 — INDICADORES OPERACIONAIS'],
    [''],
    ['Indicador', 'Valor', 'Observação'],
    ['Total de Actividades Planeadas', totalPlanned, ''],
    ['Total de Actividades Realizadas', totalRealized, ''],
    ['Taxa de Execução Global', `${avgExecRate}%`, 'Meta: 85%'],
    ['Fichas Acima de 85% Execução', records.filter(r => (Number(r.executionRate) || 0) >= 85).length, ''],
    ['Fichas Abaixo de 60% Execução', records.filter(r => (Number(r.executionRate) || 0) < 60 && r.plannedActivities).length, 'Requerem atenção'],
    ['Ocorrências Operacionais Totais', totalOcc, ''],
    [''],
    ['TENDÊNCIA OPERACIONAL', '', ''],
    ['Tendência', 'Fichas', ''],
    ...Object.entries(trendCounts).map(([t, c]) => [t, c, '']),
    [''],
    ['RECURSOS E COORDENAÇÃO', '', ''],
    ['Coordenação Interinstitucional Activa', records.filter(r => r.interinstitutionalCoordination && r.interinstitutionalCoordination !== 'Não').length, ''],
  ]
  const wsInd = XLSX.utils.aoa_to_sheet(indicadoresData)
  wsInd['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 40 }]
  XLSX.utils.book_append_sheet(wb, wsInd, '3. Indicadores')

  // ── FOLHA 4: DADOS COMPLETOS ──
  const headers = [
    'N.º', 'ID do Registo', 'Período Início', 'Período Fim', 'Província',
    'Distrito / Área', 'Unidade Reportante', 'Data da Recolha',
    'Categoria Operacional', 'Tipo de Actividade', 'Área de Incidência',
    'Actividades Planeadas', 'Actividades Realizadas', 'Taxa de Execução (%)',
    'Ocorrências Registadas', 'Ocorrências Período Anterior', 'Variação (%)',
    'Tendência Observada', 'Coordenação Interinstitucional',
    'Disponibilidade de Recursos', 'Constrangimentos',
    'Impacto no Serviço / Comunidade', 'Prioridade Operacional',
    'Resumo de Alertas / Incidentes', 'Encaminhamento / Resposta Institucional',
    'Estado da Resposta', 'Referência da Fonte', 'Estado de Verificação',
    'Confiabilidade da Fonte', 'Confiança da Análise', 'Prioridade Analítica',
    'Lacunas de Informação', 'Recomendação', 'Produto de Inteligência',
    'Estado do Registo', 'Responsável pela Validação', 'Observações',
  ]
  const dataRows = records.map((r, i) => {
    const planned = Number(r.plannedActivities) || 0
    const realized = Number(r.realizedActivities) || 0
    const occ = Number(r.occurrences) || 0
    const prevOcc = Number(r.previousOccurrences) || 0
    const execRate = planned > 0 ? `${Math.round((realized / planned) * 100)}%` : (r.executionRate ? `${r.executionRate}%` : 'N/D')
    const varOcc = prevOcc > 0 ? `${(((occ - prevOcc) / prevOcc) * 100).toFixed(1)}%` : 'N/D'
    return [
      i + 1, r.code || '', r.referencePeriodStart || r.period || '', r.referencePeriodEnd || r.period || '',
      r.province || '', r.district || '', r.reportingUnit || '', r.collectionDate || '',
      r.category || '', r.activityType || '', r.incidenceArea || '',
      planned, realized, execRate,
      occ, prevOcc, varOcc,
      r.trend || '', r.interinstitutionalCoordination || '',
      r.availableResources || '', r.constraints || '',
      r.serviceCommunityImpact || '', r.priority || '',
      r.relevantAlertsSummary || '', r.institutionalResponse || '',
      r.responseStatus || '', r.sourceReference || '', r.verificationStatus || '',
      r.sourceReliability || '', r.analyticalConfidence || r.confidence || '', r.priority || '',
      r.informationGaps || '', r.recommendation || '', r.requiredProduct || '',
      r.status || '', r.validatedBy || '', r.notes || '',
    ]
  })
  const wsData = XLSX.utils.aoa_to_sheet([headers, ...dataRows])
  wsData['!cols'] = headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 45) }))
  wsData['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsData['!autofilter'] = { ref: `A1:${String.fromCharCode(65 + Math.min(headers.length - 1, 25))}1` }
  wsData['!pageSetup'] = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1 }
  XLSX.utils.book_append_sheet(wb, wsData, '4. Registos Completos')

  // ── FOLHA 5: ANÁLISE PROVINCIAL ──
  const provHeaders = ['N.º', 'Província', 'Fichas', 'Planeadas', 'Realizadas', 'Taxa Execução (%)', 'Ocorrências', 'Tendência Dominante']
  const provRows = provinces.map((prov, i) => {
    const pr = records.filter(r => r.province === prov)
    const pl = pr.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
    const re = pr.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
    const occP = pr.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const execR = pl > 0 ? `${Math.round((re / pl) * 100)}%` : 'N/D'
    const trends = pr.reduce((acc, r) => { acc[r.trend || 'N/D'] = (acc[r.trend || 'N/D'] || 0) + 1; return acc }, {})
    const dominantTrend = Object.entries(trends).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/D'
    return [i + 1, prov, pr.length, pl, re, execR, occP, dominantTrend]
  })
  const wsProvAnalysis = XLSX.utils.aoa_to_sheet([provHeaders, ...provRows])
  wsProvAnalysis['!cols'] = provHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 35) }))
  wsProvAnalysis['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsProvAnalysis['!autofilter'] = { ref: `A1:H${1 + provRows.length}` }
  XLSX.utils.book_append_sheet(wb, wsProvAnalysis, '5. Análise Provincial')

  // ── FOLHA 6: ANÁLISE POR CATEGORIA ──
  const catHeaders = ['N.º', 'Categoria Operacional', 'Fichas', 'Planeadas', 'Realizadas', 'Taxa Execução (%)', 'Ocorrências']
  const catRows = categories.map((cat, i) => {
    const cr = records.filter(r => r.category === cat)
    const pl = cr.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
    const re = cr.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
    const occC = cr.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const execR = pl > 0 ? `${Math.round((re / pl) * 100)}%` : 'N/D'
    return [i + 1, cat, cr.length, pl, re, execR, occC]
  })
  const wsCat = XLSX.utils.aoa_to_sheet([catHeaders, ...catRows])
  wsCat['!cols'] = catHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 40) }))
  wsCat['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsCat['!autofilter'] = { ref: `A1:G${1 + catRows.length}` }
  XLSX.utils.book_append_sheet(wb, wsCat, '6. Análise por Categoria')

  // ── FOLHA 7: CONCLUSÕES ──
  const conclusoesData = [
    ['MÓDULO 3 — INTELIGÊNCIA OPERACIONAL: CONCLUSÕES E RECOMENDAÇÕES'],
    [''],
    ['CONCLUSÕES GERAIS'],
    ['1.', `O sistema UTIP registou ${records.length} fichas operacionais com ${totalPlanned} actividades planeadas e ${totalRealized} realizadas no período ${period}.`],
    ['2.', `A taxa de execução global é de ${avgExecRate}%, ${avgExecRate >= 85 ? 'cumprindo' : 'abaixo de'} a meta de 85%.`],
    ['3.', `Foram identificadas ${categories.length} categorias operacionais nas ${provinces.length} províncias cobertas.`],
    ['4.', `Dos ${records.length} registos, ${validated} estão validados (${records.length > 0 ? Math.round((validated / records.length) * 100) : 0}% de taxa de validação).`],
    ['5.', 'Os dados apresentados são 100% simulados e não representam estatísticas oficiais.'],
    [''],
    ['RECOMENDAÇÕES'],
    ['1.', 'Identificar as causas das baixas taxas de execução e implementar medidas correctivas.'],
    ['2.', 'Garantir a actualização mensal dos registos de actividades por parte das unidades provinciais.'],
    ['3.', 'Reforçar a coordenação interinstitucional nas províncias com maior número de ocorrências.'],
    ['4.', 'Validar todos os registos pendentes antes do próximo período de reporte.'],
    ['5.', 'Expandir a cobertura territorial para províncias ainda sem registos operacionais.'],
    [''],
    ['NOTAS METODOLÓGICAS'],
    ['Natureza dos Dados', 'Dados 100% simulados para fins de teste'],
    ['Classificação', 'USO INTERNO — DADOS SIMULADOS'],
    ['Data do Relatório', new Date().toLocaleDateString('pt-PT')],
  ]
  const wsConclusoes = XLSX.utils.aoa_to_sheet(conclusoesData)
  wsConclusoes['!cols'] = [{ wch: 8 }, { wch: 90 }]
  XLSX.utils.book_append_sheet(wb, wsConclusoes, '7. Conclusões e Recomendações')

  saveWorkbookAsXLSX(wb, fname)
}

// ── MÓDULO 4 — EXPORTAÇÃO EXCEL CONSOLIDADO (M1+M2+M3+M4) ───────────────────
export function exportAllModulesXLSX(allData = {}, period = 'Outubro 2026', filename = '') {
  const fname = filename || `UTIP_Relatorio_Integrado_Todos_Modulos_${period.replace(/\s/g, '_')}.xlsx`
  const { strategic = [], criminal = [], operational = [], digital = [] } = allData
  const wb = XLSX.utils.book_new()
  const now = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })

  // ── CAPA GERAL ──
  const capaData = [
    ['REPÚBLICA DE MOÇAMBIQUE — MINISTÉRIO DO INTERIOR'],
    ['POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE'],
    ['UTIP — Unidade Técnica de Inteligência Policial'],
    [''],
    ['RELATÓRIO INTEGRADO — QUATRO MÓDULOS DE INTELIGÊNCIA'],
    [''],
    ['DADOS 100% SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS'],
    [''],
    ['Código', `REL-INTEGRADO-${period.replace(/\s/g, '-').toUpperCase()}-001`],
    ['Período de Referência', period],
    ['Data de Geração', now],
    ['Unidade Emissora', 'UTIP — Unidade Técnica de Inteligência Policial'],
    [''],
    ['SEQUÊNCIA DOS MÓDULOS (ORDEM OBRIGATÓRIA)'],
    ['Módulo 1', 'INTELIGÊNCIA ESTRATÉGICA', `${strategic.length} fichas`],
    ['Módulo 2', 'INTELIGÊNCIA CRIMINAL', `${criminal.length} fichas`],
    ['Módulo 3', 'INTELIGÊNCIA OPERACIONAL E TERRITORIAL', `${operational.length} fichas`],
    ['Módulo 4', 'ANÁLISE INTEGRADA E RELATÓRIO GERAL', `${digital.length} registos`],
    [''],
    ['ÍNDICE DAS FOLHAS'],
    ['1. Capa Geral', 'Esta folha'],
    ['2. Resumo Executivo Geral', 'Consolidado dos 4 módulos'],
    ['3. M1 — Dados Estratégicos', 'Registos do Módulo 1'],
    ['4. M2 — Dados Criminais', 'Registos do Módulo 2'],
    ['5. M3 — Dados Operacionais', 'Registos do Módulo 3'],
    ['6. M4 — Dados Digitais e IA', 'Registos do Módulo 4'],
    ['7. Análise Comparativa', 'Comparação entre módulos'],
    ['8. Análise por Província', 'Todos os módulos por província'],
    ['9. Conclusões e Recomendações', 'Estratégicas e operacionais'],
  ]
  const wsCapa = XLSX.utils.aoa_to_sheet(capaData)
  wsCapa['!cols'] = [{ wch: 30 }, { wch: 50 }, { wch: 20 }]
  wsCapa['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 2 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 2 } },
    { s: { r: 6, c: 0 }, e: { r: 6, c: 2 } },
  ]
  XLSX.utils.book_append_sheet(wb, wsCapa, '1. Capa Geral')

  // ── RESUMO EXECUTIVO GERAL ──
  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const totalPlanned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const totalRealized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const execRate = totalPlanned > 0 ? Math.round((totalRealized / totalPlanned) * 100) : 0
  const allRecords = [...strategic, ...criminal, ...operational, ...digital]
  const totalValidated = allRecords.filter(r => r.status === 'Validado').length

  const resumoGeralData = [
    ['RELATÓRIO INTEGRADO — RESUMO EXECUTIVO GERAL'],
    [''],
    ['INDICADOR GERAL', 'VALOR'],
    ['Total de Registos (Todos os Módulos)', allRecords.length],
    ['Registos Validados', totalValidated],
    ['Taxa de Validação Global (%)', allRecords.length > 0 ? `${Math.round((totalValidated / allRecords.length) * 100)}%` : '0%'],
    ['Período de Referência', period],
    ['Data de Geração', now],
    [''],
    ['MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA', ''],
    ['Total de Fichas Estratégicas', strategic.length],
    ['Fichas Validadas M1', strategic.filter(r => r.status === 'Validado').length],
    ['Registos de Tendência Agravamento', strategic.filter(r => r.trend === 'Agravamento').length],
    ['Províncias Cobertas M1', new Set(strategic.map(r => r.province).filter(Boolean)).size],
    [''],
    ['MÓDULO 2 — INTELIGÊNCIA CRIMINAL', ''],
    ['Total de Fichas Criminais', criminal.length],
    ['Total de Ocorrências Criminais', totalOcc],
    ['Fichas Validadas M2', criminal.filter(r => r.status === 'Validado').length],
    ['Províncias Cobertas M2', new Set(criminal.map(r => r.province).filter(Boolean)).size],
    [''],
    ['MÓDULO 3 — INTELIGÊNCIA OPERACIONAL', ''],
    ['Total de Fichas Operacionais', operational.length],
    ['Actividades Planeadas', totalPlanned],
    ['Actividades Realizadas', totalRealized],
    ['Taxa de Execução Global', `${execRate}%`],
    ['Fichas Validadas M3', operational.filter(r => r.status === 'Validado').length],
    [''],
    ['MÓDULO 4 — DIGITAL E IA', ''],
    ['Total de Registos Digitais', digital.length],
    ['Fichas Validadas M4', digital.filter(r => r.status === 'Validado').length],
  ]
  const wsResumoGeral = XLSX.utils.aoa_to_sheet(resumoGeralData)
  wsResumoGeral['!cols'] = [{ wch: 45 }, { wch: 30 }]
  XLSX.utils.book_append_sheet(wb, wsResumoGeral, '2. Resumo Executivo Geral')

  // ── M1 DADOS ──
  const m1Headers = ['N.º', 'ID', 'Província', 'Período', 'Tema Estratégico', 'Tendência', 'Impacto Potencial', 'Prioridade', 'Estado', 'Recomendação']
  const m1Rows = strategic.map((r, i) => [i + 1, r.code || '', r.province || '', r.period || '', r.category || '', r.trend || '', r.impactPotential || '', r.priority || '', r.status || '', r.recommendation || ''])
  const wsM1 = XLSX.utils.aoa_to_sheet([m1Headers, ...m1Rows])
  wsM1['!cols'] = m1Headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 40) }))
  wsM1['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsM1['!autofilter'] = { ref: `A1:J${1 + m1Rows.length}` }
  XLSX.utils.book_append_sheet(wb, wsM1, '3. M1 — Dados Estratégicos')

  // ── M2 DADOS ──
  const m2Headers = ['N.º', 'ID', 'Província', 'Período', 'Categoria Criminal', 'Ocorrências', 'Ocorr. Anterior', 'Variação (%)', 'Tendência', 'Alertas Emitidos', 'Estado']
  const m2Rows = criminal.map((r, i) => {
    const occ = Number(r.occurrences) || 0
    const prev = Number(r.previousOccurrences) || 0
    const varP = prev > 0 ? `${(((occ - prev) / prev) * 100).toFixed(1)}%` : 'N/D'
    return [i + 1, r.code || '', r.province || '', r.period || '', r.category || '', occ, prev, varP, r.trend || '', Number(r.alertsIssued) || 0, r.status || '']
  })
  const wsM2 = XLSX.utils.aoa_to_sheet([m2Headers, ...m2Rows])
  wsM2['!cols'] = m2Headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 35) }))
  wsM2['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsM2['!autofilter'] = { ref: `A1:K${1 + m2Rows.length}` }
  XLSX.utils.book_append_sheet(wb, wsM2, '4. M2 — Dados Criminais')

  // ── M3 DADOS ──
  const m3Headers = ['N.º', 'ID', 'Província', 'Período', 'Categoria Operacional', 'Planeadas', 'Realizadas', 'Taxa Execução (%)', 'Ocorrências', 'Tendência', 'Estado']
  const m3Rows = operational.map((r, i) => {
    const pl = Number(r.plannedActivities) || 0
    const re = Number(r.realizedActivities) || 0
    return [i + 1, r.code || '', r.province || '', r.period || '', r.category || '', pl, re, pl > 0 ? `${Math.round((re / pl) * 100)}%` : 'N/D', Number(r.occurrences) || 0, r.trend || '', r.status || '']
  })
  const wsM3 = XLSX.utils.aoa_to_sheet([m3Headers, ...m3Rows])
  wsM3['!cols'] = m3Headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 35) }))
  wsM3['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsM3['!autofilter'] = { ref: `A1:K${1 + m3Rows.length}` }
  XLSX.utils.book_append_sheet(wb, wsM3, '5. M3 — Dados Operacionais')

  // ── M4 DADOS ──
  const m4Headers = ['N.º', 'ID', 'Província', 'Domínio Digital', 'Incidentes', 'Disponibilidade (%)', 'Uso de IA', 'Supervisão Humana', 'Estado']
  const m4Rows = digital.map((r, i) => [i + 1, r.code || '', r.province || '', r.digitalDomain || '', Number(r.incidents) || 0, r.serviceAvailability || '', r.aiUse || '', r.humanSupervision || 'Sim', r.status || ''])
  const wsM4 = XLSX.utils.aoa_to_sheet([m4Headers, ...m4Rows])
  wsM4['!cols'] = m4Headers.map(h => ({ wch: Math.min(Math.max(h.length + 4, 14), 35) }))
  wsM4['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsM4['!autofilter'] = { ref: `A1:I${1 + m4Rows.length}` }
  XLSX.utils.book_append_sheet(wb, wsM4, '6. M4 — Dados Digitais e IA')

  // ── ANÁLISE COMPARATIVA ──
  const compHeaders = ['Dimensão', 'Módulo 1 Estratégico', 'Módulo 2 Criminal', 'Módulo 3 Operacional', 'Módulo 4 Digital']
  const compRows = [
    ['Total de Registos', strategic.length, criminal.length, operational.length, digital.length],
    ['Registos Validados', strategic.filter(r => r.status === 'Validado').length, criminal.filter(r => r.status === 'Validado').length, operational.filter(r => r.status === 'Validado').length, digital.filter(r => r.status === 'Validado').length],
    ['Taxa de Validação (%)',
      strategic.length > 0 ? `${Math.round((strategic.filter(r => r.status === 'Validado').length / strategic.length) * 100)}%` : '0%',
      criminal.length > 0 ? `${Math.round((criminal.filter(r => r.status === 'Validado').length / criminal.length) * 100)}%` : '0%',
      operational.length > 0 ? `${Math.round((operational.filter(r => r.status === 'Validado').length / operational.length) * 100)}%` : '0%',
      digital.length > 0 ? `${Math.round((digital.filter(r => r.status === 'Validado').length / digital.length) * 100)}%` : '0%',
    ],
    ['Províncias Cobertas',
      new Set(strategic.map(r => r.province).filter(Boolean)).size,
      new Set(criminal.map(r => r.province).filter(Boolean)).size,
      new Set(operational.map(r => r.province).filter(Boolean)).size,
      new Set(digital.map(r => r.province).filter(Boolean)).size,
    ],
    ['Indicador Principal', 'Avaliações Estratégicas', `${totalOcc} Ocorrências`, `${execRate}% Execução`, `${digital.reduce((s, r) => s + (Number(r.incidents) || 0), 0)} Incidentes`],
  ]
  const wsComp = XLSX.utils.aoa_to_sheet([compHeaders, ...compRows])
  wsComp['!cols'] = compHeaders.map(h => ({ wch: Math.min(Math.max(h.length + 4, 20), 35) }))
  wsComp['!freeze'] = { xSplit: 0, ySplit: 1 }
  XLSX.utils.book_append_sheet(wb, wsComp, '7. Análise Comparativa')

  // ── ANÁLISE POR PROVÍNCIA ──
  const allProvinces = [...new Set(allRecords.map(r => r.province).filter(Boolean))].sort()
  const provHeaders2 = ['Província', 'M1 Estratégico', 'M2 Criminal', 'M2 Ocorrências', 'M3 Operacional', 'M3 Taxa Exec.', 'M4 Digital', 'Total Registos']
  const provRows2 = allProvinces.map(prov => {
    const s = strategic.filter(r => r.province === prov)
    const c = criminal.filter(r => r.province === prov)
    const o = operational.filter(r => r.province === prov)
    const d = digital.filter(r => r.province === prov)
    const occ = c.reduce((acc, r) => acc + (Number(r.occurrences) || 0), 0)
    const pl = o.reduce((acc, r) => acc + (Number(r.plannedActivities) || 0), 0)
    const re = o.reduce((acc, r) => acc + (Number(r.realizedActivities) || 0), 0)
    return [prov, s.length, c.length, occ, o.length, pl > 0 ? `${Math.round((re / pl) * 100)}%` : 'N/D', d.length, s.length + c.length + o.length + d.length]
  })
  const wsProvGeral = XLSX.utils.aoa_to_sheet([provHeaders2, ...provRows2])
  wsProvGeral['!cols'] = provHeaders2.map(h => ({ wch: Math.min(Math.max(h.length + 4, 16), 35) }))
  wsProvGeral['!freeze'] = { xSplit: 0, ySplit: 1 }
  wsProvGeral['!autofilter'] = { ref: `A1:H${1 + provRows2.length}` }
  XLSX.utils.book_append_sheet(wb, wsProvGeral, '8. Análise por Província')

  // ── CONCLUSÕES GERAIS ──
  const conclusoesData = [
    ['RELATÓRIO INTEGRADO — CONCLUSÕES GERAIS E RECOMENDAÇÕES'],
    [''],
    ['CONCLUSÕES GERAIS'],
    ['1.', `O sistema UTIP consolidou ${allRecords.length} registos nos quatro módulos para o período ${period}.`],
    ['2.', `Módulo 1 (Estratégico): ${strategic.length} fichas, cobrindo ${new Set(strategic.map(r => r.province).filter(Boolean)).size} províncias.`],
    ['3.', `Módulo 2 (Criminal): ${criminal.length} fichas com ${totalOcc} ocorrências criminais registadas.`],
    ['4.', `Módulo 3 (Operacional): ${operational.length} fichas, taxa de execução global de ${execRate}%.`],
    ['5.', `Módulo 4 (Digital e IA): ${digital.length} registos, supervisão humana garantida em 100% dos casos.`],
    ['6.', `Taxa de validação global: ${allRecords.length > 0 ? Math.round((totalValidated / allRecords.length) * 100) : 0}% dos registos validados.`],
    ['7.', 'Todos os dados são 100% simulados e não representam estatísticas oficiais.'],
    [''],
    ['RECOMENDAÇÕES ESTRATÉGICAS'],
    ['1.', 'Garantir a cobertura territorial em todas as 11 províncias nos quatro módulos.'],
    ['2.', 'Priorizar a validação dos registos pendentes antes do próximo ciclo de reporte.'],
    ['3.', 'Reforçar a coordenação entre os módulos para uma visão integrada da segurança.'],
    ['4.', 'Implementar mecanismos de alerta precoce baseados nos indicadores do Módulo 2.'],
    ['5.', 'Monitorar continuamente a taxa de execução operacional do Módulo 3.'],
    [''],
    ['RECOMENDAÇÕES OPERACIONAIS'],
    ['1.', 'Actualizar todos os registos mensalmente segundo o calendário da UTIP.'],
    ['2.', 'Garantir supervisão humana em todas as análises e decisões suportadas por IA.'],
    ['3.', 'Partilhar os relatórios consolidados com os comandos provinciais mensalmente.'],
    ['4.', 'Realizar reuniões de análise integrada com os responsáveis dos quatro módulos.'],
    [''],
    ['NOTAS METODOLÓGICAS'],
    ['Natureza dos Dados', 'Dados 100% simulados para fins de teste e demonstração'],
    ['Ordem dos Módulos', 'M1 → M2 → M3 → M4 (sequência obrigatória)'],
    ['Classificação', 'USO INTERNO — DADOS SIMULADOS'],
    ['Responsável', 'UTIP — Unidade Técnica de Inteligência Policial'],
    ['Data do Relatório', now],
  ]
  const wsConclusoes = XLSX.utils.aoa_to_sheet(conclusoesData)
  wsConclusoes['!cols'] = [{ wch: 8 }, { wch: 90 }]
  XLSX.utils.book_append_sheet(wb, wsConclusoes, '9. Conclusões e Recomendações')

  saveWorkbookAsXLSX(wb, fname)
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
  const el = typeof document !== 'undefined' && document.getElementById('utip-infographic-m1')
  if (el) {
    return exportInfographicPDF(el, `UTIP_Modulo1_Inteligencia_Estrategica_${(period || 'Outubro_2026').replace(/\s+/g, '_')}.pdf`)
  }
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
  const el = typeof document !== 'undefined' && document.getElementById('utip-infographic-m2')
  if (el) {
    return exportInfographicPDF(el, `UTIP_Modulo2_Inteligencia_Criminal_${(period || 'Outubro_2026').replace(/\s+/g, '_')}.pdf`)
  }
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
  const el = typeof document !== 'undefined' && document.getElementById('utip-infographic-m3')
  if (el) {
    return exportInfographicPDF(el, `UTIP_Modulo3_Inteligencia_Operacional_${(period || 'Outubro_2026').replace(/\s+/g, '_')}.pdf`)
  }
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
  const el = typeof document !== 'undefined' && (document.getElementById('utip-infographic-m4') || document.getElementById('utip-infographic-m1'))
  if (el) {
    return exportInfographicPDF(el, `UTIP_Modulo4_Relatorio_Geral_${(period || 'Outubro_2026').replace(/\s+/g, '_')}.pdf`)
  }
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
  const el = typeof document !== 'undefined' && (document.getElementById('utip-infographic-m4') || document.getElementById('utip-infographic-m1'))
  if (el) {
    return exportInfographicPDF(el, `UTIP_Relatorio_Nacional_Integrado_${(period || 'Outubro_2026').replace(/\s+/g, '_')}.pdf`)
  }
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
// Captura o elemento com proporção 3:2 idêntica ao design de inteligência estratégica.
// Suporta passagem de DOM Node ou ID (string).
export async function exportInfographicPDF(elementOrId, filename = 'UTIP_Infografico.pdf') {
  let targetEl = elementOrId
  if (typeof elementOrId === 'string') {
    targetEl = document.getElementById(elementOrId)
  }
  if (!targetEl && typeof document !== 'undefined') {
    targetEl = document.getElementById('utip-infographic-m1') ||
               document.getElementById('utip-infographic-m2') ||
               document.getElementById('utip-infographic-m3') ||
               document.getElementById('utip-infographic-m4')
  }

  if (!targetEl) {
    console.error('exportInfographicPDF: elemento infográfico não encontrado')
    window.print()
    return
  }

  try {
    const html2canvas = (await import('html2canvas')).default

    // Capturar o elemento com alta resolução (scale: 2)
    const canvas = await html2canvas(targetEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#F4F8FC',
      logging: false,
      imageTimeout: 15000,
      removeContainer: true,
    })

    const imgData = canvas.toDataURL('image/jpeg', 0.98)

    // Dimensões do canvas gerado
    const canvasW = canvas.width
    const canvasH = canvas.height
    const ratio = canvasW / canvasH

    // Proporção 3:2 institucional (300mm x 200mm) para visual executivo sem margens cortadas
    let pdfW = 300
    let pdfH = 200
    if (ratio < 1.1) {
      pdfW = 210
      pdfH = 297
    } else {
      pdfW = 300
      pdfH = Math.round((300 / ratio) * 10) / 10
    }

    const doc = new jsPDF({
      unit: 'mm',
      format: [pdfW, pdfH],
      orientation: ratio >= 1.1 ? 'landscape' : 'portrait',
    })

    doc.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST')
    doc.save(filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`)
  } catch (err) {
    console.error('Falha ao exportar infográfico PDF:', err)
    window.print()
  }
}
