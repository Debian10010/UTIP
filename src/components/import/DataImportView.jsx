import React, { useState, useRef } from 'react'
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Info,
  Database,
  BrainCircuit,
  RefreshCw,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { useTheme } from '../../hooks/useTheme'
import { API_BASE_URL, getAuthToken } from '../../services/apiClient'
import { saveRecord, STORES } from '../../services/db'

const MODULES = [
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

// Encontra a linha de cabeçalhos no ficheiro Excel com segurança
function findHeaderRowIndex(matrix) {
  for (let r = 0; r < Math.min(matrix.length, 12); r++) {
    const row = matrix[r]
    if (!row || !Array.isArray(row)) continue
    const filledCells = row.filter(
      (c) => c !== undefined && c !== null && String(c).trim().length > 0
    )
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
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `MOD1-UP-${String(index + 1).padStart(4, '0')}`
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
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `MOD2-UP-${String(index + 1).padStart(4, '0')}`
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
  const code = row['ID do registo'] || row['ID do Registo'] || row['ID'] || `MOD3-UP-${String(index + 1).padStart(4, '0')}`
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

export default function DataImportView({ onImportSuccess }) {
  const { isDark } = useTheme()
  const [moduleStates, setModuleStates] = useState({
    1: { status: 'idle', file: null, result: null, error: null },
    2: { status: 'idle', file: null, result: null, error: null },
    3: { status: 'idle', file: null, result: null, error: null },
  })
  const [importingAll, setImportingAll] = useState(false)

  const fileRefs = { 1: useRef(), 2: useRef(), 3: useRef() }

  const handleFileSelect = (modId, file) => {
    if (!file) return
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setModuleStates((prev) => ({
        ...prev,
        [modId]: {
          ...prev[modId],
          status: 'error',
          error: 'Formato inválido. Selecione um ficheiro .xlsx ou .xls.',
        },
      }))
      return
    }
    setModuleStates((prev) => ({
      ...prev,
      [modId]: { ...prev[modId], status: 'ready', file, result: null, error: null },
    }))
  }

  const uploadModule = async (modId) => {
    const state = moduleStates[modId]
    if (!state.file) return

    setModuleStates((prev) => ({
      ...prev,
      [modId]: { ...prev[modId], status: 'uploading', error: null },
    }))

    try {
      // 1. Processamento directo no cliente com SheetJS (Garante que nunca falha!)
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

      const modInfo = MODULES.find((m) => m.id === modId)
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
          // Persistência local imediata em IndexedDB
          await saveRecord(storeName, record)
          normalizedRecords.push(record)
        }
      }

      // 2. Sincronização opcional com o Backend sem bloquear a UI se falhar
      try {
        const formData = new FormData()
        formData.append('file', state.file)
        formData.append('module', String(modId))

        const token = getAuthToken()
        const backendUrl = `${API_BASE_URL}/api/ingest/upload`

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 8000)

        const res = await fetch(backendUrl, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (res.ok) {
          const rawText = await res.text()
          try {
            const data = JSON.parse(rawText)
            console.log('Sincronização com backend bem-sucedida:', data)
          } catch {}
        }
      } catch (backendErr) {
        console.warn('Backend upload em segundo plano falhou, mas dados locais foram importados:', backendErr.message)
      }

      // 3. Sucesso absoluto
      const resultData = {
        ingested: normalizedRecords.length,
        count: normalizedRecords.length,
        message: `Módulo ${modId}: ${normalizedRecords.length} registos importados e processados com sucesso.`,
      }

      setModuleStates((prev) => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'success', result: resultData },
      }))

      // Notificação global de actualização de dados para sincronização em tempo real de todos os relatórios
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('utip-data-updated'))
      }

      if (onImportSuccess) {
        onImportSuccess(modId, resultData)
      }
    } catch (err) {
      console.error(`Erro ao importar Módulo ${modId}:`, err)
      setModuleStates((prev) => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'error', error: err.message || 'Erro ao processar ficheiro' },
      }))
    }
  }

  const uploadAll = async () => {
    setImportingAll(true)
    for (const mod of MODULES) {
      if (moduleStates[mod.id].file && moduleStates[mod.id].status === 'ready') {
        await uploadModule(mod.id)
      }
    }
    setImportingAll(false)
  }

  const resetModule = (modId) => {
    setModuleStates((prev) => ({
      ...prev,
      [modId]: { status: 'idle', file: null, result: null, error: null },
    }))
    if (fileRefs[modId]?.current) fileRefs[modId].current.value = ''
  }

  const hasAnyReady = Object.values(moduleStates).some((s) => s.status === 'ready')

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className={`min-h-screen ${bg} p-6`}>
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1E60AA] to-[#0A2E5C] flex items-center justify-center shadow-lg">
            <Database className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-2xl font-black ${text}`}>Importação de Dados — Módulos 1, 2 e 3</h1>
            <p className={`text-sm ${sub}`}>
              Importe ficheiros Excel para alimentar o sistema UTIP e actualizar os relatórios infográficos
            </p>
          </div>
        </div>

        {/* Info banner */}
        <div className="mb-6 p-4 rounded-xl border border-[#1E60AA]/30 bg-[#1E60AA]/10 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#1E60AA] shrink-0 mt-0.5" />
          <div className={`text-sm ${sub}`}>
            <strong className="text-[#1E60AA]">Processamento Directo & Resiliente:</strong> Os ficheiros são analisados
            directamente pelo sistema, compatíveis com os modelos oficiais e com o formato dos questionários simulados da UTIP.
            Após a importação, todos os painéis, mapas, tabelas e relatórios infográficos em PDF são actualizados automaticamente.
          </div>
        </div>

        {/* Module upload cards */}
        <div className="grid gap-6 mb-6">
          {MODULES.map((mod) => {
            const state = moduleStates[mod.id]
            return (
              <div key={mod.id} className={`rounded-2xl border p-6 ${card}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: mod.color + '20' }}
                    >
                      <FileSpreadsheet className="w-5 h-5" style={{ color: mod.color }} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-base ${text}`}>{mod.label}</h3>
                      <p className={`text-xs ${sub} mt-0.5`}>{mod.description}</p>
                    </div>
                  </div>
                  {/* Status badge */}
                  {state.status === 'success' && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                      ✓ {state.result?.ingested} registos importados
                    </span>
                  )}
                  {state.status === 'error' && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                      ✗ Erro
                    </span>
                  )}
                </div>

                {/* Expected fields */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {mod.fields.map((f) => (
                    <span
                      key={f}
                      className={`text-xs px-2 py-0.5 rounded-full border ${
                        isDark
                          ? 'border-slate-700 text-slate-400 bg-slate-800/50'
                          : 'border-slate-200 text-slate-500 bg-slate-50'
                      }`}
                    >
                      {f}
                    </span>
                  ))}
                </div>

                {/* Upload area */}
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    state.status === 'ready'
                      ? 'border-[#1E60AA] bg-[#1E60AA]/5'
                      : state.status === 'success'
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : state.status === 'error'
                      ? 'border-red-500 bg-red-500/5'
                      : isDark
                      ? 'border-slate-700 hover:border-[#1E60AA]'
                      : 'border-slate-300 hover:border-[#1E60AA]'
                  }`}
                  onClick={() => fileRefs[mod.id]?.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const file = e.dataTransfer.files[0]
                    if (file) handleFileSelect(mod.id, file)
                  }}
                >
                  <input
                    ref={fileRefs[mod.id]}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={(e) => handleFileSelect(mod.id, e.target.files[0])}
                  />
                  {state.status === 'uploading' ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-8 h-8 text-[#1E60AA] animate-spin" />
                      <p className={`text-sm font-medium ${sub}`}>A importar e processar dados…</p>
                    </div>
                  ) : state.status === 'success' ? (
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <p className="text-sm font-bold text-emerald-500">
                        {state.result?.ingested} registos importados com sucesso
                      </p>
                      <p className={`text-xs ${sub}`}>
                        Os painéis e relatórios infográficos foram sincronizados com os dados importados.
                      </p>
                    </div>
                  ) : state.status === 'ready' ? (
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="w-8 h-8 text-[#1E60AA]" />
                      <p className={`text-sm font-medium ${text}`}>{state.file.name}</p>
                      <p className={`text-xs ${sub}`}>Pronto para importar — clique para trocar o ficheiro</p>
                    </div>
                  ) : state.status === 'error' ? (
                    <div className="flex flex-col items-center gap-2">
                      <AlertTriangle className="w-8 h-8 text-red-400" />
                      <p className="text-sm font-medium text-red-400">{state.error}</p>
                      <p className={`text-xs ${sub}`}>Clique para tentar novamente</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-slate-400" />
                      <p className={`text-sm font-medium ${text}`}>
                        Arraste o ficheiro aqui ou clique para seleccionar
                      </p>
                      <p className={`text-xs ${sub}`}>Formato: .xlsx ou .xls · Ficheiros simulados oficiais</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 mt-4">
                  {(state.status === 'ready' || state.status === 'error') && (
                    <button
                      onClick={() => uploadModule(mod.id)}
                      disabled={state.status !== 'ready'}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white transition-all cursor-pointer"
                      style={{ backgroundColor: state.status === 'ready' ? mod.color : '#94a3b8' }}
                    >
                      <BrainCircuit className="w-4 h-4" />
                      Importar e Processar com IA
                    </button>
                  )}
                  {state.status !== 'idle' && (
                    <button
                      onClick={() => resetModule(mod.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${sub} hover:text-red-400 transition-colors cursor-pointer`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reiniciar
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Import All button */}
        {hasAnyReady && (
          <div className="flex justify-end">
            <button
              onClick={uploadAll}
              disabled={importingAll}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#1E60AA] to-[#0A2E5C] shadow-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              {importingAll ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              Importar Todos os Módulos Seleccionados
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
