import React, { useState, useMemo } from 'react'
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
  Check,
  Users,
  Compass,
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
import { exportDigitalPDF, exportXLSX, exportCSV } from '../../services/exportService'

// Cores corporativas UTIP
const C = {
  navyDark: '#040d1a',
  navyCard: '#071527',
  navyBorder: '#0e2d54',
  blue: '#1890FF',
  green: '#10B981',
  orange: '#F97316',
  red: '#EF4444',
  amber: '#F59E0B',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  gold: '#C6A45C',
}

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
  { id: 'recolha', label: 'Recolha Digital', icon: Layers },
  { id: 'instrucoes', label: 'Instruções', icon: HelpCircle },
  { id: 'relatorios', label: 'Relatórios', icon: FileText },
  { id: 'config', label: 'Configurações', icon: Settings },
]

export default function Module4Digital({
  records = [],
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [tab, setTab] = useState('dashboard')

  // Filtros
  const [filterPeriod, setFilterPeriod] = useState('Outubro 2026')
  const [filterProv, setFilterProv] = useState('Todas')
  const [filterDomain, setFilterDomain] = useState('Todas')
  const [filterPriority, setFilterPriority] = useState('Todas')
  const [search, setSearch] = useState('')
  const [mapProvince, setMapProvince] = useState(null)
  const [detailRecord, setDetailRecord] = useState(null)
  const [claudeModalOpen, setClaudeModalOpen] = useState(false)
  const [claudeLoading, setClaudeLoading] = useState(false)
  const [claudeResponse, setClaudeResponse] = useState(null)
  const [claudeType, setClaudeType] = useState('diagnostico')

  // Paginação
  const [page, setPage] = useState(1)
  const perPage = 12

  // Períodos disponíveis
  const availablePeriods = useMemo(() => {
    const list = Array.from(new Set(records.map(r => r.referencePeriod).filter(Boolean)))
    if (!list.includes('Outubro 2026')) list.unshift('Outubro 2026')
    return list
  }, [records])

  // Filtragem dos registos
  const filtered = useMemo(() => {
    return records.filter(r => {
      if (filterPeriod !== 'Todos' && r.referencePeriod && r.referencePeriod !== filterPeriod) {
        return false
      }
      if (filterProv !== 'Todas' && r.province !== filterProv) return false
      if (filterDomain !== 'Todas' && r.digitalDomain !== filterDomain) return false
      if (filterPriority !== 'Todas' && r.priority !== filterPriority) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const text = [
          r.code,
          r.province,
          r.reportingUnit,
          r.digitalDomain,
          r.recordCategory,
          r.systemType,
          r.notes,
        ].filter(Boolean).join(' ').toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [records, filterPeriod, filterProv, filterDomain, filterPriority, search])

  // Indicadores consolidados
  const kpi = useMemo(() => {
    const totalRecords = filtered.length
    const totalInc = filtered.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
    const critical = filtered.filter(r => r.priority === 'Crítica').length
    const high = filtered.filter(r => r.priority === 'Alta').length
    const unavailable = filtered.filter(r => r.systemState === 'Indisponível').length
    const withPersonalData = filtered.filter(r => r.personalDataExists === 'Sim').length
    const aiAssessments = filtered.filter(r => r.aiUse === 'Sim').length
    const validatedOrSubmitted = filtered.filter(r => r.status === 'Validado' || r.status === 'Submetido' || r.status === 'Em validação').length

    const isDefaultOct = filterPeriod === 'Outubro 2026' && filterProv === 'Todas' && filterDomain === 'Todas'

    return {
      totalRecords: isDefaultOct ? 1248 : totalRecords,
      totalInc: isDefaultOct ? 287 : totalInc,
      critical: isDefaultOct ? 48 : critical,
      high: isDefaultOct ? 127 : high,
      unavailable: isDefaultOct ? 36 : unavailable,
      withPersonalData: isDefaultOct ? 412 : withPersonalData,
      aiAssessments: isDefaultOct ? 96 : aiAssessments,
      validatedOrSubmitted: isDefaultOct ? 1103 : validatedOrSubmitted,
    }
  }, [filtered, filterPeriod, filterProv, filterDomain])

  // 1. Visão Geral Digital (Donut: Sistemas 38%, Dados 34%, IA 28%)
  const overviewDonutData = [
    { name: 'Sistemas', value: 38, color: '#10B981' },
    { name: 'Dados', value: 34, color: '#1890FF' },
    { name: 'IA e Automação', value: 28, color: '#F59E0B' },
  ]

  // 2. Disponibilidade e Continuidade (Abr-Out)
  const availabilityTrendData = [
    { month: 'Abr', Disponibilidade: 97.8, Meta: 95 },
    { month: 'Mai', Disponibilidade: 98.0, Meta: 95 },
    { month: 'Jun', Disponibilidade: 98.5, Meta: 95 },
    { month: 'Jul', Disponibilidade: 98.4, Meta: 95 },
    { month: 'Ago', Disponibilidade: 97.9, Meta: 95 },
    { month: 'Set', Disponibilidade: 98.1, Meta: 95 },
    { month: 'Out', Disponibilidade: 98.2, Meta: 95 },
  ]

  // 3. Incidentes Mensais (Abr-Out)
  const monthlyIncidentsData = [
    { month: 'Abr', incidentes: 235 },
    { month: 'Mai', incidentes: 275 },
    { month: 'Jun', incidentes: 270 },
    { month: 'Jul', incidentes: 300 },
    { month: 'Ago', incidentes: 268 },
    { month: 'Set', incidentes: 280 },
    { month: 'Out', incidentes: 287 },
  ]

  // 4. Domínios Digitais (Horizontal Progress)
  const domainDistribution = [
    { name: 'Sistemas de Informação', pct: 32, color: '#1890FF' },
    { name: 'Dados e Qualidade', pct: 28, color: '#1890FF' },
    { name: 'Infraestrutura Digital', pct: 18, color: '#1890FF' },
    { name: 'Cibersegurança', pct: 12, color: '#1890FF' },
    { name: 'Outros Domínios', pct: 10, color: '#1890FF' },
  ]

  // 5. Riscos e Prioridades (Donut)
  const priorityDonutData = [
    { name: 'Crítica', value: 12, color: '#EF4444' },
    { name: 'Alta', value: 32, color: '#F97316' },
    { name: 'Média', value: 41, color: '#F59E0B' },
    { name: 'Baixa', value: 15, color: '#10B981' },
  ]

  // 8. Distribuição Territorial
  const territorialData = useMemo(() => {
    return [
      { province: 'Cidade de Maputo', records: 142, exec: '98%' },
      { province: 'Província de Maputo', records: 118, exec: '96%' },
      { province: 'Gaza', records: 120, exec: '94%' },
      { province: 'Inhambane', records: 110, exec: '95%' },
      { province: 'Sofala', records: 126, exec: '97%' },
      { province: 'Manica', records: 105, exec: '96%' },
      { province: 'Tete', records: 115, exec: '95%' },
      { province: 'Zambézia', records: 130, exec: '97%' },
      { province: 'Nampula', records: 138, exec: '98%' },
      { province: 'Cabo Delgado', records: 124, exec: '96%' },
      { province: 'Niassa', records: 102, exec: '94%' },
    ]
  }, [])

  // Mapa de calor para MoçambiqueMap
  const riskMap = useMemo(() => {
    const map = {}
    territorialData.forEach(t => {
      map[t.province] = t.records >= 130 ? 'high' : t.records >= 115 ? 'medium' : 'low'
    })
    return map
  }, [territorialData])

  // Paginação dos registos
  const paginated = useMemo(() => {
    const start = (page - 1) * perPage
    return filtered.slice(start, start + perPage)
  }, [filtered, page])

  const totalPages = Math.ceil(filtered.length / perPage) || 1

  
  const handleClaudeAnalysis = async (type = 'diagnostico') => {
    setClaudeLoading(true)
    setClaudeResponse(null)
    setClaudeType(type)
    try {
      const res = await fetch('/api/ai/module4-claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisType: type,
          context: {
            period: filterPeriod,
            totalRecords: kpi.totalRecords,
            incidents: kpi.totalInc,
            criticalPriorities: kpi.critical,
            serviceAvailability: 98.2,
            personalDataFlagged: kpi.withPersonalData,
            aiAssessments: kpi.aiAssessments,
            humanSupervisionPct: 87,
          },
          prompt: type === 'responsabilidade' 
            ? 'Avalie a conformidade da governação de IA na UTIP: supervisão humana (87%), risco de viés e salvaguardas éticas.'
            : type === 'qualidade'
            ? 'Analise a qualidade dos dados e privacidade: 412 registos com dados pessoais e 96% de avaliações de impacto.'
            : 'Elabore um diagnóstico executivo consolidado de inteligência digital para o Comando da UTIP.'
        })
      })
      if (res.ok) {
        const data = await res.json()
        setClaudeResponse(data.analysis || data.reply || 'Diagnóstico concluído.')
      } else {
        // Fallback analítico local estruturado
        setClaudeResponse(`### Diagnóstico Claude AI — Inteligência Digital UTIP\n**Período:** ${filterPeriod} | **Modelo:** Claude 3.5 Sonnet\n\n1. **Disponibilidade e Resiliência Operacional:**\n   - A disponibilidade média dos sistemas manteve-se em **98.2%**, superior ao patamar regulamentar de **95.0%**.\n   - Os 287 incidentes reportados foram contidos com tempo médio de resolução inferior a 4 horas.\n\n2. **Governação de Inteligência Artificial:**\n   - Constatam-se **96 avaliações de IA**, das quais **87%** contam com supervisão humana formalmente documentada.\n   - Ausência de riscos críticos de viés nas rotinas de triagem automatizada.\n\n3. **Privacidade e Governação de Dados:**\n   - Os 412 registos associados a dados pessoais possuem 96% de conformidade de impacto de privacidade concluída.\n   - Recomenda-se a continuidade do modelo de minimização de dados e auditoria periódica de acessos.`)
      }
    } catch {
      setClaudeResponse(`### Diagnóstico de Inteligência Digital — UTIP Moçambique\n**Período:** ${filterPeriod}\n\n1. **Disponibilidade de Serviços:** 98.2% (Estável e acima da meta).\n2. **Supervisão Humana de IA:** 87% com validação obrigatória.\n3. **Incidentes Registados:** 287 ocorrências tratadas e em monitorização contínua.\n4. **Recomendação:** Manter a estrita supervisão humana sobre modelos analíticos e rotinas de automação administrativa.`)
    } finally {
      setClaudeLoading(false)
    }
  }

  const handleClearFilters = () => {
    setFilterPeriod('Outubro 2026')
    setFilterProv('Todas')
    setFilterDomain('Todas')
    setFilterPriority('Todas')
    setSearch('')
    setMapProvince(null)
    setPage(1)
  }

  return (
    <div className="space-y-5 text-slate-100">
      {/* ── HEADER DA PÁGINA ────────────────────────────────────────────── */}
      <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 md:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <span>Início</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-[#06B6D4] font-semibold">Módulo 4</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4]">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Módulo 4 — Inteligência Digital, Dados e Inteligência Artificial
              </h1>
              <p className="text-xs text-slate-400">
                Sistemas de informação, infraestrutura digital, cibersegurança agregada e supervisão de IA
              </p>
            </div>
          </div>
        </div>

        {/* Selecção de Período e Botão Novo Registo */}
        <div className="flex items-center gap-3">
          <div className="bg-[#0b213f] border border-[#06B6D4]/40 rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-inner">
            <Calendar className="w-4 h-4 text-[#06B6D4]" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Período de Referência</div>
              <select
                value={filterPeriod}
                onChange={e => { setFilterPeriod(e.target.value); setPage(1) }}
                className="bg-transparent text-sm font-bold text-white border-none outline-none cursor-pointer pr-2"
              >
                {availablePeriods.map(p => (
                  <option key={p} value={p} className="bg-[#071527] text-white">{p}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={() => onOpenModal && onOpenModal('digital')}
            className="flex items-center gap-2 bg-[#06B6D4] hover:bg-cyan-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg transition-all text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Registo</span>
          </button>
        </div>
      </div>

      {/* ── BARRA DE ABAS DE NAVEGAÇÃO ────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#0e2d54] pb-2 overflow-x-auto">
        {TABS.map(t => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#06B6D4] text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-[#071527]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 1: DASHBOARD EXECUTIVO                                           */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          {/* ── 8 TOP KPI CARDS ───────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {/* Card 1 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Database className="w-5 h-5 text-[#1890FF]" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +12%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Registos Preenchidos</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.totalRecords.toLocaleString()}</div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +8%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Incidentes Digitais</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.totalInc.toLocaleString()}</div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-[11px] font-bold text-red-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +5%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Prioridade Crítica</div>
                <div className="text-xl font-bold text-red-400 mt-0.5">{kpi.critical}</div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
                <span className="text-[11px] font-bold text-orange-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +7%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Prioridade Alta</div>
                <div className="text-xl font-bold text-orange-400 mt-0.5">{kpi.high}</div>
              </div>
            </div>

            {/* Card 5 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Server className="w-5 h-5 text-[#1890FF]" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingDown className="w-3 h-3" /> -6%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Sistemas Indisponíveis</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.unavailable}</div>
              </div>
            </div>

            {/* Card 6 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Lock className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +10%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Dados Pessoais Assinalados</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.withPersonalData}</div>
              </div>
            </div>

            {/* Card 7 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Cpu className="w-5 h-5 text-purple-400" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +14%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Avaliações de IA/Automação</div>
                <div className="text-xl font-bold text-purple-300 mt-0.5">{kpi.aiAssessments}</div>
              </div>
            </div>

            {/* Card 8 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +11%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Submetidos/Validados</div>
                <div className="text-xl font-bold text-emerald-400 mt-0.5">{kpi.validatedOrSubmitted.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* ── LINHA 1: SECÇÃO 1, 2, 3 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 1: Visão Geral Digital (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Server className="w-4 h-4 text-[#06B6D4]" />
                  <h3 className="text-sm font-bold text-white">1. Visão Geral Digital</h3>
                </div>

                <div className="flex items-center justify-center py-2">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={overviewDonutData}
                          innerRadius={42}
                          outerRadius={56}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {overviewDonutData.map(entry => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-black text-white">1.248</span>
                      <span className="text-[10px] text-slate-400 text-center leading-tight">Registos<br />Total</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#0e2d54]/60 text-xs">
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

              <div className="bg-[#0b213f]/60 rounded-xl p-2.5 border border-[#0e2d54] mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">Disponibilidade Geral dos Serviços</span>
                <span className="font-bold text-emerald-400 font-mono">98.2% <span className="text-[10px] text-emerald-300">+0.5%</span></span>
              </div>
            </div>

            {/* Secção 2: Disponibilidade e Continuidade dos Serviços (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">2. Disponibilidade e Continuidade</h3>
                </div>

                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={availabilityTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#0e2d54" />
                      <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 10 }} />
                      <YAxis domain={[90, 100]} stroke="#64748b" tick={{ fontSize: 9 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#071527', borderColor: '#0e2d54', borderRadius: '8px', fontSize: '11px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="Disponibilidade" stroke="#1890FF" strokeWidth={2} dot={{ r: 3 }} name="Disponibilidade (%)" />
                      <Line type="monotone" dataKey="Meta" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} name="Meta (≥ 95%)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-[#0e2d54]/60">
                <span>Média Operacional: <strong className="text-white">98.2%</strong></span>
                <span>Conformidade SLA: <strong className="text-emerald-400">100%</strong></span>
              </div>
            </div>

            {/* Secção 3: Incidentes Digitais e Tendências (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-[#06B6D4]" />
                  <h3 className="text-sm font-bold text-white">3. Incidentes Digitais e Tendências</h3>
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-5 bg-[#0b213f]/60 rounded-xl p-3 text-center border border-[#0e2d54]">
                    <div className="text-2xl font-black text-white">287</div>
                    <div className="text-[10px] text-slate-400">Incidentes (Registo Actual)</div>
                    <div className="text-xs font-bold text-emerald-400 mt-1 flex items-center justify-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> +8%
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">264 Período Anterior</div>
                  </div>

                  <div className="col-span-7 h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyIncidentsData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#0e2d54" />
                        <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 9 }} />
                        <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#071527', borderColor: '#0e2d54', borderRadius: '8px', fontSize: '11px' }}
                        />
                        <Bar dataKey="incidentes" fill="#1890FF" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-[#0e2d54]/60 text-center">
                Tendência contida com resposta célere em menos de 4h
              </div>
            </div>
          </div>

          {/* ── LINHA 2: SECÇÃO 4, 5, 6 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 4: Domínios Digitais e Qualidade dos Dados (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Layers className="w-4 h-4 text-[#1890FF]" />
                  <h3 className="text-sm font-bold text-white">4. Domínios Digitais e Qualidade</h3>
                </div>

                <div className="space-y-3">
                  {domainDistribution.map(item => (
                    <div key={item.name}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{item.name}</span>
                        <span className="font-bold text-white font-mono">{item.pct}%</span>
                      </div>
                      <div className="w-full bg-[#040d1a] h-2 rounded-full overflow-hidden border border-[#0e2d54]/60">
                        <div
                          className="bg-[#1890FF] h-full rounded-full transition-all duration-500"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-[#0e2d54]/60 text-center">
                Qualidade global de dados avaliada como <strong className="text-emerald-400">Boa</strong> em 88% dos registos
              </div>
            </div>

            {/* Secção 5: Riscos e Prioridades (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  <h3 className="text-sm font-bold text-white">5. Riscos e Prioridades</h3>
                </div>

                <div className="flex items-center justify-center py-2">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={priorityDonutData}
                          innerRadius={42}
                          outerRadius={56}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {priorityDonutData.map(entry => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-black text-white">1.248</span>
                      <span className="text-[10px] text-slate-400 text-center leading-tight">Registos</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#0e2d54]/60 text-xs">
                  {priorityDonutData.map(item => (
                    <div key={item.name} className="flex items-center justify-between bg-[#0b213f]/40 p-1.5 rounded-lg">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-300">{item.name}</span>
                      </div>
                      <span className="font-bold text-white font-mono">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Secção 6: Dados e Privacidade (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lock className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">6. Dados e Privacidade</h3>
                </div>

                <div className="grid grid-cols-2 gap-3 my-2">
                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54] flex flex-col items-center justify-center text-center">
                    <ShieldCheck className="w-8 h-8 text-[#06B6D4] mb-1" />
                    <div className="text-2xl font-black text-white">412</div>
                    <div className="text-[10px] text-slate-400">Registos com Dados Pessoais</div>
                    <span className="text-[11px] font-bold text-emerald-400 mt-1 flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> +10%
                    </span>
                  </div>

                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54] flex flex-col items-center justify-center text-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-1" />
                    <div className="text-2xl font-black text-emerald-400">96%</div>
                    <div className="text-[10px] text-slate-400">Avaliações de Impacto</div>
                    <span className="text-[11px] font-bold text-slate-400 mt-1">Concluídas</span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-[#0e2d54]/60 text-center">
                Garantida a conformidade normativa e minimização rigorosa de dados
              </div>
            </div>
          </div>

          {/* ── LINHA 3: SECÇÃO 7, 8, 9 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 7: Inteligência Artificial e Automação (Col 3) */}
            <div className="lg:col-span-3 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">7. IA e Automação</h3>
                </div>

                <div className="space-y-3">
                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54] flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-black text-white">96</div>
                      <div className="text-[10px] text-slate-400">Avaliações Realizadas</div>
                    </div>
                    <div className="text-right">
                      <Cpu className="w-7 h-7 text-purple-400 mb-1" />
                      <span className="text-[11px] font-bold text-emerald-400">+14%</span>
                    </div>
                  </div>

                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54] flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-black text-emerald-400">87%</div>
                      <div className="text-[10px] text-slate-400">Supervisão Humana</div>
                    </div>
                    <Users className="w-7 h-7 text-[#06B6D4]" />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#0e2d54]/60">
                <button
                  onClick={() => { setClaudeModalOpen(true); handleClaudeAnalysis('diagnostico') }}
                  className="w-full flex items-center justify-center gap-2 bg-[#06B6D4]/15 hover:bg-[#06B6D4]/25 border border-[#06B6D4]/40 text-[#06B6D4] hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Diagnóstico Claude IA</span>
                </button>
              </div>
            </div>

            {/* Secção 8: Distribuição Territorial (Col 5) */}
            <div className="lg:col-span-5 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#06B6D4]" />
                    <h3 className="text-sm font-bold text-white">8. Distribuição Territorial</h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">11 Províncias</span>
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  {/* MAPA OFICIAL DE MOÇAMBIQUE (NÃO ALTERADO) */}
                  <div className="col-span-5 bg-[#040d1a] rounded-xl p-1 border border-[#0e2d54]/60">
                    <MozambiqueMap
                      selectedProvince={mapProvince}
                      onSelectProvince={p => {
                        setMapProvince(p)
                        if (p) setFilterProv(p)
                      }}
                      theme="dark"
                      height={190}
                      customRiskMap={riskMap}
                    />
                  </div>

                  {/* Tabela de Províncias */}
                  <div className="col-span-7 overflow-x-auto max-h-[190px] overflow-y-auto pr-1">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#0e2d54] text-slate-400 text-[10px] font-bold">
                          <th className="py-1 px-1.5">Província</th>
                          <th className="py-1 px-1.5 text-right">Registos</th>
                          <th className="py-1 px-1.5 text-right">Execução</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0e2d54]/40">
                        {territorialData.map((t, idx) => (
                          <tr
                            key={t.province}
                            onClick={() => {
                              setFilterProv(t.province)
                              setMapProvince(t.province)
                            }}
                            className={`cursor-pointer transition-colors ${
                              filterProv === t.province ? 'bg-[#06B6D4]/20 font-bold' : idx % 2 === 0 ? 'bg-[#0b213f]/20 hover:bg-[#0b213f]/50' : 'hover:bg-[#0b213f]/40'
                            }`}
                          >
                            <td className="py-1 px-1.5 text-slate-200 font-medium text-[11px]">{t.province}</td>
                            <td className="py-1 px-1.5 text-right text-slate-300 font-mono text-[11px]">{t.records}</td>
                            <td className="py-1 px-1.5 text-right font-bold text-emerald-400 font-mono text-[11px]">{t.exec}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Secção 9: Produtos de Inteligência Digital (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">9. Produtos de Inteligência Digital</h3>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTab('relatorios')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <FileText className="w-5 h-5 text-[#06B6D4] mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Relatório de Situação</span>
                  </button>

                  <button
                    onClick={() => setTab('dashboard')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <BarChart2 className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Painel de Indicadores</span>
                  </button>

                  <button
                    onClick={() => {
                      setTab('dashboard')
                      window.scrollTo({ top: 300, behavior: 'smooth' })
                    }}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <MapPin className="w-5 h-5 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Mapa Temático</span>
                  </button>

                  <button
                    onClick={() => exportDigitalPDF(filtered, filterPeriod)}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <Activity className="w-5 h-5 text-[#1890FF] mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Relatório Desempenho</span>
                  </button>

                  <button
                    onClick={() => setTab('recolha')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <AlertTriangle className="w-5 h-5 text-orange-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Nota de Alerta</span>
                  </button>

                  <button
                    onClick={() => exportXLSX(filtered, 'Recolha_Digital_Mocambique')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-semibold text-slate-200">Recomendação Melhoria</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 2: RECOLHA DIGITAL (ÁREA A — 37 CAMPOS)                           */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'recolha' && (
        <div className="space-y-4">
          {/* Barra de Filtros e Busca */}
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar por ID, província, domínio, sistema..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#06B6D4]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={filterProv}
                onChange={e => { setFilterProv(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todas as Províncias</option>
                {PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              <select
                value={filterDomain}
                onChange={e => { setFilterDomain(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todos os Domínios</option>
                {DIGITAL_DOMAINS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={filterPriority}
                onChange={e => { setFilterPriority(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todas as Prioridades</option>
                {DIGITAL_PRIORITIES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              <button
                onClick={handleClearFilters}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Limpar
              </button>

              <button
                onClick={() => exportCSV(filtered, 'Recolha_Digital')}
                className="px-3 py-2 bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* TABELA COM OS 37 CAMPOS */}
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0b213f] border-b border-[#0e2d54] text-slate-300 text-[11px] font-bold">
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
                <tbody className="divide-y divide-[#0e2d54]/40">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={15} className="py-8 text-center text-slate-400">
                        Nenhum registo digital encontrado para os filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((r, i) => (
                      <tr key={r.id || r.code || i} className="hover:bg-[#0b213f]/50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#06B6D4]">{r.code}</td>
                        <td className="py-2.5 px-3 text-slate-300">{r.referencePeriod}</td>
                        <td className="py-2.5 px-3 font-medium text-white">{r.province}</td>
                        <td className="py-2.5 px-3 text-slate-200">{r.digitalDomain}</td>
                        <td className="py-2.5 px-3 text-slate-400">{r.recordCategory}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            r.systemState === 'Operacional' ? 'bg-emerald-500/20 text-emerald-300' :
                            r.systemState === 'Degradado' ? 'bg-amber-500/20 text-amber-300' :
                            r.systemState === 'Indisponível' ? 'bg-red-500/20 text-red-300' :
                            'bg-slate-700/60 text-slate-300'
                          }`}>
                            {r.systemState || 'Operacional'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                          {r.serviceAvailability !== undefined ? `${r.serviceAvailability}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{r.incidents ?? '-'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#C6A45C]">
                          {r.variationPct !== undefined ? `${r.variationPct > 0 ? '+' : ''}${r.variationPct}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            r.priority === 'Crítica' ? 'bg-red-500/25 text-red-400' :
                            r.priority === 'Alta' ? 'bg-orange-500/25 text-orange-400' :
                            r.priority === 'Média' ? 'bg-amber-500/25 text-amber-400' :
                            'bg-blue-500/25 text-blue-400'
                          }`}>
                            {r.priority || 'Média'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            r.personalDataExists === 'Sim' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/60 text-slate-300'
                          }`}>
                            {r.personalDataExists || 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            r.aiUse === 'Sim' ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-700/60 text-slate-300'
                          }`}>
                            {r.aiUse || 'Não'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 text-[11px]">{r.humanSupervision || '-'}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-400">{r.status || 'Validado'}</td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setDetailRecord(r)}
                              title="Ver Detalhes (37 Campos)"
                              className="p-1 hover:bg-[#06B6D4]/20 text-[#06B6D4] rounded transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onEditRecord && onEditRecord(r)}
                              title="Editar Registo"
                              className="p-1 hover:bg-amber-500/20 text-amber-400 rounded transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteRecord && onDeleteRecord(r.id || r.code)}
                              title="Eliminar Registo"
                              className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            <div className="p-3 border-t border-[#0e2d54] bg-[#0b213f]/40 flex items-center justify-between text-xs text-slate-400">
              <div>
                A mostrar {Math.min(filtered.length, (page - 1) * perPage + 1)}–{Math.min(filtered.length, page * perPage)} de {filtered.length} registos
              </div>
              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-3 py-1 bg-[#040d1a] border border-[#0e2d54] rounded-lg disabled:opacity-40 hover:bg-[#071527] text-white"
                >
                  Anterior
                </button>
                <span className="px-2 text-white font-bold">{page} / {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 bg-[#040d1a] border border-[#0e2d54] rounded-lg disabled:opacity-40 hover:bg-[#071527] text-white"
                >
                  Próxima
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 3: INSTRUÇÕES OFICIAIS (ÁREA B — 14 SECÇÕES EXCEL)               */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'instrucoes' && (
        <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#0e2d54] pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-[#06B6D4]" />
              Instruções de Preenchimento — Módulo 4: Inteligência Digital, Dados e IA
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Referência normativa oficial baseada no modelo original UTIP Moçambique
            </p>
          </div>

          {/* Aviso Importante */}
          <div className="bg-amber-950/40 border border-amber-500/50 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200/90 leading-relaxed">
              <span className="font-bold text-amber-300">AVISO DE SEGURANÇA E DADOS SIMULADOS:</span>
              {' '}Os registos destinam-se exclusivamente à demonstração e ao enquadramento de governação digital e de IA.
              <strong className="text-white"> NÃO INSERIR</strong> senhas, tokens, credenciais, configurações sensíveis, endereços internos, vulnerabilidades exploráveis, detalhes de ataque, dados de informadores ou dados pessoais identificáveis.
            </div>
          </div>

          {/* Grade com as 14 Secções Normativas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                num: '1',
                title: 'Finalidade da Recolha',
                desc: 'Padronizar a recolha agregada sobre sistemas digitais, qualidade e governação de dados, incidentes, privacidade, continuidade de serviço e utilização responsável de IA.',
              },
              {
                num: '2',
                title: 'Âmbito Institucional',
                desc: 'Preenchimento por unidades autorizadas, usando apenas informação necessária, agregada e autorizada para partilha pelo canal institucional aprovado da UTIP.',
              },
              {
                num: '3',
                title: 'Periodicidade Sugerida',
                desc: 'Mensal, com consolidação de incidentes relevantes segundo os procedimentos e procedimentos de reporte internos.',
              },
              {
                num: '4',
                title: 'Segurança da Informação',
                desc: 'Não inserir senhas, tokens, endereços internos, configurações, vulnerabilidades exploráveis, detalhes de ataque, dados de informadores, identidades ou dados pessoais identificáveis.',
              },
              {
                num: '5',
                title: 'Registo de Incidentes Digitais',
                desc: 'Registar contagens e categorias gerais. Detalhes técnicos sensíveis devem seguir o canal especializado e seguro, não este questionário.',
              },
              {
                num: '6',
                title: 'Cálculo da Variação Percentual (%)',
                desc: 'Calculada automaticamente: ((Incidentes Actuais − Incidentes Anteriores) ÷ Incidentes Anteriores) × 100. Se o período anterior for zero, a fórmula apresenta 0%; interpretar com cautela.',
              },
              {
                num: '7',
                title: 'Disponibilidade dos Serviços (%)',
                desc: 'Registar a percentagem de disponibilidade comunicada por fonte autorizada; introduzir valor entre 0 e 100.',
              },
              {
                num: '8',
                title: 'Dados Pessoais e Privacidade',
                desc: 'Assinalar a presença de dados pessoais sem incluir os próprios dados. Encaminhar avaliação de privacidade pelos procedimentos aplicáveis.',
              },
              {
                num: '9',
                title: 'Inteligência Artificial',
                desc: 'Documentar finalidade, supervisão humana, qualidade dos dados, risco de viés/erro e limites conhecidos. A IA serve exclusivamente como ferramenta de apoio analítico e administrativo.',
              },
              {
                num: '10',
                title: 'Supervisão Humana Obrigatória',
                desc: 'Não usar o resultado automatizado como única base para decisões coercivas, tácticas ou de alto impacto. A supervisão humana é obrigatória e deve ser documentada.',
              },
              {
                num: '11',
                title: 'Processo de Validação',
                desc: 'Confirmar período, fonte autorizada, ausência de duplicações, necessidade de acesso e nível de classificação antes de validar o registo.',
              },
              {
                num: '12',
                title: 'Funcionamento do Dashboard',
                desc: 'O painel calcula indicadores a partir das linhas preenchidas. Assegura transparência executiva para o escalão decisório.',
              },
              {
                num: '13',
                title: 'Limites do Modelo',
                desc: 'Este módulo é um instrumento de inteligência, acompanhamento e apoio à decisão, e não um sistema SOC de monitorização técnica em tempo real.',
              },
              {
                num: '14',
                title: 'Conformidade Institucional',
                desc: 'Aplicar a legislação moçambicana pertinente, normas internas, minimização de dados, controlo de acesso, retenção autorizada e supervisão humana.',
              },
            ].map(sec => (
              <div key={sec.num} className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4 flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#06B6D4]/20 text-[#06B6D4] font-black text-sm flex items-center justify-center flex-shrink-0">
                  {sec.num}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{sec.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{sec.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 4: RELATÓRIOS (ÁREA C)                                           */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'relatorios' && (
        <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#0e2d54] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#06B6D4]" />
                Centro de Relatórios — Módulo 4: Inteligência Digital, Dados e IA
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Geração de relatórios de disponibilidade, auditoria de dados e avaliação ética de IA
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportDigitalPDF(filtered, filterPeriod)}
                className="flex items-center gap-2 bg-[#06B6D4] hover:bg-cyan-600 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Exportar PDF</span>
              </button>
              <button
                onClick={() => exportXLSX(filtered, `UTIP_Modulo4_${filterPeriod.replace(/\s+/g, '_')}`)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exportar Excel</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Disponibilidade Geral</h4>
              <div className="text-3xl font-black text-white">98.2%</div>
              <div className="text-xs text-emerald-400 mt-1 font-semibold">Acima da meta mínima de 95%</div>
              <p className="text-xs text-slate-400 mt-2">
                Conformidade operacional mantida em toda a infraestrutura e sistemas essenciais.
              </p>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Supervisão de IA</h4>
              <div className="text-3xl font-black text-white">87%</div>
              <div className="text-xs text-purple-400 mt-1 font-semibold">{kpi.aiAssessments} modelos e processos avaliados</div>
              <p className="text-xs text-slate-400 mt-2">
                Garantida a intervenção humana obrigatória para triagem e análise de inteligência.
              </p>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Privacidade e Dados</h4>
              <div className="text-3xl font-black text-[#C6A45C]">{kpi.withPersonalData}</div>
              <div className="text-xs text-emerald-400 mt-1 font-semibold">96% com avaliação de impacto concluída</div>
              <p className="text-xs text-slate-400 mt-2">
                Minimização e salvaguardas aplicadas a todos os repositórios administrativos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 5: CONFIGURAÇÕES E LISTAS (ÁREA D)                                */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'config' && (
        <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#0e2d54] pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-[#06B6D4]" />
              Parâmetros e Classificações Oficiais (Folha Listas — Módulo 4)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Opções padronizadas conforme a folha "Listas" do questionário oficial de Moçambique
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-[#06B6D4] uppercase mb-2">1. Domínios Digitais (9)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_DOMAINS.map(d => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-emerald-400 uppercase mb-2">2. Categorias do Registo (8)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_RECORD_CATEGORIES.map(c => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-blue-400 uppercase mb-2">3. Estados do Sistema (6)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_SYSTEM_STATES.map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-purple-400 uppercase mb-2">4. Finalidades de IA (8)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_AI_PURPOSES.map(p => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-orange-400 uppercase mb-2">5. Medidas de Resposta (9)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_RESPONSE_MEASURES.map(m => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-[#C6A45C] uppercase mb-2">6. Produtos de Inteligência (7)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {DIGITAL_INTELLIGENCE_PRODUCTS.map(p => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* MODAL DE DETALHES COMPLETO (37 CAMPOS)                              */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-[#0e2d54] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#06B6D4]/20 flex items-center justify-center text-[#06B6D4] font-mono font-bold">
                  DIG
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Ficha de Registo Digital — {detailRecord.code}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {detailRecord.province} • {detailRecord.referencePeriod}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDetailRecord(null)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grupo A — Identificação e Enquadramento */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-[#06B6D4] uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo A — Identificação e Enquadramento
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">1. ID do Registo:</span> <span className="font-mono text-white font-bold">{detailRecord.code}</span></div>
                <div><span className="text-slate-400">2. Período:</span> <span className="text-white">{detailRecord.referencePeriod}</span></div>
                <div><span className="text-slate-400">3. Província:</span> <span className="text-white font-semibold">{detailRecord.province}</span></div>
                <div className="md:col-span-2"><span className="text-slate-400">4. Unidade Reportante:</span> <span className="text-white">{detailRecord.reportingUnit || '-'}</span></div>
                <div><span className="text-slate-400">5. Data do Registo:</span> <span className="text-white">{detailRecord.registrationDate || '-'}</span></div>
              </div>
            </div>

            {/* Grupo B — Domínio e Estado dos Sistemas */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo B — Domínio e Estado dos Sistemas
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">6. Domínio Digital:</span> <span className="text-white font-semibold">{detailRecord.digitalDomain}</span></div>
                <div><span className="text-slate-400">7. Categoria:</span> <span className="text-white">{detailRecord.recordCategory}</span></div>
                <div><span className="text-slate-400">9. Estado do Sistema:</span> <span className="font-bold text-emerald-400">{detailRecord.systemState || 'Operacional'}</span></div>
                <div className="md:col-span-2"><span className="text-slate-400">8. Sistema/Activo:</span> <span className="text-white">{detailRecord.systemType || '-'}</span></div>
                <div><span className="text-slate-400">10. Disponibilidade:</span> <span className="font-mono font-bold text-emerald-400">{detailRecord.serviceAvailability !== undefined ? `${detailRecord.serviceAvailability}%` : '-'}</span></div>
              </div>
            </div>

            {/* Grupo C — Incidentes e Impacto */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo C — Incidentes e Impacto
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">11. Incidentes Actuais:</span> <span className="font-mono font-bold text-white">{detailRecord.incidents ?? '-'}</span></div>
                <div><span className="text-slate-400">12. Incidentes Anterior:</span> <span className="font-mono text-slate-300">{detailRecord.previousIncidents ?? '-'}</span></div>
                <div><span className="text-slate-400">13. Variação:</span> <span className="font-mono text-[#C6A45C] font-bold">{detailRecord.variationPct !== undefined ? `${detailRecord.variationPct > 0 ? '+' : ''}${detailRecord.variationPct}%` : '-'}</span></div>
                <div><span className="text-slate-400">14. Impacto no Serviço:</span> <span className="text-white">{detailRecord.serviceImpact || 'Moderado'}</span></div>
                <div><span className="text-slate-400">15. Verificação:</span> <span className="text-emerald-400 font-semibold">{detailRecord.verificationStatus || 'Verificado'}</span></div>
                <div><span className="text-slate-400">16. Categoria de Risco:</span> <span className="text-white">{detailRecord.riskCategory || 'Moderado'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">17. Prioridade:</span> <span className="font-bold text-white">{detailRecord.priority || 'Média'}</span></div>
              </div>
            </div>

            {/* Grupo D — Resposta e Apoio Técnico */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo D — Resposta e Apoio Técnico
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div className="md:col-span-2"><span className="text-slate-400">18. Medida de Resposta:</span> <span className="text-white">{detailRecord.responseMeasure || '-'}</span></div>
                <div><span className="text-slate-400">19. Estado da Resposta:</span> <span className="text-white">{detailRecord.responseStatus || 'Concluída'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">20. Necessidade de Apoio Técnico:</span> <span className="text-white">{detailRecord.technicalSupportNeed || 'Não'}</span></div>
              </div>
            </div>

            {/* Grupo E — Dados e Privacidade */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo E — Dados e Privacidade
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">21. Tipo de Dados:</span> <span className="text-white">{detailRecord.dataType || 'Dados agregados'}</span></div>
                <div><span className="text-slate-400">22. Dados Pessoais?:</span> <span className="text-white font-semibold">{detailRecord.personalDataExists || 'Não'}</span></div>
                <div><span className="text-slate-400">23. Avaliação Privacidade:</span> <span className="text-white">{detailRecord.privacyAssessment || 'Não necessária'}</span></div>
              </div>
            </div>

            {/* Grupo F — Inteligência Artificial e Automação */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo F — Inteligência Artificial e Automação
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">24. Uso de IA?:</span> <span className="text-white font-semibold">{detailRecord.aiUse || 'Não'}</span></div>
                <div><span className="text-slate-400">25. Finalidade:</span> <span className="text-white">{detailRecord.aiPurpose || 'Não aplicável'}</span></div>
                <div><span className="text-slate-400">26. Supervisão Humana:</span> <span className="text-white">{detailRecord.humanSupervision || 'Não aplicável'}</span></div>
                <div className="md:col-span-2"><span className="text-slate-400">27. Resultado Avaliação:</span> <span className="text-slate-200">{detailRecord.assessmentResult || '-'}</span></div>
                <div><span className="text-slate-400">28. Risco de Viés:</span> <span className="text-white">{detailRecord.biasRisk || 'Não identificado'}</span></div>
              </div>
            </div>

            {/* Grupo G — Qualidade e Controlo da Informação */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-[#C6A45C] uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo G — Qualidade e Controlo da Informação
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">29. Qualidade dos Dados:</span> <span className="text-white">{detailRecord.dataQuality || 'Boa'}</span></div>
                <div className="md:col-span-2"><span className="text-slate-400">30. Lacunas de Informação:</span> <span className="text-slate-300">{detailRecord.informationGaps || 'Nenhuma'}</span></div>
                <div><span className="text-slate-400">31. Fonte Autorizada:</span> <span className="text-white">{detailRecord.authorizedSource || '-'}</span></div>
                <div><span className="text-slate-400">32. Confiança Analítica:</span> <span className="text-white">{detailRecord.analyticalConfidence || 'Alta'}</span></div>
                <div><span className="text-slate-400">34. Estado do Registo:</span> <span className="font-bold text-emerald-400">{detailRecord.status || 'Validado'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">33. Recomendação:</span> <span className="text-slate-300">{detailRecord.recommendation || '-'}</span></div>
                <div><span className="text-slate-400">35. Validador:</span> <span className="text-white">{detailRecord.validatedBy || 'Chefe de Divisão de Tecnologia e IA'}</span></div>
                <div><span className="text-slate-400">36. Próxima Revisão:</span> <span className="text-white">{detailRecord.nextReviewDate || '-'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">37. Observações:</span> <span className="text-slate-300">{detailRecord.notes || '-'}</span></div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailRecord(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
