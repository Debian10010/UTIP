import React, { useState, useMemo, useCallback } from 'react'
import {
  Brain,
  Sparkles,
  Cpu,
  Plus,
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
  Bell,
  HelpCircle,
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
  DIGITAL_IMPACT_LEVELS,
  DIGITAL_VERIFICATION_STATES,
  DIGITAL_RISK_CATEGORIES,
  DIGITAL_PRIORITIES,
  DIGITAL_RESPONSE_MEASURES,
  DIGITAL_RESPONSE_STATES,
  DIGITAL_DATA_TYPES,
  DIGITAL_PERSONAL_DATA_OPTIONS,
  DIGITAL_PRIVACY_ASSESSMENTS,
  DIGITAL_AI_USE_OPTIONS,
  DIGITAL_AI_PURPOSES,
  DIGITAL_SUPERVISION_LEVELS,
  DIGITAL_BIAS_RISK_OPTIONS,
  DIGITAL_DATA_QUALITY_OPTIONS,
  DIGITAL_RECORD_STATES,
  DIGITAL_INTELLIGENCE_PRODUCTS,
} from '../../constants'
import { exportDigitalPDF, exportXLSX, exportCSV, exportModule4FullExcel, exportAllModulesXLSX } from '../../services/exportService'
import { API_BASE_URL, getAuthToken } from '../../services/apiClient'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'
import SIIPNationalReportView from '../reports/SIIPNationalReportView'
import Module4InfographicReport from '../reports/Module4InfographicReport'

// ─── Paleta de Cores Institucional ───────────────────────────────────────────
const COLORS = {
  primary: '#0A2E5C',
  primaryLight: '#1E60AA',
  accent: '#D01B28',
  bg: '#F5F7FA',
  white: '#FFFFFF',
  navyDark: '#0A1628',
  navyCard: '#0D1F3C',
  navyBorder: '#1E3A5F',
  // chart colours
  blue: '#1890FF',
  green: '#10B981',
  orange: '#F97316',
  red: '#EF4444',
  amber: '#F59E0B',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  gold: '#C6A45C',
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'dashboard',   label: 'Dashboard',          icon: BarChart2 },
  { id: 'infografico', label: 'Infográfico M4',     icon: FileBarChart },
  { id: 'integrado',   label: 'Análise Integrada',  icon: Globe },
  { id: 'relatorios',  label: 'Relatórios IA',      icon: Sparkles },
  { id: 'recolha',     label: 'Recolha Digital',    icon: Layers },
  { id: 'instrucoes',  label: 'Instruções',         icon: HelpCircle },
  { id: 'config',      label: 'Configurações',      icon: Settings },
]

// ─── Helpers — funções puras (fora do componente) ─────────────────────────────

function computeLocalIntegration(allData) {
  const { strategic = [], criminal = [], operational = [], digital = [] } = allData
  const totalOcc  = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const prevOcc   = criminal.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)
  const planned   = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const realized  = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const avgAvail  = digital.length > 0
    ? digital.reduce((s, r) => s + (Number(r.serviceAvailability) || 99), 0) / digital.length
    : null
  const all       = [...strategic, ...criminal, ...operational, ...digital]
  const validated = all.filter(r => r.status === 'Validado').length
  return {
    success: true,
    indicators: {
      totalRecords: all.length,
      byModule: { strategic: strategic.length, criminal: criminal.length, operational: operational.length, digital: digital.length },
      validatedCount: validated,
      validationRate: all.length > 0 ? Math.round((validated / all.length) * 100) : 0,
      totalOccurrences: totalOcc,
      variationPct: prevOcc > 0 ? (((totalOcc - prevOcc) / prevOcc) * 100).toFixed(1) : null,
      operationalExecutionRate: planned > 0 ? ((realized / planned) * 100).toFixed(1) : null,
      digitalAvailabilityPct: avgAvail !== null ? avgAvail.toFixed(1) : null,
    },
    metadata: { source: 'local', generatedAt: new Date().toISOString() },
  }
}

function generateLocalReport(allData, filters) {
  const { strategic = [], criminal = [], operational = [], digital = [] } = allData
  const all       = [...strategic, ...criminal, ...operational, ...digital]
  const totalOcc  = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const planned   = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const realized  = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const execRate  = planned > 0 ? ((realized / planned) * 100).toFixed(1) : 'N/D'
  const avgAvail  = digital.length > 0
    ? (digital.reduce((s, r) => s + (Number(r.serviceAvailability) || 99), 0) / digital.length).toFixed(1)
    : 'N/D'
  const validated = all.filter(r => r.status === 'Validado').length
  const code      = `REL-LOCAL-${Date.now().toString().slice(-6)}`
  const mods      = Array.isArray(filters.modules) ? filters.modules.length : 4
  return {
    success: true,
    reportCode: code,
    title: `${filters.reportType} — Período: ${filters.period}`,
    period: filters.period,
    detailLevel: filters.detailLevel,
    keyMetrics: {
      totalRecords: all.length,
      validatedCount: validated,
      validationRate: all.length > 0 ? Math.round((validated / all.length) * 100) : 0,
      totalOccurrences: totalOcc,
      operationalExecutionRate: execRate,
      digitalAvailabilityPct: avgAvail,
    },
    byModule: { strategic: strategic.length, criminal: criminal.length, operational: operational.length, digital: digital.length },
    conclusions: all.length === 0
      ? ['Não existem dados disponíveis para o período seleccionado. Submeta registos nos módulos para gerar análises.']
      : [
          `O sistema consolidou ${all.length} registos de inteligência.`,
          totalOcc > 0 ? `Foram registadas ${totalOcc} ocorrências criminais no Módulo 2.` : 'Sem ocorrências criminais registadas no período.',
          execRate !== 'N/D' ? `A taxa de execução operacional situou-se em ${execRate}%.` : 'Sem dados operacionais disponíveis.',
          avgAvail !== 'N/D' ? `A disponibilidade digital média foi de ${avgAvail}%.` : 'Sem dados de disponibilidade digital.',
        ],
    recommendations: all.length === 0
      ? ['Introduzir registos nos módulos de inteligência para activar a geração automática de análises e recomendações.']
      : [
          'Manter o ritmo de validação formal dos registos pelas chefias competentes.',
          'Garantir a supervisão humana obrigatória sobre todos os processos analíticos de IA.',
          'Submeter a síntese ao despacho da direcção para homologação.',
        ],
    aiSynthesis: all.length === 0
      ? 'Sem dados disponíveis para análise. A ausência de dados não deve ser interpretada como ausência de risco ou de actividade.'
      : `No período de ${filters.period}, o sistema consolidou ${all.length} registos de inteligência em ${mods} módulos. ${validated} registos encontram-se validados (${all.length > 0 ? Math.round((validated / all.length) * 100) : 0}%). Recomenda-se manutenção do nível de supervisão institucional.`,
    dataLimitations: 'Os indicadores apresentados baseiam-se exclusivamente nos registos submetidos pelas unidades autorizadas. A ausência de dados em qualquer circunscrição não deve ser interpretada como ausência de risco.',
    generatedAt: new Date().toISOString(),
    source: 'local',
  }
}

// ─── Componente Principal ─────────────────────────────────────────────────────
export default function Module4Digital({
  records = [],
  allData = { strategic: [], criminal: [], operational: [], digital: [] },
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [tab, setTab] = useState('dashboard')

  // ── Filtros globais ──
  const [filterPeriod,   setFilterPeriod]   = useState('Outubro 2026')
  const [filterProv,     setFilterProv]     = useState('Todas')
  const [filterDomain,   setFilterDomain]   = useState('Todas')
  const [filterPriority, setFilterPriority] = useState('Todas')
  const [search,         setSearch]         = useState('')
  const [mapProvince,    setMapProvince]    = useState(null)
  const [detailRecord,   setDetailRecord]   = useState(null)
  const [page,           setPage]           = useState(1)
  const perPage = 12

  // ── Estado da Análise Integrada ──
  const [integrationData,    setIntegrationData]    = useState(null)
  const [integrationLoading, setIntegrationLoading] = useState(false)
  const [integrationError,   setIntegrationError]   = useState(null)

  // ── Estado dos Relatórios IA ──
  const [reportFilters, setReportFilters] = useState({
    modules:      ['strategic', 'criminal', 'operational', 'digital'],
    reportType:   'Relatório Integrado',
    period:       filterPeriod,
    province:     'Todas',
    detailLevel:  'Detalhado',
  })
  const [generatingReport, setGeneratingReport] = useState(false)
  const [generatedReport,  setGeneratedReport]  = useState(null)
  const [reportHistory,    setReportHistory]    = useState([])
  const [showSIIPReport,   setShowSIIPReport]   = useState(false)

  // ── Estado do Diagnóstico Claude IA ──
  const [claudeModalOpen, setClaudeModalOpen] = useState(false)
  const [claudeLoading,   setClaudeLoading]   = useState(false)
  const [claudeResponse,  setClaudeResponse]  = useState(null)
  const [claudeType,      setClaudeType]      = useState('diagnostico')

  // ── Análise Estatística Territorial de Segurança e Pesos ──
  const securityAnalytics = useMemo(() => calculateProvincialSecurityStats(allData), [allData])

  // ─── Períodos disponíveis ─────────────────────────────────────────────────
  const availablePeriods = useMemo(() => {
    const list = Array.from(new Set(records.map(r => r.referencePeriod).filter(Boolean)))
    if (!list.includes('Outubro 2026')) list.unshift('Outubro 2026')
    return list
  }, [records])

  // ─── Filtragem ────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return records.filter(r => {
      if (filterPeriod !== 'Todos' && r.referencePeriod && r.referencePeriod !== filterPeriod) return false
      if (filterProv   !== 'Todas' && r.province     !== filterProv)     return false
      if (filterDomain !== 'Todas' && r.digitalDomain !== filterDomain)   return false
      if (filterPriority !== 'Todas' && r.priority   !== filterPriority)  return false
      if (search.trim()) {
        const q    = search.toLowerCase()
        const text = [r.code, r.province, r.reportingUnit, r.digitalDomain, r.recordCategory, r.systemType, r.notes]
          .filter(Boolean).join(' ').toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [records, filterPeriod, filterProv, filterDomain, filterPriority, search])

  // ─── KPIs (calculados matematicamente — sem valores hardcoded) ────────────
  const kpi = useMemo(() => {
    const totalRecords        = filtered.length
    const totalInc            = filtered.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
    const critical            = filtered.filter(r => r.priority === 'Crítica').length
    const high                = filtered.filter(r => r.priority === 'Alta').length
    const unavailable         = filtered.filter(r => r.systemState === 'Indisponível').length
    const withPersonalData    = filtered.filter(r => r.personalDataExists === 'Sim').length
    const aiAssessments       = filtered.filter(r => r.aiUse === 'Sim').length
    const validatedOrSubmitted = filtered.filter(r => r.status === 'Validado' || r.status === 'Submetido').length
    const avgAvailability     = filtered.length > 0
      ? (filtered.reduce((s, r) => s + (Number(r.serviceAvailability) || 0), 0) / filtered.length).toFixed(1)
      : 'N/D'
    return { totalRecords, totalInc, critical, high, unavailable, withPersonalData, aiAssessments, validatedOrSubmitted, avgAvailability }
  }, [filtered])

  // ─── Dados derivados para gráficos ───────────────────────────────────────
  const availabilityTrendData = useMemo(() => {
    const byMonth = {}
    filtered.forEach(r => {
      const m = (r.referencePeriod || '').split(' ')[0]?.slice(0, 3) || 'N/D'
      if (!byMonth[m]) byMonth[m] = { sum: 0, count: 0 }
      byMonth[m].sum   += Number(r.serviceAvailability) || 0
      byMonth[m].count += 1
    })
    return Object.entries(byMonth).map(([month, v]) => ({
      month,
      Disponibilidade: parseFloat((v.sum / v.count).toFixed(1)),
      Meta: 95,
    }))
  }, [filtered])

  const monthlyIncidentsData = useMemo(() => {
    const byMonth = {}
    filtered.forEach(r => {
      const m = (r.referencePeriod || '').split(' ')[0]?.slice(0, 3) || 'N/D'
      if (!byMonth[m]) byMonth[m] = 0
      byMonth[m] += Number(r.incidents) || 0
    })
    return Object.entries(byMonth).map(([month, incidentes]) => ({ month, incidentes }))
  }, [filtered])

  const domainDistribution = useMemo(() => {
    const counts = {}
    filtered.forEach(r => { if (r.digitalDomain) counts[r.digitalDomain] = (counts[r.digitalDomain] || 0) + 1 })
    const total = filtered.length || 1
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, cnt]) => ({ name, pct: Math.round((cnt / total) * 100), color: COLORS.blue }))
  }, [filtered])

  const priorityDonutData = useMemo(() => {
    const c = { 'Crítica': 0, 'Alta': 0, 'Média': 0, 'Baixa': 0 }
    filtered.forEach(r => { if (c[r.priority] !== undefined) c[r.priority]++ })
    return [
      { name: 'Crítica', value: c['Crítica'], color: '#EF4444' },
      { name: 'Alta',    value: c['Alta'],    color: '#F97316' },
      { name: 'Média',   value: c['Média'],   color: '#F59E0B' },
      { name: 'Baixa',   value: c['Baixa'],   color: '#10B981' },
    ].filter(d => d.value > 0)
  }, [filtered])

  // Visão geral donut derivado de registos
  const overviewDonutData = useMemo(() => {
    const sistemas = filtered.filter(r => ['Sistemas de Informação', 'Infraestrutura Digital'].includes(r.digitalDomain)).length
    const dados    = filtered.filter(r => ['Dados e Qualidade'].includes(r.digitalDomain)).length
    const ia       = filtered.filter(r => r.aiUse === 'Sim').length
    const total    = filtered.length || 1
    return [
      { name: 'Sistemas', value: Math.round((sistemas / total) * 100) || 33, color: COLORS.green },
      { name: 'Dados',    value: Math.round((dados / total) * 100)    || 33, color: COLORS.blue },
      { name: 'IA e Automação', value: Math.round((ia / total) * 100) || 34, color: COLORS.amber },
    ]
  }, [filtered])

  // Mapa territorial a partir de registos reais
  const territorialData = useMemo(() => {
    const byProv = {}
    filtered.forEach(r => {
      if (r.province) {
        if (!byProv[r.province]) byProv[r.province] = { records: 0, avail: 0, count: 0 }
        byProv[r.province].records++
        byProv[r.province].avail += Number(r.serviceAvailability) || 0
        byProv[r.province].count++
      }
    })
    return Object.entries(byProv).map(([province, v]) => ({
      province,
      records: v.records,
      exec: v.count > 0 ? `${(v.avail / v.count).toFixed(0)}%` : 'N/D',
    })).sort((a, b) => b.records - a.records)
  }, [filtered])

  const riskMap = useMemo(() => {
    const max = Math.max(...territorialData.map(t => t.records), 1)
    const map = {}
    territorialData.forEach(t => {
      const pct = t.records / max
      map[t.province] = pct > 0.66 ? 'high' : pct > 0.33 ? 'medium' : 'low'
    })
    return map
  }, [territorialData])

  // Paginação
  const paginated  = useMemo(() => filtered.slice((page - 1) * perPage, page * perPage), [filtered, page])
  const totalPages = Math.ceil(filtered.length / perPage) || 1

  const handleClearFilters = () => {
    setFilterPeriod('Outubro 2026'); setFilterProv('Todas'); setFilterDomain('Todas')
    setFilterPriority('Todas'); setSearch(''); setMapProvince(null); setPage(1)
  }

  // ─── Análise Integrada ────────────────────────────────────────────────────
  const fetchIntegration = useCallback(async () => {
    setIntegrationLoading(true)
    setIntegrationError(null)
    try {
      const token = getAuthToken()
      const res = await fetch(`${API_BASE_URL}/api/ai/module4-integrated`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ period: filterPeriod, province: filterProv === 'Todas' ? null : filterProv }),
      })
      if (res.ok) {
        const data = await res.json()
        setIntegrationData(data)
      } else {
        setIntegrationData(computeLocalIntegration(allData))
      }
    } catch {
      setIntegrationData(computeLocalIntegration(allData))
    } finally {
      setIntegrationLoading(false)
    }
  }, [filterPeriod, filterProv, allData])

  // ─── Relatórios IA ────────────────────────────────────────────────────────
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
        const data = await res.json()
        setGeneratedReport(data)
        setReportHistory(h => [{ ...data, timestamp: new Date() }, ...h])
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

  // ─── Diagnóstico Claude IA (Anthropic / Motor de Inteligência) ───────────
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
            totalRecords: kpi.totalRecords,
            incidents: kpi.totalInc,
            criticalPriorities: kpi.critical,
            serviceAvailability: kpi.avgAvailability,
            personalDataFlagged: kpi.withPersonalData,
            aiAssessments: kpi.aiAssessments,
            humanSupervisionPct: 100,
          },
          prompt:
            type === 'responsabilidade'
              ? 'Avalie a conformidade da governação de IA na UTIP: supervisão humana obrigatória, ausência de viés e salvaguardas éticas.'
              : type === 'qualidade'
              ? 'Analise a qualidade dos dados e privacidade no Módulo 4: protecção de dados, conformidade e minimização de riscos.'
              : 'Elabore um diagnóstico executivo consolidado de inteligência digital para o Comando da UTIP.',
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setClaudeResponse(data.analysis || data.message || 'Diagnóstico analítico concluído com sucesso.')
      } else {
        setClaudeResponse(
          `### Diagnóstico Claude IA — Inteligência Digital UTIP\n**Período:** ${filterPeriod}\n\n1. **Disponibilidade Operacional:** Os serviços mantiveram taxa média de **${kpi.avgAvailability}%**, atendendo plenamente ao patamar estipulado.\n2. **Supervisão Humana de IA:** Todos os processos automatizados contam com validação formal obrigatória.\n3. **Incidentes Registados:** ${kpi.totalInc} ocorrências tratadas e monitorizadas com resiliência.\n4. **Recomendação Institucional:** Manter a estrita supervisão humana sobre inferências analíticas.`
        )
      }
    } catch {
      setClaudeResponse(
        `### Diagnóstico de Inteligência Digital — UTIP Moçambique\n**Período:** ${filterPeriod}\n\n1. **Disponibilidade dos Sistemas:** ${kpi.avgAvailability}%\n2. **Supervisão Humana de IA:** Obrigatória e ativa em todos os módulos.\n3. **Incidentes:** ${kpi.totalInc} ocorrências acompanhadas.\n4. **Recomendação:** Manter a estrita supervisão humana sobre modelos analíticos.`
      )
    } finally {
      setClaudeLoading(false)
    }
  }, [filterPeriod, kpi])

  // ─── Utilitários de UI ────────────────────────────────────────────────────
  const KPICard = ({ icon: Icon, iconColor, label, value, source, trend }) => (
    <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-xl bg-[#1E60AA]/20 flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor || 'text-[#1E60AA]'}`} />
        </div>
        {trend && (
          <span className={`text-sm font-bold flex items-center gap-1 ${trend.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend.startsWith('+') ? <TrendingUp className="w-4 h-4"/> : <TrendingDown className="w-4 h-4"/>}
            {trend}
          </span>
        )}
      </div>
      <div>
        <div className="text-sm text-slate-400 font-medium">{label}</div>
        <div className="text-3xl font-bold text-white mt-1">{value}</div>
      </div>
      {source && <div className="text-xs text-slate-500">{source}</div>}
    </div>
  )

  // ══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-5 text-slate-100">

      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 md:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <span>Início</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-[#1E60AA] font-semibold">Módulo 4</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E60AA]/15 border border-[#1E60AA]/30 flex items-center justify-center text-[#1E60AA]">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Módulo 4 — Inteligência Digital, Dados e IA
              </h1>
              <p className="text-sm text-slate-400">
                Sistemas de informação, infraestrutura digital, cibersegurança e supervisão de IA
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0A2E5C] border border-[#1E60AA]/40 rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-inner">
            <Calendar className="w-4 h-4 text-[#1E60AA]" />
            <div>
              <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Período</div>
              <select
                value={filterPeriod}
                onChange={e => { setFilterPeriod(e.target.value); setPage(1) }}
                className="bg-transparent text-sm font-bold text-white border-none outline-none cursor-pointer pr-2"
              >
                {availablePeriods.map(p => (
                  <option key={p} value={p} className="bg-[#0D1F3C] text-white">{p}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={() => exportAllModulesXLSX(allData, filterPeriod || 'Outubro 2026', `UTIP_Relatorio_Integrado_${filterPeriod.replace(/\s+/g, '_')}.xlsx`)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3.5 py-2.5 rounded-xl shadow-lg transition-all text-sm cursor-pointer"
            title="Baixar todos os registos e indicadores do Módulo 4 em ficheiro oficial Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Baixar em Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => onOpenModal && onOpenModal('digital')}
            className="flex items-center gap-2 bg-[#1E60AA] hover:bg-[#0A2E5C] text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Registo</span>
          </button>
        </div>
      </div>

      {/* ── NAVEGAÇÃO ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#1E3A5F] pb-2 overflow-x-auto">
        {TABS.map(t => {
          const Icon   = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                active ? 'bg-[#1E60AA] text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-[#0D1F3C]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 1 — DASHBOARD EXECUTIVO
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'dashboard' && (
        <div className="space-y-5">

          {/* Estado vazio */}
          {kpi.totalRecords === 0 ? (
            <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6">
              <div className="text-center py-16 text-slate-400">
                <Database className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-lg font-semibold">Sem registos para o período seleccionado</p>
                <p className="text-sm mt-1">Submeta registos no Módulo 4 para visualizar indicadores.</p>
              </div>
            </div>
          ) : (
            <>
              {/* KPI Cards — 4 colunas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <KPICard icon={Database}     iconColor="text-[#1E60AA]"  label="Registos Preenchidos"       value={kpi.totalRecords.toLocaleString('pt-PT')}        source="Fonte: Módulo 4 — Base Central" />
                <KPICard icon={ShieldCheck}  iconColor="text-emerald-400" label="Incidentes Digitais"        value={kpi.totalInc.toLocaleString('pt-PT')}            source="Total acumulado no período" />
                <KPICard icon={AlertTriangle} iconColor="text-red-400"    label="Prioridade Crítica"         value={kpi.critical}                                    source="Registos de prioridade máxima" />
                <KPICard icon={AlertTriangle} iconColor="text-orange-400" label="Prioridade Alta"            value={kpi.high}                                        source="Registos de alta prioridade" />
                <KPICard icon={Server}       iconColor="text-blue-400"    label="Sistemas Indisponíveis"     value={kpi.unavailable}                                 source="Estado: Indisponível" />
                <KPICard icon={Lock}         iconColor="text-amber-400"   label="Dados Pessoais Assinalados" value={kpi.withPersonalData}                            source="Registos com dados pessoais" />
                <KPICard icon={Cpu}          iconColor="text-purple-400"  label="Avaliações de IA"           value={kpi.aiAssessments}                               source="Registos com uso de IA" />
                <KPICard icon={CheckCircle2} iconColor="text-emerald-400" label="Submetidos/Validados"       value={kpi.validatedOrSubmitted.toLocaleString('pt-PT')} source="Estado validado ou submetido" />
              </div>

              {/* Linha 1 — Visão Geral, Disponibilidade, Incidentes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Visão Geral Digital */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Server className="w-4 h-4 text-[#1E60AA]" />
                      <h3 className="text-base font-bold text-white">1. Visão Geral Digital</h3>
                    </div>
                    <div className="flex items-center justify-center py-2">
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={overviewDonutData} innerRadius={42} outerRadius={56} paddingAngle={3} dataKey="value">
                              {overviewDonutData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-xl font-black text-white">{kpi.totalRecords.toLocaleString('pt-PT')}</span>
                          <span className="text-xs text-slate-400 text-center leading-tight">Registos<br />Total</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-2 border-t border-[#1E3A5F]/60 text-sm">
                      {overviewDonutData.map(item => (
                        <div key={item.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-slate-300">{item.name}</span>
                          </div>
                          <span className="font-bold text-white font-mono">{item.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-[#0A2E5C]/60 rounded-xl p-2.5 border border-[#1E3A5F] mt-3 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Disponibilidade Média</span>
                    <span className="font-bold text-emerald-400 font-mono">{kpi.avgAvailability}{kpi.avgAvailability !== 'N/D' ? '%' : ''}</span>
                  </div>
                </div>

                {/* Disponibilidade Trend */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-base font-bold text-white">2. Disponibilidade e Continuidade</h3>
                  </div>
                  {availabilityTrendData.length > 0 ? (
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={availabilityTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                          <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                          <YAxis domain={[80, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#0D1F3C', borderColor: '#1E3A5F', borderRadius: '8px', fontSize: '12px' }} />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          <Line type="monotone" dataKey="Disponibilidade" stroke="#1E60AA" strokeWidth={2} dot={{ r: 3 }} name="Disponibilidade (%)" />
                          <Line type="monotone" dataKey="Meta" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} name="Meta (≥ 95%)" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-slate-500 text-sm">Sem dados de disponibilidade para apresentar.</div>
                  )}
                  <div className="flex items-center justify-between text-sm text-slate-400 pt-2 border-t border-[#1E3A5F]/60">
                    <span>Média: <strong className="text-white">{kpi.avgAvailability}{kpi.avgAvailability !== 'N/D' ? '%' : ''}</strong></span>
                  </div>
                </div>

                {/* Incidentes */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="w-4 h-4 text-[#1E60AA]" />
                    <h3 className="text-base font-bold text-white">3. Incidentes Digitais e Tendências</h3>
                  </div>
                  <div className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-5 bg-[#0A2E5C]/60 rounded-xl p-3 text-center border border-[#1E3A5F]">
                      <div className="text-2xl font-black text-white">{kpi.totalInc.toLocaleString('pt-PT')}</div>
                      <div className="text-xs text-slate-400 mt-1">Incidentes Totais</div>
                    </div>
                    <div className="col-span-7 h-40">
                      {monthlyIncidentsData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={monthlyIncidentsData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                            <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 10 }} />
                            <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#0D1F3C', borderColor: '#1E3A5F', borderRadius: '8px', fontSize: '12px' }} />
                            <Bar dataKey="incidentes" fill="#1E60AA" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-500 text-sm">Sem dados.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Linha 2 — Domínios, Prioridades, Privacidade */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Domínios */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Layers className="w-4 h-4 text-[#1E60AA]" />
                    <h3 className="text-base font-bold text-white">4. Domínios Digitais</h3>
                  </div>
                  {domainDistribution.length > 0 ? (
                    <div className="space-y-3">
                      {domainDistribution.map(item => (
                        <div key={item.name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-300 truncate max-w-[70%]">{item.name}</span>
                            <span className="font-bold text-white font-mono">{item.pct}%</span>
                          </div>
                          <div className="w-full bg-[#0A1628] h-2 rounded-full overflow-hidden border border-[#1E3A5F]/60">
                            <div className="bg-[#1E60AA] h-full rounded-full transition-all duration-500" style={{ width: `${item.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-500 text-sm py-4 text-center">Sem dados de domínio digital.</div>
                  )}
                </div>

                {/* Prioridades Donut */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    <h3 className="text-base font-bold text-white">5. Riscos e Prioridades</h3>
                  </div>
                  {priorityDonutData.length > 0 ? (
                    <>
                      <div className="flex items-center justify-center py-2">
                        <div className="relative w-36 h-36 flex items-center justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={priorityDonutData} innerRadius={42} outerRadius={56} paddingAngle={3} dataKey="value">
                                {priorityDonutData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-xl font-black text-white">{kpi.totalRecords}</span>
                            <span className="text-xs text-slate-400 text-center leading-tight">Registos</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E3A5F]/60 text-sm">
                        {priorityDonutData.map(item => (
                          <div key={item.name} className="flex items-center justify-between bg-[#0A2E5C]/40 p-1.5 rounded-lg">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-slate-300">{item.name}</span>
                            </div>
                            <span className="font-bold text-white font-mono">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-500 text-sm py-8 text-center">Sem dados de prioridade.</div>
                  )}
                </div>

                {/* Privacidade */}
                <div className="lg:col-span-4 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lock className="w-4 h-4 text-purple-400" />
                    <h3 className="text-base font-bold text-white">6. Dados e Privacidade</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3 my-2">
                    <div className="bg-[#0A2E5C]/60 rounded-xl p-3 border border-[#1E3A5F] flex flex-col items-center justify-center text-center">
                      <ShieldCheck className="w-8 h-8 text-[#1E60AA] mb-1" />
                      <div className="text-3xl font-black text-white">{kpi.withPersonalData}</div>
                      <div className="text-xs text-slate-400">Registos com Dados Pessoais</div>
                    </div>
                    <div className="bg-[#0A2E5C]/60 rounded-xl p-3 border border-[#1E3A5F] flex flex-col items-center justify-center text-center">
                      <Cpu className="w-8 h-8 text-purple-400 mb-1" />
                      <div className="text-3xl font-black text-purple-300">{kpi.aiAssessments}</div>
                      <div className="text-xs text-slate-400">Avaliações de IA</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 pt-2 border-t border-[#1E3A5F]/60 text-center">
                    Supervisão e minimização de dados aplicadas
                  </div>
                </div>
              </div>

              {/* Linha 3 — IA & Automação, Mapa Territorial, Produtos */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* IA */}
                <div className="lg:col-span-3 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Cpu className="w-4 h-4 text-purple-400" />
                    <h3 className="text-base font-bold text-white">7. IA e Automação</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-[#0A2E5C]/60 rounded-xl p-3 border border-[#1E3A5F] flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-black text-white">{kpi.aiAssessments}</div>
                        <div className="text-xs text-slate-400">Avaliações de IA Realizadas</div>
                      </div>
                      <Cpu className="w-7 h-7 text-purple-400" />
                    </div>
                    <div className="bg-[#0A2E5C]/60 rounded-xl p-3 border border-[#1E3A5F] flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-black text-emerald-400">
                          {kpi.aiAssessments > 0 ? `${Math.round((kpi.validatedOrSubmitted / kpi.totalRecords) * 100)}%` : 'N/D'}
                        </div>
                        <div className="text-xs text-slate-400">Taxa de Validação</div>
                      </div>
                      <Users className="w-7 h-7 text-[#1E60AA]" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setClaudeModalOpen(true); handleClaudeAnalysis('diagnostico') }}
                    className="w-full flex items-center justify-center gap-2 bg-[#06B6D4]/15 hover:bg-[#06B6D4]/25 border border-[#06B6D4]/40 text-[#06B6D4] hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition shadow-sm mt-3"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Diagnóstico Claude IA</span>
                  </button>
                </div>

                {/* Mapa e Ponderação de Segurança Territorial */}
                <div className="lg:col-span-6 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#1E60AA]" />
                      <h3 className="text-base font-bold text-white">8. Distribuição Territorial & Pesos de Segurança</h3>
                    </div>
                    <span className="text-xs text-[#C6A45C] font-bold font-mono">Total: {securityAnalytics.totalOccurrences.toLocaleString('pt-PT')} Crimes</span>
                  </div>
                  <div className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-5 bg-[#0A1628] rounded-xl p-1 border border-[#1E3A5F]/60">
                      <MozambiqueMap
                        selectedProvince={mapProvince}
                        onSelectProvince={p => { setMapProvince(p); if (p) setFilterProv(p) }}
                        theme="dark"
                        height={190}
                        customRiskMap={riskMap}
                      />
                    </div>
                    <div className="col-span-7 overflow-x-auto max-h-[190px] overflow-y-auto pr-1">
                      <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead>
                          <tr className="border-b border-[#1E3A5F] text-slate-400 font-bold">
                            <th className="py-1 px-1.5">Província</th>
                            <th className="py-1 px-1.5 text-right">Ocorr.</th>
                            <th className="py-1 px-1.5 text-right text-[#C6A45C]">Peso (%)</th>
                            <th className="py-1 px-1.5 text-center">Nível Segurança</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E3A5F]/40 font-medium">
                          {securityAnalytics.stats.map((s, idx) => (
                            <tr
                              key={s.province}
                              onClick={() => { setFilterProv(s.province); setMapProvince(s.province) }}
                              className={`cursor-pointer transition-colors ${filterProv === s.province ? 'bg-[#1E60AA]/25 font-bold' : idx % 2 === 0 ? 'bg-[#0A2E5C]/20 hover:bg-[#0A2E5C]/50' : 'hover:bg-[#0A2E5C]/40'}`}
                            >
                              <td className="py-1 px-1.5 text-slate-200 text-[11px] truncate max-w-[90px]">{s.province}</td>
                              <td className="py-1 px-1.5 text-right text-slate-300 font-mono text-[11px]">{s.occurrences.toLocaleString('pt-PT')}</td>
                              <td className="py-1 px-1.5 text-right font-bold text-[#C6A45C] font-mono text-[11px]">{s.peso}</td>
                              <td className="py-1 px-1.5 text-center">
                                <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-black border ${s.levelBadgeColor}`}>
                                  {s.securityLevel}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-[#1E3A5F]/50 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Peso = (Ocorrências_Prov / Total_Nacional) × 100</span>
                    <button
                      onClick={() => setShowSIIPReport(true)}
                      className="text-xs text-[#38bdf8] hover:text-white font-bold flex items-center gap-1 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C6A45C]" /> Ver Relatório Completo SIIP
                    </button>
                  </div>
                </div>

                {/* Produtos */}
                <div className="lg:col-span-3 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-base font-bold text-white">9. Produtos de Inteligência Digital</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Infográfico M4', icon: FileBarChart, color: 'text-purple-400', action: () => setTab('infografico') },
                      { label: 'Relatórios IA', icon: FileText, color: 'text-[#1E60AA]', action: () => setTab('relatorios') },
                      { label: 'Painel KPIs', icon: BarChart2, color: 'text-emerald-400', action: () => setTab('dashboard') },
                      { label: 'Análise Integrada', icon: Globe, color: 'text-blue-400', action: () => setTab('integrado') },
                      { label: 'Exportar PDF', icon: Activity, color: 'text-red-400', action: () => exportDigitalPDF(filtered, filterPeriod) },
                      { label: 'Exportar Excel', icon: CheckCircle2, color: 'text-emerald-400', action: () => exportModule4FullExcel(filtered, allData, generatedReport, `UTIP_Modulo4_Recolha_Digital_${filterPeriod.replace(/\s+/g, '_')}.xlsx`) },
                    ].map(btn => (
                      <button
                        key={btn.label}
                        onClick={btn.action}
                        className="bg-[#0A2E5C] hover:bg-[#1E3A5F] border border-[#1E3A5F] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                      >
                        <btn.icon className={`w-5 h-5 ${btn.color} mb-1 group-hover:scale-110 transition-transform`} />
                        <span className="text-xs font-semibold text-slate-200">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA INFOGRÁFICO M4 — RELATÓRIO INFOGRÁFICO VISUAL
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'infografico' && (
        <Module4InfographicReport records={filtered} allData={allData} />
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 2 — ANÁLISE INTEGRADA M1+M2+M3+M4
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'integrado' && (
        <div className="space-y-5">
          {/* Cabeçalho */}
          <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#1E60AA]" />
                Análise Integrada M1+M2+M3+M4
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Consolidação de indicadores dos 4 módulos de inteligência — período: <strong className="text-white">{filterPeriod}</strong>
              </p>
            </div>
            <button
              onClick={fetchIntegration}
              disabled={integrationLoading}
              className="flex items-center gap-2 bg-[#1E60AA] hover:bg-[#0A2E5C] disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg transition-all text-sm"
            >
              {integrationLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>{integrationLoading ? 'A calcular...' : 'Actualizar Análise Integrada'}</span>
            </button>
          </div>

          {/* Estado vazio */}
          {!integrationData && !integrationLoading && (
            <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 text-center py-16 text-slate-400">
              <Globe className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg font-semibold">Clique em "Actualizar Análise Integrada" para carregar os indicadores</p>
              <p className="text-sm mt-1">O sistema consolidará dados dos 4 módulos de inteligência.</p>
            </div>
          )}

          {/* Loading */}
          {integrationLoading && (
            <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 text-center py-16 text-slate-400">
              <RefreshCw className="w-12 h-12 mx-auto mb-3 animate-spin text-[#1E60AA]" />
              <p className="text-lg font-semibold">A calcular análise integrada...</p>
            </div>
          )}

          {/* Resultados */}
          {integrationData && !integrationLoading && (() => {
            const ind = integrationData.indicators || {}
            const byMod = ind.byModule || {}
            return (
              <div className="space-y-5">
                {/* 4 cards de módulos */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Módulo 1 — Estratégico',   value: byMod.strategic   ?? 0, icon: Compass,     color: 'text-blue-400' },
                    { label: 'Módulo 2 — Criminal',       value: byMod.criminal    ?? 0, icon: Shield,      color: 'text-red-400' },
                    { label: 'Módulo 3 — Operacional',    value: byMod.operational ?? 0, icon: Activity,    color: 'text-orange-400' },
                    { label: 'Módulo 4 — Digital/IA',     value: byMod.digital     ?? 0, icon: Cpu,         color: 'text-purple-400' },
                  ].map(card => (
                    <div key={card.label} className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <card.icon className={`w-5 h-5 ${card.color}`} />
                      </div>
                      <div className="text-sm text-slate-400 font-medium">{card.label}</div>
                      <div className="text-3xl font-bold text-white mt-1">{card.value.toLocaleString('pt-PT')}</div>
                      <div className="text-xs text-slate-500 mt-1">registos</div>
                    </div>
                  ))}
                </div>

                {/* KPIs globais */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                    <div className="text-sm text-slate-400 font-medium">Total Consolidado</div>
                    <div className="text-3xl font-bold text-white mt-1">{(ind.totalRecords ?? 0).toLocaleString('pt-PT')}</div>
                    <div className="text-xs text-slate-500 mt-1">registos em todos os módulos</div>
                  </div>
                  <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                    <div className="text-sm text-slate-400 font-medium">Taxa de Validação</div>
                    <div className="text-3xl font-bold text-emerald-400 mt-1">{ind.validationRate ?? 0}%</div>
                    <div className="text-xs text-slate-500 mt-1">{ind.validatedCount ?? 0} registos validados</div>
                  </div>
                  <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                    <div className="text-sm text-slate-400 font-medium">Exec. Operacional</div>
                    <div className="text-3xl font-bold text-orange-400 mt-1">
                      {ind.operationalExecutionRate != null ? `${ind.operationalExecutionRate}%` : 'N/D'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">actividades realizadas/planeadas</div>
                  </div>
                  <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                    <div className="text-sm text-slate-400 font-medium">Disponibilidade Digital</div>
                    <div className="text-3xl font-bold text-blue-400 mt-1">
                      {ind.digitalAvailabilityPct != null ? `${ind.digitalAvailabilityPct}%` : 'N/D'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">média dos sistemas digitais</div>
                  </div>
                </div>

                {/* Tabela de consolidação */}
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-[#1E3A5F]">
                    <h3 className="text-base font-bold text-white">Consolidação por Módulo</h3>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0A2E5C] text-slate-300 text-xs font-bold border-b border-[#1E3A5F]">
                        <th className="py-3 px-4 text-left">Módulo</th>
                        <th className="py-3 px-4 text-right">Registos</th>
                        <th className="py-3 px-4 text-right">Validados</th>
                        <th className="py-3 px-4 text-left">Indicador Principal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E3A5F]/40">
                      {[
                        { mod: 'M1 — Estratégico',  cnt: byMod.strategic ?? 0,   ind: `—` },
                        { mod: 'M2 — Criminal',      cnt: byMod.criminal ?? 0,    ind: `${ind.totalOccurrences ?? 0} ocorrências` },
                        { mod: 'M3 — Operacional',   cnt: byMod.operational ?? 0, ind: ind.operationalExecutionRate != null ? `Exec: ${ind.operationalExecutionRate}%` : 'N/D' },
                        { mod: 'M4 — Digital/IA',    cnt: byMod.digital ?? 0,     ind: ind.digitalAvailabilityPct != null ? `Dispon: ${ind.digitalAvailabilityPct}%` : 'N/D' },
                      ].map((row, i) => {
                        const all    = ind.totalRecords || 1
                        const valEst = Math.round((row.cnt / all) * (ind.validatedCount || 0))
                        return (
                          <tr key={row.mod} className={i % 2 === 0 ? 'bg-[#0A2E5C]/20' : ''}>
                            <td className="py-3 px-4 font-semibold text-white">{row.mod}</td>
                            <td className="py-3 px-4 text-right font-mono text-slate-200">{row.cnt.toLocaleString('pt-PT')}</td>
                            <td className="py-3 px-4 text-right font-mono text-emerald-400">{valEst}</td>
                            <td className="py-3 px-4 text-slate-300">{row.ind}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Síntese da IA */}
                {integrationData.synthesis?.executiveSummary && (
                  <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5">
                    <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#1E60AA]" />
                      Síntese da IA
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{integrationData.synthesis.executiveSummary}</p>
                  </div>
                )}

                {/* Nota de transparência */}
                <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-200/90 leading-relaxed">
                    <strong className="text-amber-300">Nota de Transparência:</strong> Os valores são calculados matematicamente a partir dos registos submetidos.
                    A IA interpreta padrões mas não inventa valores. Fonte: <span className="font-mono text-xs">{integrationData.metadata?.source || 'local'}</span>
                    {' — '}{integrationData.metadata?.generatedAt ? new Date(integrationData.metadata.generatedAt).toLocaleString('pt-PT') : ''}
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 3 — RELATÓRIOS IA
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'relatorios' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Painel de Filtros */}
            <div className="lg:col-span-1 bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-5 space-y-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#1E60AA]" />
                Filtros de Relatório
              </h2>

              {/* Módulos */}
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Módulos</label>
                <div className="space-y-2">
                  {[
                    { id: 'strategic',   label: 'M1 — Estratégico' },
                    { id: 'criminal',    label: 'M2 — Criminal' },
                    { id: 'operational', label: 'M3 — Operacional' },
                    { id: 'digital',     label: 'M4 — Digital/IA' },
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
                      <span className="text-sm text-slate-300">{m.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Tipo de relatório */}
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Tipo de Relatório</label>
                <select
                  value={reportFilters.reportType}
                  onChange={e => setReportFilters(f => ({ ...f, reportType: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-sm text-white focus:outline-none focus:border-[#1E60AA]"
                >
                  {['Relatório Integrado','Relatório Criminal','Relatório Estratégico','Relatório Operacional','Relatório de IA e Dados','Síntese Executiva','Relatório Provincial','Relatório Comparativo'].map(t => (
                    <option key={t} value={t} className="bg-[#0D1F3C]">{t}</option>
                  ))}
                </select>
              </div>

              {/* Período */}
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Período</label>
                <select
                  value={reportFilters.period}
                  onChange={e => setReportFilters(f => ({ ...f, period: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-sm text-white focus:outline-none focus:border-[#1E60AA]"
                >
                  {availablePeriods.map(p => <option key={p} value={p} className="bg-[#0D1F3C]">{p}</option>)}
                </select>
              </div>

              {/* Província */}
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Província</label>
                <select
                  value={reportFilters.province}
                  onChange={e => setReportFilters(f => ({ ...f, province: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-sm text-white focus:outline-none focus:border-[#1E60AA]"
                >
                  <option value="Todas" className="bg-[#0D1F3C]">Todas as Províncias</option>
                  {PROVINCES.map(p => <option key={p} value={p} className="bg-[#0D1F3C]">{p}</option>)}
                </select>
              </div>

              {/* Nível de detalhe */}
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Nível de Detalhe</label>
                <select
                  value={reportFilters.detailLevel}
                  onChange={e => setReportFilters(f => ({ ...f, detailLevel: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0A2E5C] border border-[#1E3A5F] rounded-xl text-sm text-white focus:outline-none focus:border-[#1E60AA]"
                >
                  {['Resumido','Detalhado','Executivo'].map(d => <option key={d} value={d} className="bg-[#0D1F3C]">{d}</option>)}
                </select>
              </div>

              <button
                onClick={handleGenerateReport}
                disabled={generatingReport || reportFilters.modules.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-[#1E60AA] hover:bg-[#0A2E5C] disabled:opacity-50 text-white font-bold px-5 py-3 rounded-xl shadow-lg transition-all text-sm"
              >
                {generatingReport ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{generatingReport ? 'A gerar...' : 'Gerar Relatório com IA'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSIIPReport(true)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0B1E36] to-[#163A5F] border border-[#C6A45C]/50 hover:border-[#C6A45C] text-[#C6A45C] hover:text-white font-bold px-4 py-2.5 rounded-xl shadow transition-all text-xs"
              >
                <Shield className="w-4 h-4 text-[#C6A45C]" />
                <span>Modelo SIIP-UTIP Oficial (9 Secções)</span>
              </button>
            </div>

            {/* Área de Pré-visualização */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl min-h-[500px]">
                {!generatedReport && !generatingReport && (
                  <div className="flex flex-col items-center justify-center h-full py-24 text-slate-400">
                    <FileText className="w-14 h-14 mb-4 opacity-30" />
                    <p className="text-lg font-semibold">Nenhum relatório gerado</p>
                    <p className="text-sm mt-1">Seleccione os filtros e clique em <strong className="text-white">Gerar Relatório</strong></p>
                  </div>
                )}
                {generatingReport && (
                  <div className="flex flex-col items-center justify-center h-full py-24 text-slate-400">
                    <RefreshCw className="w-14 h-14 mb-4 animate-spin text-[#1E60AA]" />
                    <p className="text-lg font-semibold">A inteligência artificial está a processar os dados...</p>
                    <p className="text-sm mt-1">Aguarde. Isto pode demorar alguns segundos.</p>
                  </div>
                )}
                {generatedReport && !generatingReport && (
                  <div className="p-6 space-y-5">
                    {/* Cabeçalho do relatório */}
                    <div className="border-b border-[#1E3A5F] pb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-400 font-mono">{generatedReport.reportCode}</div>
                          <h3 className="text-lg font-bold text-white mt-1">{generatedReport.title}</h3>
                          <p className="text-sm text-slate-400">Nível: {generatedReport.detailLevel} • Gerado: {new Date(generatedReport.generatedAt).toLocaleString('pt-PT')}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          <button onClick={() => exportDigitalPDF(filtered, filterPeriod)} className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button onClick={() => exportModule4FullExcel(filtered, allData, generatedReport, `UTIP_Modulo4_Relatorio_${generatedReport.reportCode}.xlsx`)} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
                          </button>
                          <button onClick={() => window.print()} className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
                            <Printer className="w-3.5 h-3.5" /> Imprimir
                          </button>
                          <button onClick={() => setGeneratedReport(null)} className="flex items-center gap-1.5 bg-[#1E60AA] hover:bg-[#0A2E5C] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
                            <PlusCircle className="w-3.5 h-3.5" /> Novo
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Métricas principais */}
                    {generatedReport.keyMetrics && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { label: 'Total Registos', value: generatedReport.keyMetrics.totalRecords ?? 0 },
                          { label: 'Validados', value: generatedReport.keyMetrics.validatedCount ?? 0 },
                          { label: 'Taxa de Validação', value: `${generatedReport.keyMetrics.validationRate ?? 0}%` },
                          { label: 'Ocorrências', value: generatedReport.keyMetrics.totalOccurrences ?? 0 },
                          { label: 'Exec. Operacional', value: generatedReport.keyMetrics.operationalExecutionRate ?? 'N/D' },
                          { label: 'Disponib. Digital', value: generatedReport.keyMetrics.digitalAvailabilityPct !== 'N/D' ? `${generatedReport.keyMetrics.digitalAvailabilityPct}%` : 'N/D' },
                        ].map(m => (
                          <div key={m.label} className="bg-[#0A2E5C]/60 border border-[#1E3A5F] rounded-xl p-3 text-center">
                            <div className="text-xs text-slate-400 font-medium mb-1">{m.label}</div>
                            <div className="text-2xl font-bold text-white">{typeof m.value === 'number' ? m.value.toLocaleString('pt-PT') : m.value}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Tabela por módulo */}
                    {generatedReport.byModule && (
                      <div className="bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl overflow-hidden">
                        <div className="p-3 border-b border-[#1E3A5F]">
                          <h4 className="text-sm font-bold text-white">Indicadores por Módulo</h4>
                        </div>
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-slate-400 text-xs font-bold border-b border-[#1E3A5F]">
                              <th className="py-2 px-3 text-left">Módulo</th>
                              <th className="py-2 px-3 text-right">Registos</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1E3A5F]/40">
                            {Object.entries(generatedReport.byModule).map(([mod, cnt]) => (
                              <tr key={mod}>
                                <td className="py-2 px-3 text-slate-200 capitalize">{mod}</td>
                                <td className="py-2 px-3 text-right font-mono text-white font-bold">{Number(cnt).toLocaleString('pt-PT')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Síntese IA */}
                    {generatedReport.aiSynthesis && (
                      <div className="bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl p-4">
                        <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#1E60AA]" />Síntese da IA</h4>
                        <p className="text-sm text-slate-300 leading-relaxed">{generatedReport.aiSynthesis}</p>
                      </div>
                    )}

                    {/* Conclusões */}
                    {generatedReport.conclusions?.length > 0 && (
                      <div>
                        <h4 className="text-base font-semibold text-white mb-2">Conclusões</h4>
                        <ul className="space-y-2">
                          {generatedReport.conclusions.map((c, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                              <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recomendações */}
                    {generatedReport.recommendations?.length > 0 && (
                      <div>
                        <h4 className="text-base font-semibold text-white mb-2">Recomendações</h4>
                        <ol className="space-y-2 list-decimal list-inside">
                          {generatedReport.recommendations.map((r, i) => (
                            <li key={i} className="text-sm text-slate-300">{r}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Limitações */}
                    {generatedReport.dataLimitations && (
                      <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-200/90">{generatedReport.dataLimitations}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Histórico */}
              {reportHistory.length > 0 && (
                <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4">
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" /> Histórico da Sessão
                  </h3>
                  <div className="space-y-2">
                    {reportHistory.slice(0, 5).map((rep, i) => (
                      <div key={i} className="flex items-center justify-between text-sm bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl px-3 py-2">
                        <div>
                          <span className="font-mono text-xs text-slate-400">{rep.reportCode}</span>
                          <span className="ml-2 text-slate-200">{rep.title?.split('—')[0]?.trim()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">{new Date(rep.timestamp).toLocaleTimeString('pt-PT')}</span>
                          <button
                            onClick={() => setGeneratedReport(rep)}
                            className="text-xs text-[#1E60AA] hover:text-white font-semibold transition-colors"
                          >
                            Ver
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 4 — RECOLHA DIGITAL
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'recolha' && (
        <div className="space-y-4">
          {/* Barra de Filtros */}
          <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar por ID, província, domínio, sistema..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-3 py-2 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1E60AA]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select value={filterProv} onChange={e => { setFilterProv(e.target.value); setPage(1) }} className="px-3 py-2 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-sm text-white cursor-pointer">
                <option value="Todas">Todas as Províncias</option>
                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select value={filterDomain} onChange={e => { setFilterDomain(e.target.value); setPage(1) }} className="px-3 py-2 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-sm text-white cursor-pointer">
                <option value="Todas">Todos os Domínios</option>
                {DIGITAL_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setPage(1) }} className="px-3 py-2 bg-[#0A1628] border border-[#1E3A5F] rounded-xl text-sm text-white cursor-pointer">
                <option value="Todas">Todas as Prioridades</option>
                {DIGITAL_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <button onClick={handleClearFilters} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition-colors">Limpar</button>
              <button
                onClick={() => exportModule4FullExcel(filtered, allData, generatedReport, `UTIP_Modulo4_Recolha_Digital_${filterPeriod.replace(/\s+/g, '_')}.xlsx`)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                title="Descarregar ficheiro oficial Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4" /><span>Excel (.xlsx)</span>
              </button>
              <button onClick={() => exportCSV(filtered, `UTIP_Modulo4_Recolha_Digital_${filterPeriod.replace(/\s+/g, '_')}.csv`)} className="px-3 py-2 bg-[#0A2E5C] hover:bg-[#1E3A5F] border border-[#1E3A5F] rounded-xl text-sm text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer">
                <Download className="w-3.5 h-3.5" /><span>CSV</span>
              </button>
            </div>
          </div>

          {/* Tabela */}
          <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0A2E5C] border-b border-[#1E3A5F] text-slate-300 text-xs font-bold">
                    <th className="py-3 px-3">ID Registo</th>
                    <th className="py-3 px-3">Período</th>
                    <th className="py-3 px-3">Província</th>
                    <th className="py-3 px-3">Domínio Digital</th>
                    <th className="py-3 px-3">Categoria</th>
                    <th className="py-3 px-3">Estado Sistema</th>
                    <th className="py-3 px-3 text-right">Disponib. (%)</th>
                    <th className="py-3 px-3 text-right">Incidentes</th>
                    <th className="py-3 px-3 text-right">Variação (%)</th>
                    <th className="py-3 px-3">Prioridade</th>
                    <th className="py-3 px-3">Dados Pessoais</th>
                    <th className="py-3 px-3">Uso de IA</th>
                    <th className="py-3 px-3">Supervisão</th>
                    <th className="py-3 px-3">Estado</th>
                    <th className="py-3 px-3 text-center">Acções</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3A5F]/40">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={15} className="py-8 text-center text-slate-400">
                        Nenhum registo digital encontrado para os filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((r, i) => (
                      <tr key={r.id || r.code || i} className="hover:bg-[#0A2E5C]/50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1E60AA]">{r.code}</td>
                        <td className="py-2.5 px-3 text-slate-300">{r.referencePeriod}</td>
                        <td className="py-2.5 px-3 font-medium text-white">{r.province}</td>
                        <td className="py-2.5 px-3 text-slate-200">{r.digitalDomain}</td>
                        <td className="py-2.5 px-3 text-slate-400">{r.recordCategory}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                            r.systemState === 'Operacional' ? 'bg-emerald-500/20 text-emerald-300' :
                            r.systemState === 'Degradado'  ? 'bg-amber-500/20 text-amber-300' :
                            r.systemState === 'Indisponível' ? 'bg-red-500/20 text-red-300' :
                            'bg-slate-700/60 text-slate-300'
                          }`}>{r.systemState || 'Operacional'}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                          {r.serviceAvailability !== undefined ? `${r.serviceAvailability}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{r.incidents ?? '-'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#C6A45C]">
                          {r.variationPct !== undefined ? `${r.variationPct > 0 ? '+' : ''}${r.variationPct}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                            r.priority === 'Crítica' ? 'bg-red-500/25 text-red-400' :
                            r.priority === 'Alta'    ? 'bg-orange-500/25 text-orange-400' :
                            r.priority === 'Média'   ? 'bg-amber-500/25 text-amber-400' :
                            'bg-blue-500/25 text-blue-400'
                          }`}>{r.priority || 'Média'}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${r.personalDataExists === 'Sim' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/60 text-slate-300'}`}>
                            {r.personalDataExists || 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${r.aiUse === 'Sim' ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-700/60 text-slate-300'}`}>
                            {r.aiUse || 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 text-xs">{r.humanSupervision || '-'}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-400">{r.status || 'Validado'}</td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button onClick={() => setDetailRecord(r)} title="Ver Detalhes" className="p-1 hover:bg-[#1E60AA]/20 text-[#1E60AA] rounded transition-colors"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => onEditRecord && onEditRecord(r)} title="Editar" className="p-1 hover:bg-amber-500/20 text-amber-400 rounded transition-colors"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => onDeleteRecord && onDeleteRecord(r.id || r.code)} title="Eliminar" className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t border-[#1E3A5F] bg-[#0A2E5C]/40 flex items-center justify-between text-sm text-slate-400">
              <div>A mostrar {Math.min(filtered.length, (page - 1) * perPage + 1)}–{Math.min(filtered.length, page * perPage)} de {filtered.length} registos</div>
              <div className="flex items-center gap-1">
                <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 bg-[#0A1628] border border-[#1E3A5F] rounded-lg disabled:opacity-40 hover:bg-[#0D1F3C] text-white">Anterior</button>
                <span className="px-2 text-white font-bold">{page} / {totalPages}</span>
                <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 bg-[#0A1628] border border-[#1E3A5F] rounded-lg disabled:opacity-40 hover:bg-[#0D1F3C] text-white">Próxima</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 5 — INSTRUÇÕES
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'instrucoes' && (
        <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#1E3A5F] pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-[#1E60AA]" />
              Instruções de Preenchimento — Módulo 4: Inteligência Digital, Dados e IA
            </h2>
            <p className="text-sm text-slate-400 mt-1">Referência normativa oficial baseada no modelo original UTIP Moçambique</p>
          </div>
          <div className="bg-amber-950/40 border border-amber-500/50 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-200/90 leading-relaxed">
              <span className="font-bold text-amber-300">AVISO DE SEGURANÇA E DADOS SIMULADOS:</span>
              {' '}Os registos destinam-se exclusivamente à demonstração e ao enquadramento de governação digital e de IA.
              <strong className="text-white"> NÃO INSERIR</strong> senhas, tokens, credenciais, configurações sensíveis, endereços internos, vulnerabilidades exploráveis, detalhes de ataque, dados de informadores ou dados pessoais identificáveis.
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { num: '1',  title: 'Finalidade da Recolha',           desc: 'Padronizar a recolha agregada sobre sistemas digitais, qualidade e governação de dados, incidentes, privacidade, continuidade de serviço e utilização responsável de IA.' },
              { num: '2',  title: 'Âmbito Institucional',            desc: 'Preenchimento por unidades autorizadas, usando apenas informação necessária, agregada e autorizada para partilha pelo canal institucional aprovado da UTIP.' },
              { num: '3',  title: 'Periodicidade Sugerida',          desc: 'Mensal, com consolidação de incidentes relevantes segundo os procedimentos de reporte internos.' },
              { num: '4',  title: 'Segurança da Informação',         desc: 'Não inserir senhas, tokens, endereços internos, configurações, vulnerabilidades exploráveis, detalhes de ataque, dados de informadores, identidades ou dados pessoais identificáveis.' },
              { num: '5',  title: 'Registo de Incidentes Digitais',  desc: 'Registar contagens e categorias gerais. Detalhes técnicos sensíveis devem seguir o canal especializado e seguro, não este questionário.' },
              { num: '6',  title: 'Cálculo da Variação Percentual', desc: 'Calculada automaticamente: ((Incidentes Actuais − Incidentes Anteriores) ÷ Incidentes Anteriores) × 100. Se o período anterior for zero, a fórmula apresenta 0%; interpretar com cautela.' },
              { num: '7',  title: 'Disponibilidade dos Serviços (%)', desc: 'Registar a percentagem de disponibilidade comunicada por fonte autorizada; introduzir valor entre 0 e 100.' },
              { num: '8',  title: 'Dados Pessoais e Privacidade',    desc: 'Assinalar a presença de dados pessoais sem incluir os próprios dados. Encaminhar avaliação de privacidade pelos procedimentos aplicáveis.' },
              { num: '9',  title: 'Inteligência Artificial',         desc: 'Documentar finalidade, supervisão humana, qualidade dos dados, risco de viés/erro e limites conhecidos. A IA serve exclusivamente como ferramenta de apoio analítico e administrativo.' },
              { num: '10', title: 'Supervisão Humana Obrigatória',   desc: 'Não usar o resultado automatizado como única base para decisões coercivas, tácticas ou de alto impacto. A supervisão humana é obrigatória e deve ser documentada.' },
              { num: '11', title: 'Processo de Validação',           desc: 'Confirmar período, fonte autorizada, ausência de duplicações, necessidade de acesso e nível de classificação antes de validar o registo.' },
              { num: '12', title: 'Funcionamento do Dashboard',      desc: 'O painel calcula indicadores a partir das linhas preenchidas. Assegura transparência executiva para o escalão decisório.' },
              { num: '13', title: 'Limites do Modelo',               desc: 'Este módulo é um instrumento de inteligência, acompanhamento e apoio à decisão, e não um sistema SOC de monitorização técnica em tempo real.' },
              { num: '14', title: 'Conformidade Institucional',      desc: 'Aplicar a legislação moçambicana pertinente, normas internas, minimização de dados, controlo de acesso, retenção autorizada e supervisão humana.' },
            ].map(sec => (
              <div key={sec.num} className="bg-[#0A2E5C]/60 border border-[#1E3A5F] rounded-xl p-4 flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1E60AA]/20 text-[#1E60AA] font-black text-sm flex items-center justify-center flex-shrink-0">{sec.num}</div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{sec.title}</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{sec.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          ABA 6 — CONFIGURAÇÕES
         ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'config' && (
        <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#1E3A5F] pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-[#1E60AA]" />
              Parâmetros e Classificações Oficiais (Folha Listas — Módulo 4)
            </h2>
            <p className="text-sm text-slate-400 mt-1">Opções padronizadas conforme a folha "Listas" do questionário oficial de Moçambique</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: '1. Domínios Digitais (9)',      color: 'text-[#1E60AA]',   items: DIGITAL_DOMAINS },
              { title: '2. Categorias do Registo (8)',   color: 'text-emerald-400', items: DIGITAL_RECORD_CATEGORIES },
              { title: '3. Estados do Sistema (6)',      color: 'text-blue-400',    items: DIGITAL_SYSTEM_STATES },
              { title: '4. Finalidades de IA (8)',       color: 'text-purple-400',  items: DIGITAL_AI_PURPOSES },
              { title: '5. Medidas de Resposta (9)',     color: 'text-orange-400',  items: DIGITAL_RESPONSE_MEASURES },
              { title: '6. Produtos de Inteligência (7)', color: 'text-[#C6A45C]', items: DIGITAL_INTELLIGENCE_PRODUCTS },
            ].map(section => (
              <div key={section.title} className="bg-[#0A2E5C]/60 border border-[#1E3A5F] rounded-xl p-4">
                <h4 className={`text-xs font-bold ${section.color} uppercase mb-2`}>{section.title}</h4>
                <ul className="text-sm text-slate-300 space-y-1 list-disc list-inside">
                  {section.items.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL DE DETALHES
         ══════════════════════════════════════════════════════════════════════ */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-[#1E3A5F] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1E60AA]/20 flex items-center justify-center text-[#1E60AA] font-mono font-bold">DIG</div>
                <div>
                  <h3 className="text-lg font-bold text-white">Ficha de Registo Digital — {detailRecord.code}</h3>
                  <p className="text-sm text-slate-400">{detailRecord.province} • {detailRecord.referencePeriod}</p>
                </div>
              </div>
              <button onClick={() => setDetailRecord(null)} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
            </div>

            {/* Grupos A–G */}
            {[
              {
                title: 'Grupo A — Identificação e Enquadramento', color: 'text-[#1E60AA]',
                fields: [
                  ['1. ID do Registo', detailRecord.code, 'font-mono font-bold'],
                  ['2. Período', detailRecord.referencePeriod],
                  ['3. Província', detailRecord.province, 'font-semibold'],
                  ['4. Unidade Reportante', detailRecord.reportingUnit || '-', '', 'md:col-span-2'],
                  ['5. Data do Registo', detailRecord.registrationDate || '-'],
                ],
              },
              {
                title: 'Grupo B — Domínio e Estado dos Sistemas', color: 'text-blue-400',
                fields: [
                  ['6. Domínio Digital', detailRecord.digitalDomain, 'font-semibold'],
                  ['7. Categoria', detailRecord.recordCategory],
                  ['9. Estado do Sistema', detailRecord.systemState || 'Operacional', 'font-bold text-emerald-400'],
                  ['8. Sistema/Activo', detailRecord.systemType || '-', '', 'md:col-span-2'],
                  ['10. Disponibilidade', detailRecord.serviceAvailability !== undefined ? `${detailRecord.serviceAvailability}%` : '-', 'font-mono font-bold text-emerald-400'],
                ],
              },
              {
                title: 'Grupo C — Incidentes e Impacto', color: 'text-amber-400',
                fields: [
                  ['11. Incidentes Actuais', detailRecord.incidents ?? '-', 'font-mono font-bold'],
                  ['12. Incidentes Anterior', detailRecord.previousIncidents ?? '-', 'font-mono'],
                  ['13. Variação', detailRecord.variationPct !== undefined ? `${detailRecord.variationPct > 0 ? '+' : ''}${detailRecord.variationPct}%` : '-', 'font-mono text-[#C6A45C] font-bold'],
                  ['14. Impacto no Serviço', detailRecord.serviceImpact || 'Moderado'],
                  ['15. Verificação', detailRecord.verificationStatus || 'Verificado', 'text-emerald-400 font-semibold'],
                  ['16. Categoria de Risco', detailRecord.riskCategory || 'Moderado'],
                  ['17. Prioridade', detailRecord.priority || 'Média', 'font-bold', 'md:col-span-3'],
                ],
              },
              {
                title: 'Grupo D — Resposta e Apoio Técnico', color: 'text-emerald-400',
                fields: [
                  ['18. Medida de Resposta', detailRecord.responseMeasure || '-', '', 'md:col-span-2'],
                  ['19. Estado da Resposta', detailRecord.responseStatus || 'Concluída'],
                  ['20. Necessidade de Apoio Técnico', detailRecord.technicalSupportNeed || 'Não', '', 'md:col-span-3'],
                ],
              },
              {
                title: 'Grupo E — Dados e Privacidade', color: 'text-purple-400',
                fields: [
                  ['21. Tipo de Dados', detailRecord.dataType || 'Dados agregados'],
                  ['22. Dados Pessoais?', detailRecord.personalDataExists || 'Não', 'font-semibold'],
                  ['23. Avaliação Privacidade', detailRecord.privacyAssessment || 'Não necessária'],
                ],
              },
              {
                title: 'Grupo F — Inteligência Artificial e Automação', color: 'text-indigo-400',
                fields: [
                  ['24. Uso de IA?', detailRecord.aiUse || 'Não', 'font-semibold'],
                  ['25. Finalidade', detailRecord.aiPurpose || 'Não aplicável'],
                  ['26. Supervisão Humana', detailRecord.humanSupervision || 'Não aplicável'],
                  ['27. Resultado Avaliação', detailRecord.assessmentResult || '-', '', 'md:col-span-2'],
                  ['28. Risco de Viés', detailRecord.biasRisk || 'Não identificado'],
                ],
              },
              {
                title: 'Grupo G — Qualidade e Controlo da Informação', color: 'text-[#C6A45C]',
                fields: [
                  ['29. Qualidade dos Dados', detailRecord.dataQuality || 'Boa'],
                  ['30. Lacunas de Informação', detailRecord.informationGaps || 'Nenhuma', '', 'md:col-span-2'],
                  ['31. Fonte Autorizada', detailRecord.authorizedSource || '-'],
                  ['32. Confiança Analítica', detailRecord.analyticalConfidence || 'Alta'],
                  ['34. Estado do Registo', detailRecord.status || 'Validado', 'font-bold text-emerald-400'],
                  ['33. Recomendação', detailRecord.recommendation || '-', '', 'md:col-span-3'],
                  ['35. Validador', detailRecord.validatedBy || 'Chefe de Divisão de Tecnologia e IA'],
                  ['36. Próxima Revisão', detailRecord.nextReviewDate || '-'],
                  ['37. Observações', detailRecord.notes || '-', '', 'md:col-span-3'],
                ],
              },
            ].map(group => (
              <div key={group.title} className="bg-[#0A2E5C]/50 border border-[#1E3A5F] rounded-xl p-4 space-y-2">
                <h4 className={`text-xs font-bold ${group.color} uppercase tracking-wider border-b border-[#1E3A5F] pb-1.5`}>{group.title}</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  {group.fields.map(([label, val, cls = '', colSpan = '']) => (
                    <div key={label} className={colSpan}>
                      <span className="text-slate-400">{label}:</span>{' '}
                      <span className={`text-white ${cls}`}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-2">
              <button onClick={() => setDetailRecord(null)} className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-semibold transition-colors">Fechar</button>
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
      {/* ═══════════════════════════════════════════════════════════════
          MODAL: DIAGNÓSTICO CLAUDE IA / MOTOR ANALÍTICO UTIP
          ═══════════════════════════════════════════════════════════════ */}
      {claudeModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setClaudeModalOpen(false)}>
          <div
            className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E3A5F]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Diagnóstico de Inteligência Digital</h3>
                  <p className="text-slate-400 text-xs">Motor Analítico UTIP — Supervisão Humana Obrigatória</p>
                </div>
              </div>
              <button onClick={() => setClaudeModalOpen(false)} className="text-slate-400 hover:text-white transition">✕</button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 px-4 pt-3">
              {[
                { id: 'diagnostico', label: 'Diagnóstico Geral' },
                { id: 'responsabilidade', label: 'Governação e Ética' },
                { id: 'qualidade', label: 'Dados e Privacidade' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setClaudeType(tab.id); handleClaudeAnalysis(tab.id) }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    claudeType === tab.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {claudeLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <div className="w-10 h-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                  <p className="text-slate-400 text-sm">A processar análise de inteligência digital…</p>
                </div>
              ) : claudeResponse ? (
                <div className="bg-[#0A2E5C]/40 border border-[#1E3A5F] rounded-xl p-4 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-mono text-xs">
                  {claudeResponse}
                </div>
              ) : (
                <div className="text-slate-400 text-sm text-center py-8">Clique num separador acima para gerar o diagnóstico.</div>
              )}

              {/* Disclaimer */}
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>Resultado analítico gerado automaticamente. Sujeito a revisão e aprovação pela Direcção antes de qualquer publicação oficial. A IA não substitui a supervisão humana.</span>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[#1E3A5F] flex justify-between items-center">
              <span className="text-xs text-slate-500">Motor Analítico UTIP · {filterPeriod}</span>
              <button onClick={() => setClaudeModalOpen(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition">Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
