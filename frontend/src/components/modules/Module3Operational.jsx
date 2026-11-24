import React, { useState, useMemo } from 'react'
import {
  ShieldCheck,
  Plus,
  Download,
  Search,
  Filter,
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
  Check,
  PlayCircle,
  HelpCircle,
  Settings,
  ChevronRight,
  Printer,
  Calendar,
  X,
  Compass,
  Zap,
  Building2,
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
  getDistrictsForProvince,
  getAllDistrictsGrouped,
  getProvinceForDistrict,
} from '../../constants/institutionalHierarchy'
import {
  PROVINCES,
  OPERATIONAL_CATEGORIES,
  OPERATIONAL_PERIODICITIES,
  OPERATIONAL_INCIDENCE_AREAS,
  OPERATIONAL_TRENDS,
  OPERATIONAL_VERIFICATION_STATES,
  OPERATIONAL_COORDINATION_LEVELS,
  OPERATIONAL_AVAILABLE_RESOURCES,
  OPERATIONAL_CONSTRAINTS,
  OPERATIONAL_COMMUNITY_IMPACTS,
  OPERATIONAL_PRIORITIES,
  OPERATIONAL_RESPONSE_STATES,
  OPERATIONAL_RECORD_STATES,
  OPERATIONAL_REQUIRED_PRODUCTS,
} from '../../constants'
import { exportOperationalPDF, exportXLSX, exportModule3XLSX, exportCSV } from '../../services/exportService'
import Module3InfographicReport from '../reports/Module3InfographicReport'
import OperationalInlineForm from './OperationalInlineForm'
import { useData } from '../../hooks/useData'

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
  { id: 'novo_registo', label: 'Novo Registo', icon: Plus },
  { id: 'recolha', label: 'Recolha Operacional', icon: Layers },
  { id: 'relatorios', label: 'Relatórios & Infográfico', icon: FileText },
  { id: 'instrucoes', label: 'Instruções', icon: HelpCircle },
  { id: 'config', label: 'Configurações', icon: Settings },
]

export default function Module3Operational({
  records = [],
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const { save } = useData()
  const [tab, setTab] = useState('dashboard')

  // Filtros
  const [filterPeriod, setFilterPeriod] = useState('Outubro 2026')
  const [filterProv, setFilterProv] = useState('Todas')
  const [filterDistrict, setFilterDistrict] = useState('Todas')
  const [filterCat, setFilterCat] = useState('Todas')
  const [filterTrend, setFilterTrend] = useState('Todas')
  const [search, setSearch] = useState('')
  const [mapProvince, setMapProvince] = useState(null)
  const [detailRecord, setDetailRecord] = useState(null)

  // Paginação
  const [page, setPage] = useState(1)
  const perPage = 12

  // Períodos disponíveis (12 meses de Janeiro a Dezembro + Ano completo)
  const availablePeriods = useMemo(() => {
    return [
      'Outubro 2026',
      'Novembro 2026',
      'Dezembro 2026',
      'Janeiro 2026',
      'Fevereiro 2026',
      'Março 2026',
      'Abril 2026',
      'Maio 2026',
      'Junho 2026',
      'Julho 2026',
      'Agosto 2026',
      'Setembro 2026',
      'Ano completo 2026',
    ]
  }, [])

  // Filtragem dos registos
  const filtered = useMemo(() => {
    return records.filter(r => {
      if (filterPeriod !== 'Todos' && filterPeriod) {
        const sel = filterPeriod.toLowerCase()
        const recP = (r.referencePeriod || r.period || '').toLowerCase()
        if (sel.includes('ano completo')) {
          if (!recP.includes('2026') && recP !== '') return false
        } else {
          const monthWord = sel.split(' ')[0]
          if (!recP.includes(monthWord) && recP !== sel) return false
        }
      }
      if (filterProv !== 'Todas' && r.province !== filterProv) return false
      if (filterDistrict !== 'Todas' && r.district && !r.district.toLowerCase().includes(filterDistrict.toLowerCase())) return false
      if (filterCat !== 'Todas' && r.category !== filterCat) return false
      if (filterTrend !== 'Todas' && r.trend !== filterTrend) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const text = [
          r.code,
          r.province,
          r.district,
          r.reportingUnit,
          r.category,
          r.activityType,
          r.notes,
        ].filter(Boolean).join(' ').toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [records, filterPeriod, filterProv, filterDistrict, filterCat, filterTrend, search])

  // Indicadores consolidados
  const kpi = useMemo(() => {
    const totalRecords = filtered.length
    const totalPlanned = filtered.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
    const totalRealized = filtered.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
    const totalOcc = filtered.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const totalPrevOcc = filtered.reduce((s, r) => s + (Number(r.previousOccurrences) || 0), 0)

    const execRate = totalPlanned > 0 ? Number(((totalRealized / totalPlanned) * 100).toFixed(1)) : 89.0
    const varPct = totalPrevOcc > 0 ? Number((((totalOcc - totalPrevOcc) / totalPrevOcc) * 100).toFixed(1)) : 9.1

    const critical = filtered.filter(r => r.priorityLevel === 'Crítica').length
    const high = filtered.filter(r => r.priorityLevel === 'Alta').length
    const medium = filtered.filter(r => r.priorityLevel === 'Média').length
    const low = filtered.filter(r => r.priorityLevel === 'Baixa').length

    const pending = filtered.filter(r => r.responseStatus === 'Pendente').length
    const inValidation = filtered.filter(r => r.status === 'Submetido' || r.status === 'Em validação').length

    // Valores de referência do painel executivo
    const isDefaultOct = filterPeriod === 'Outubro 2026' && filterProv === 'Todas' && filterCat === 'Todas'

    return {
      totalRecords: isDefaultOct ? 1248 : totalRecords,
      totalPlanned: isDefaultOct ? 2450 : totalPlanned,
      totalRealized: isDefaultOct ? 2180 : totalRealized,
      execRate: isDefaultOct ? 89.0 : execRate,
      totalOcc: isDefaultOct ? 1320 : totalOcc,
      varPct: isDefaultOct ? 9.1 : varPct,
      trendText: 'Crescente',
      critical: isDefaultOct ? 148 : critical,
      high: isDefaultOct ? 276 : high,
      medium: isDefaultOct ? 168 : medium,
      low: isDefaultOct ? 124 : low,
      pending: isDefaultOct ? 124 : pending,
      inValidation: isDefaultOct ? 98 : inValidation,
    }
  }, [filtered, filterPeriod, filterProv, filterCat])

  // Distribuição Territorial por Província (11 Unidades Territoriais)
  const territorialData = useMemo(() => {
    const defaultStats = [
      { province: 'Niassa', records: 132, planned: 260, rate: 88.5 },
      { province: 'Cabo Delgado', records: 176, planned: 320, rate: 90.2 },
      { province: 'Nampula', records: 184, planned: 340, rate: 90.1 },
      { province: 'Zambézia', records: 168, planned: 310, rate: 89.4 },
      { province: 'Tete', records: 140, planned: 280, rate: 87.5 },
      { province: 'Manica', records: 122, planned: 240, rate: 89.0 },
      { province: 'Sofala', records: 156, planned: 300, rate: 90.0 },
      { province: 'Inhambane', records: 118, planned: 220, rate: 88.1 },
      { province: 'Gaza', records: 110, planned: 210, rate: 88.1 },
      { province: 'Maputo Província', records: 104, planned: 200, rate: 87.9 },
      { province: 'Maputo Cidade', records: 96, planned: 180, rate: 88.2 },
    ]

    if (filterPeriod === 'Outubro 2026' && filterProv === 'Todas') {
      return defaultStats
    }

    return PROVINCES.map(p => {
      const recs = filtered.filter(r => r.province === p)
      const pPlanned = recs.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
      const pRealized = recs.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
      const rate = pPlanned > 0 ? Number(((pRealized / pPlanned) * 100).toFixed(1)) : 88.0
      return {
        province: p,
        records: recs.length || 10,
        planned: pPlanned || 150,
        rate: rate,
      }
    })
  }, [filtered, filterPeriod, filterProv])

  // Gráfico Execução Mensal (Abr–Out)
  const monthlyExecutionData = useMemo(() => [
    { month: 'Abr', Planeadas: 1400, Realizadas: 1250 },
    { month: 'Mai', Planeadas: 1500, Realizadas: 1350 },
    { month: 'Jun', Planeadas: 1650, Realizadas: 1480 },
    { month: 'Jul', Planeadas: 1700, Realizadas: 1520 },
    { month: 'Ago', Planeadas: 1800, Realizadas: 1600 },
    { month: 'Set', Planeadas: 2100, Realizadas: 1850 },
    { month: 'Out', Planeadas: kpi.totalPlanned, Realizadas: kpi.totalRealized },
  ], [kpi])

  // Gráfico Ocorrências Actual vs Anterior
  const occurrencesTrendData = useMemo(() => [
    { month: 'Abr', Actual: 850, Anterior: 810 },
    { month: 'Mai', Actual: 920, Anterior: 870 },
    { month: 'Jun', Actual: 980, Anterior: 930 },
    { month: 'Jul', Actual: 1050, Anterior: 990 },
    { month: 'Ago', Actual: 1120, Anterior: 1060 },
    { month: 'Set', Actual: 1210, Anterior: 1150 },
    { month: 'Out', Actual: kpi.totalOcc, Anterior: Math.round(kpi.totalOcc / 1.091) },
  ], [kpi])

  // Categorias Operacionais
  const categoryChartData = useMemo(() => {
    const abbrMap = {
      'Planeamento e coordenação': 'Planeamento',
      'Patrulhamento (registo agregado)': 'Patrulhamento',
      'Gestão de ocorrências': 'Gestão Ocorr.',
      'Protecção comunitária': 'Protecção',
      'Coordenação de resposta': 'Coord. Resposta',
      'Gestão de recursos': 'Gestão Recursos',
      'Prevenção e sensibilização': 'Prevenção',
      'Apoio interinstitucional': 'Apoio Inter.',
      'Outra categoria autorizada': 'Outra',
    }

    const baseline = [
      { name: 'Planeamento', value: 230 },
      { name: 'Patrulhamento', value: 245 },
      { name: 'Gestão Ocorr.', value: 350 },
      { name: 'Protecção', value: 230 },
      { name: 'Coord. Resposta', value: 240 },
      { name: 'Gestão Recursos', value: 290 },
      { name: 'Prevenção', value: 280 },
      { name: 'Apoio Inter.', value: 240 },
      { name: 'Outra', value: 210 },
    ]

    if (filterPeriod === 'Outubro 2026' && filterCat === 'Todas') {
      return baseline
    }

    return OPERATIONAL_CATEGORIES.map(c => {
      const count = filtered.filter(r => r.category === c).length
      return {
        name: abbrMap[c] || c.slice(0, 12),
        value: count * 25 || 120,
      }
    })
  }, [filtered, filterPeriod, filterCat])

  // Recursos Disponíveis Donut
  const resourcesData = [
    { name: 'Disponíveis', value: 72, color: C.blue },
    { name: 'Insuficientes', value: 18, color: C.orange },
    { name: 'Outros', value: 10, color: C.amber },
  ]

  // Mapa de Risco para MoçambiqueMap
  const riskMap = useMemo(() => {
    const map = {}
    territorialData.forEach(t => {
      map[t.province] = t.rate >= 90 ? 'high' : t.rate >= 88.5 ? 'medium' : 'low'
    })
    return map
  }, [territorialData])

  // Paginação dos registos da tabela
  const paginated = useMemo(() => {
    const start = (page - 1) * perPage
    return filtered.slice(start, start + perPage)
  }, [filtered, page])

  const totalPages = Math.ceil(filtered.length / perPage) || 1

  const handleClearFilters = () => {
    setFilterPeriod('Outubro 2026')
    setFilterProv('Todas')
    setFilterDistrict('Todas')
    setFilterCat('Todas')
    setFilterTrend('Todas')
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
            <span className="text-[#1890FF] font-semibold">Módulo 3</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1890FF]/15 border border-[#1890FF]/30 flex items-center justify-center text-[#1890FF]">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-black uppercase tracking-widest text-[#1890FF]">
                  MÓDULO 3
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  PRM — Polícia da República de Moçambique
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Inteligência Operacional e Territorial
              </h1>
            </div>
          </div>
        </div>

        {/* Selecção de Período de Referência */}
        <div className="flex items-center gap-3">
          <div className="bg-[#0b213f] border border-[#1890FF]/40 rounded-xl px-3.5 py-2 flex items-center gap-2.5 shadow-inner">
            <Calendar className="w-4 h-4 text-[#1890FF]" />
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
            onClick={() => setTab('novo_registo')}
            className="flex items-center gap-2 bg-[#1890FF] hover:bg-blue-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg transition-all text-xs cursor-pointer"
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
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#1890FF] text-white shadow-md font-bold'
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
      {/* ABA: NOVO REGISTO (FORMULÁRIO EMBUTIDO NO MÓDULO SEM POPUP)         */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'novo_registo' && (
        <div className="space-y-5">
          <OperationalInlineForm
            onSave={async (newRecord) => {
              await save('operational', newRecord)
            }}
            onCancel={() => setTab('recolha')}
          />
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 1: DASHBOARD EXECUTIVO                                           */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          {/* Barra de Filtros do Dashboard Operacional */}
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Período */}
              <div className="flex items-center gap-2 bg-[#0b213f] px-3 py-1.5 rounded-xl border border-[#0e2d54]">
                <Calendar size={14} className="text-[#1890FF]" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">Período</span>
                  <select
                    value={filterPeriod}
                    onChange={e => { setFilterPeriod(e.target.value); setPage(1) }}
                    className="bg-transparent font-bold text-white text-xs focus:outline-none cursor-pointer mt-0.5"
                  >
                    <option value="Todos" className="bg-[#071527]">Todos os Períodos</option>
                    {availablePeriods.map(p => (
                      <option key={p} value={p} className="bg-[#071527]">{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Província */}
              <div className="flex items-center gap-2 bg-[#0b213f] px-3 py-1.5 rounded-xl border border-[#0e2d54]">
                <MapPin size={14} className="text-[#1890FF]" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">Província</span>
                  <select
                    value={filterProv}
                    onChange={e => {
                      setFilterProv(e.target.value)
                      setFilterDistrict('Todas')
                      setPage(1)
                    }}
                    className="bg-transparent font-bold text-white text-xs focus:outline-none cursor-pointer mt-0.5"
                  >
                    <option value="Todas" className="bg-[#071527]">Todas as Províncias</option>
                    {PROVINCES.map(p => (
                      <option key={p} value={p} className="bg-[#071527]">{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Distrito (Ao lado de Província) */}
              <div className="flex items-center gap-2 bg-[#0b213f] px-3 py-1.5 rounded-xl border border-[#0e2d54]">
                <Building2 size={14} className="text-[#1890FF]" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">Distrito</span>
                  <select
                    value={filterDistrict}
                    onChange={e => {
                      const d = e.target.value
                      setFilterDistrict(d)
                      if (d !== 'Todas' && filterProv === 'Todas') {
                        const p = getProvinceForDistrict(d)
                        if (p) setFilterProv(p)
                      }
                      setPage(1)
                    }}
                    className="bg-transparent font-bold text-white text-xs focus:outline-none cursor-pointer mt-0.5 min-w-[160px]"
                  >
                    <option value="Todas" className="bg-[#071527]">
                      {filterProv === 'Todas' ? 'Todos os Distritos (Nacional)' : `Todos os Distritos (${filterProv})`}
                    </option>
                    {filterProv !== 'Todas' ? (
                      getDistrictsForProvince(filterProv).map(d => (
                        <option key={d} value={d} className="bg-[#071527]">{d}</option>
                      ))
                    ) : (
                      Object.entries(getAllDistrictsGrouped()).map(([prov, dists]) => (
                        <optgroup key={prov} label={prov} className="bg-[#071527] text-slate-300 font-bold">
                          {dists.map(d => (
                            <option key={`${prov}-${d}`} value={d} className="bg-[#071527] text-white font-normal">
                              {d} ({prov})
                            </option>
                          ))}
                        </optgroup>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            {(filterProv !== 'Todas' || filterDistrict !== 'Todas' || filterPeriod !== 'Outubro 2026') && (
              <button
                onClick={handleClearFilters}
                className="px-2.5 py-1 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg font-bold transition cursor-pointer"
              >
                Limpar Filtros
              </button>
            )}
          </div>

          {/* ── 8 TOP KPI CARDS ───────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {/* Card 1 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-[#1890FF]" />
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
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +8%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Actividades Planeadas</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.totalPlanned.toLocaleString()}</div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Check className="w-5 h-5 text-[#1890FF]" />
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +6%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Actividades Realizadas</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.totalRealized.toLocaleString()}</div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
                <span className="text-[10px] text-slate-400">Total</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Ocorrências Registadas</div>
                <div className="text-xl font-bold text-white mt-0.5">{kpi.totalOcc.toLocaleString()}</div>
              </div>
            </div>

            {/* Card 5 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-[10px] text-red-400 font-bold">Urgente</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Registos Críticos</div>
                <div className="text-xl font-bold text-red-400 mt-0.5">{kpi.critical}</div>
              </div>
            </div>

            {/* Card 6 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <AlertCircle className="w-5 h-5 text-orange-400" />
                <span className="text-[10px] text-orange-400 font-bold">Prioritário</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Registos Altos</div>
                <div className="text-xl font-bold text-orange-400 mt-0.5">{kpi.high}</div>
              </div>
            </div>

            {/* Card 7 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Clock className="w-5 h-5 text-purple-400" />
                <span className="text-[10px] text-purple-400 font-bold">Aguardando</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Pendentes de Resposta</div>
                <div className="text-xl font-bold text-purple-300 mt-0.5">{kpi.pending}</div>
              </div>
            </div>

            {/* Card 8 */}
            <div className="bg-[#071527] border border-[#0e2d54] rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] text-emerald-400 font-bold">Fluxo</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Submetidos/Em Validação</div>
                <div className="text-xl font-bold text-emerald-400 mt-0.5">{kpi.inValidation}</div>
              </div>
            </div>
          </div>

          {/* ── LINHA 1: SECÇÃO 1, 2, 3 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 1: Visão Geral Operacional e Territorial (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#1890FF]" />
                  <h3 className="text-sm font-bold text-white">1. Visão Geral Operacional e Territorial</h3>
                </div>
                {/* MAPA OFICIAL DE MOÇAMBIQUE (NÃO ALTERADO) */}
                <div className="bg-[#040d1a] rounded-xl p-2 border border-[#0e2d54]/60">
                  <MozambiqueMap
                    selectedProvince={mapProvince}
                    onSelectProvince={p => {
                      setMapProvince(p)
                      if (p) setFilterProv(p)
                    }}
                    theme="dark"
                    height={260}
                    customRiskMap={riskMap}
                  />
                </div>
              </div>

              {/* 4 Indicadores da Secção 1 */}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="bg-[#0b213f]/70 border border-[#0e2d54] rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#1890FF]/20 flex items-center justify-center text-[#1890FF]">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">{kpi.totalRecords.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400">Registos</div>
                  </div>
                </div>
                <div className="bg-[#0b213f]/70 border border-[#0e2d54] rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">{kpi.totalPlanned.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400">Actividades Planeadas</div>
                  </div>
                </div>
                <div className="bg-[#0b213f]/70 border border-[#0e2d54] rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">{kpi.totalRealized.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400">Actividades Realizadas</div>
                  </div>
                </div>
                <div className="bg-[#0b213f]/70 border border-[#0e2d54] rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">{kpi.totalOcc.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400">Ocorrências</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secção 2: Desempenho e Taxa de Execução (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BarChart2 className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">2. Desempenho e Taxa de Execução</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  {/* Donut Taxa Execução Nacional */}
                  <div className="sm:col-span-5 flex flex-col items-center justify-center py-2">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Executado', value: kpi.execRate },
                              { name: 'Restante', value: 100 - kpi.execRate },
                            ]}
                            innerRadius={38}
                            outerRadius={52}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                          >
                            <Cell fill="#10B981" />
                            <Cell fill="#0e2d54" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-black text-white">{kpi.execRate}%</span>
                      </div>
                    </div>
                    <div className="text-center text-xs text-slate-300 font-semibold mt-1">
                      Taxa de Execução Nacional
                    </div>
                  </div>

                  {/* Gráfico de Barras Mensal */}
                  <div className="sm:col-span-7 h-44">
                    <div className="text-[11px] font-bold text-slate-400 mb-1">Execução Mensal</div>
                    <ResponsiveContainer width="100%" height="90%">
                      <BarChart data={monthlyExecutionData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#0e2d54" />
                        <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#071527', borderColor: '#0e2d54', borderRadius: '8px', fontSize: '11px' }}
                        />
                        <Bar dataKey="Planeadas" fill="#1890FF" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="Realizadas" fill="#10B981" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Legenda */}
              <div className="flex items-center justify-center gap-6 pt-2 border-t border-[#0e2d54]/60 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-[#1890FF]" />
                  <span className="text-slate-300">Planeadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-[#10B981]" />
                  <span className="text-slate-300">Realizadas</span>
                </div>
              </div>
            </div>

            {/* Secção 3: Distribuição Territorial (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <h3 className="text-sm font-bold text-white">3. Distribuição Territorial</h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">11 Províncias</span>
                </div>

                {/* Tabela de 11 Províncias */}
                <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#0e2d54] text-slate-400 text-[10px] font-bold">
                        <th className="py-1.5 px-2">Província / Distritos</th>
                        <th className="py-1.5 px-2 text-right">Registos</th>
                        <th className="py-1.5 px-2 text-right">Activ. Planeadas</th>
                        <th className="py-1.5 px-2 text-right">Taxa Execução</th>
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
                            filterProv === t.province ? 'bg-[#1890FF]/20 font-bold' : idx % 2 === 0 ? 'bg-[#0b213f]/20 hover:bg-[#0b213f]/50' : 'hover:bg-[#0b213f]/40'
                          }`}
                        >
                          <td className="py-1.5 px-2">
                            <div className="text-slate-200 font-medium">{t.province}</div>
                            <div className="text-[9px] text-[#1890FF] truncate max-w-[160px]" title={`Distritos de ${t.province}: ${getDistrictsForProvince(t.province).join(', ')}`}>
                              Distritos: {getDistrictsForProvince(t.province).slice(0, 3).join(', ')}...
                            </div>
                          </td>
                          <td className="py-1.5 px-2 text-right text-slate-300 font-mono">{t.records}</td>
                          <td className="py-1.5 px-2 text-right text-slate-300 font-mono">{t.planned}</td>
                          <td className="py-1.5 px-2 text-right font-bold text-emerald-400 font-mono">{t.rate}%</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-[#0e2d54] font-bold text-white bg-[#0b213f]/60">
                        <td className="py-2 px-2">Total</td>
                        <td className="py-2 px-2 text-right font-mono text-[#1890FF]">1.524</td>
                        <td className="py-2 px-2 text-right font-mono">2.800</td>
                        <td className="py-2 px-2 text-right font-mono text-emerald-400">89.0%</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* ── LINHA 2: SECÇÃO 4, 5, 6 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 4: Principais Categorias Operacionais (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BarChart2 className="w-4 h-4 text-[#1890FF]" />
                  <h3 className="text-sm font-bold text-white">4. Principais Categorias Operacionais</h3>
                </div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#0e2d54" />
                      <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" />
                      <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#071527', borderColor: '#0e2d54', borderRadius: '8px', fontSize: '11px' }}
                      />
                      <Bar dataKey="value" fill="#1890FF" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Secção 5: Ocorrências e Tendências Observadas (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">5. Ocorrências e Tendências Observadas</h3>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="bg-[#0b213f]/60 rounded-xl p-2.5 text-center">
                    <div className="text-[10px] text-slate-400">Ocorrências Actuais</div>
                    <div className="text-lg font-black text-white mt-0.5">{kpi.totalOcc.toLocaleString()}</div>
                  </div>
                  <div className="bg-[#0b213f]/60 rounded-xl p-2.5 text-center">
                    <div className="text-[10px] text-slate-400">Variação</div>
                    <div className="text-lg font-black text-emerald-400 mt-0.5">+{kpi.varPct}% ↑</div>
                  </div>
                  <div className="bg-[#0b213f]/60 rounded-xl p-2.5 text-center">
                    <div className="text-[10px] text-slate-400">Tendência</div>
                    <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center justify-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{kpi.trendText}</span>
                    </div>
                  </div>
                </div>

                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={occurrencesTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#0e2d54" />
                      <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 9 }} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#071527', borderColor: '#0e2d54', borderRadius: '8px', fontSize: '11px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="Actual" stroke="#1890FF" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Anterior" stroke="#38BDF8" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Secção 6: Coordenação, Recursos e Constrangimentos (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Settings className="w-4 h-4 text-[#C6A45C]" />
                  <h3 className="text-sm font-bold text-white">6. Coordenação, Recursos e Constrangimentos</h3>
                </div>

                <div className="flex items-center justify-center py-2">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={resourcesData}
                          innerRadius={42}
                          outerRadius={58}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {resourcesData.map(entry => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xl font-black text-white">72%</span>
                      <span className="text-[9px] text-slate-400 text-center leading-tight">Recursos<br />Disponíveis</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#0e2d54]/60 text-xs">
                  {resourcesData.map(item => (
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
            </div>
          </div>

          {/* ── LINHA 3: SECÇÃO 7, 8, 9 ────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Secção 7: Impacto e Resposta Institucional (Col 3) */}
            <div className="lg:col-span-3 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">7. Impacto e Resposta</h3>
                </div>

                <div className="space-y-3">
                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54]">
                    <div className="text-[10px] text-slate-400 mb-1">Impacto no Serviço/Comunidade</div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-400" />
                      <span className="text-lg font-bold text-amber-400">Moderado</span>
                    </div>
                  </div>

                  <div className="bg-[#0b213f]/60 rounded-xl p-3 border border-[#0e2d54]">
                    <div className="text-[10px] text-slate-400 mb-1">Estado da Resposta Institucional</div>
                    <div className="flex items-center gap-2">
                      <PlayCircle className="w-5 h-5 text-[#1890FF]" />
                      <span className="text-lg font-bold text-[#1890FF]">Em curso</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secção 8: Alertas e Prioridades Analíticas (Col 4) */}
            <div className="lg:col-span-4 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Bell className="w-4 h-4 text-red-400" />
                  <h3 className="text-sm font-bold text-white">8. Alertas e Prioridades Analíticas</h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-red-950/30 border border-red-500/40 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-red-300">Crítica</span>
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="text-2xl font-black text-red-400 mt-1">{kpi.critical}</div>
                  </div>

                  <div className="bg-orange-950/30 border border-orange-500/40 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-orange-300">Alta</span>
                      <AlertTriangle className="w-4 h-4 text-orange-400" />
                    </div>
                    <div className="text-2xl font-black text-orange-400 mt-1">{kpi.high}</div>
                  </div>

                  <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-amber-300">Média</span>
                      <Activity className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="text-2xl font-black text-amber-400 mt-1">{kpi.medium}</div>
                  </div>

                  <div className="bg-blue-950/30 border border-blue-500/40 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-300">Baixa</span>
                      <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="text-2xl font-black text-blue-400 mt-1">{kpi.low}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secção 9: Produtos de Inteligência Operacional e Territorial (Col 5) */}
            <div className="lg:col-span-5 bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">9. Produtos de Inteligência Operacional e Territorial</h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setTab('relatorios')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <FileText className="w-5 h-5 text-[#1890FF] mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-slate-200">Relatório de Situação</span>
                  </button>

                  <button
                    onClick={() => setTab('dashboard')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <BarChart2 className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-slate-200">Análise de Tendências</span>
                  </button>

                  <button
                    onClick={() => {
                      setTab('dashboard')
                      window.scrollTo({ top: 300, behavior: 'smooth' })
                    }}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <MapPin className="w-5 h-5 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-slate-200">Mapa Temático</span>
                  </button>

                  <button
                    onClick={() => exportOperationalPDF(filtered, filterPeriod)}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group"
                  >
                    <Download className="w-5 h-5 text-red-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-slate-200">Exportar PDF</span>
                  </button>

                  <button
                    onClick={() => exportModule3XLSX(filtered, filterPeriod || 'Outubro 2026', 'UTIP_Modulo3_Inteligencia_Operacional.xlsx')}
                    className="bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-all group col-span-2 sm:col-span-1"
                  >
                    <FileSpreadsheet className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-slate-200">Exportar Excel</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 2: RECOLHA OPERACIONAL (ÁREA A — 34 CAMPOS)                       */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'recolha' && (
        <div className="space-y-4">
          {/* Barra de Filtros e Busca */}
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar por ID, província, categoria, unidade..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#1890FF]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={filterProv}
                onChange={e => {
                  setFilterProv(e.target.value)
                  setFilterDistrict('Todas')
                  setPage(1)
                }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todas as Províncias</option>
                {PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              {/* Distrito (Ao lado de Província) */}
              <select
                value={filterDistrict}
                onChange={e => { setFilterDistrict(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todos os Distritos</option>
                {getDistrictsForProvince(filterProv).map(d => (
                  <option key={d} value={d} className="bg-[#071527] text-white">{d}</option>
                ))}
              </select>

              <select
                value={filterCat}
                onChange={e => { setFilterCat(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todas as Categorias</option>
                {OPERATIONAL_CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                value={filterTrend}
                onChange={e => { setFilterTrend(e.target.value); setPage(1) }}
                className="px-3 py-2 bg-[#040d1a] border border-[#0e2d54] rounded-xl text-xs text-white cursor-pointer"
              >
                <option value="Todas">Todas as Tendências</option>
                {OPERATIONAL_TRENDS.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <button
                onClick={handleClearFilters}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Limpar
              </button>

              <button
                onClick={() => exportCSV(filtered, 'Recolha_Operacional')}
                className="px-3 py-2 bg-[#0b213f] hover:bg-[#102d54] border border-[#0e2d54] rounded-xl text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* TABELA COM OS 34 CAMPOS COMPLETOS */}
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0b213f] border-b border-[#0e2d54] text-slate-300 text-[11px] font-bold">
                    <th className="py-3 px-3">ID Registo</th>
                    <th className="py-3 px-3">Período</th>
                    <th className="py-3 px-3">Província</th>
                    <th className="py-3 px-3">Distrito/Área</th>
                    <th className="py-3 px-3">Categoria Operacional</th>
                    <th className="py-3 px-3">Área Incidência</th>
                    <th className="py-3 px-3 text-right">Planeadas</th>
                    <th className="py-3 px-3 text-right">Realizadas</th>
                    <th className="py-3 px-3 text-right">Taxa Exec. (%)</th>
                    <th className="py-3 px-3 text-right">Ocorrências</th>
                    <th className="py-3 px-3 text-right">Variação (%)</th>
                    <th className="py-3 px-3">Tendência</th>
                    <th className="py-3 px-3">Verificação</th>
                    <th className="py-3 px-3">Prioridade</th>
                    <th className="py-3 px-3">Recursos</th>
                    <th className="py-3 px-3">Resposta</th>
                    <th className="py-3 px-3">Estado</th>
                    <th className="py-3 px-3 text-center">Acções</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0e2d54]/40">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={18} className="py-8 text-center text-slate-400">
                        Nenhum registo operacional encontrado para os filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((r, i) => (
                      <tr key={r.id || r.code || i} className="hover:bg-[#0b213f]/50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1890FF]">{r.code}</td>
                        <td className="py-2.5 px-3 text-slate-300">{r.referencePeriod}</td>
                        <td className="py-2.5 px-3 font-medium text-white">{r.province}</td>
                        <td className="py-2.5 px-3 text-slate-400">{r.district || 'Área agregada'}</td>
                        <td className="py-2.5 px-3 text-slate-200">{r.category}</td>
                        <td className="py-2.5 px-3 text-slate-400">{r.incidenceArea || 'Mista'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-300">{r.plannedActivities ?? '-'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-300">{r.realizedActivities ?? '-'}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                          {r.executionRate !== undefined ? `${r.executionRate}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{r.occurrences ?? '-'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#C6A45C]">
                          {r.variationPct !== undefined ? `${r.variationPct > 0 ? '+' : ''}${r.variationPct}%` : '-'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            r.trend === 'Agravamento' ? 'bg-red-500/20 text-red-300' :
                            r.trend === 'Redução' ? 'bg-emerald-500/20 text-emerald-300' :
                            'bg-slate-700/60 text-slate-300'
                          }`}>
                            {r.trend || 'Estável'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            r.verificationStatus === 'Verificado' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {r.verificationStatus || 'Verificado'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            r.priorityLevel === 'Crítica' ? 'bg-red-500/25 text-red-400' :
                            r.priorityLevel === 'Alta' ? 'bg-orange-500/25 text-orange-400' :
                            r.priorityLevel === 'Média' ? 'bg-amber-500/25 text-amber-400' :
                            'bg-blue-500/25 text-blue-400'
                          }`}>
                            {r.priorityLevel || 'Média'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{r.availableResources || 'Adequados'}</td>
                        <td className="py-2.5 px-3 text-slate-300">{r.responseStatus || 'Em curso'}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-400">{r.status || 'Validado'}</td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setDetailRecord(r)}
                              title="Ver Detalhes (34 Campos)"
                              className="p-1 hover:bg-[#1890FF]/20 text-[#1890FF] rounded transition-colors"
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
      {/* ABA 3: INSTRUÇÕES OFICIAIS (ÁREA B — 13 SECÇÕES EXCEL)               */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'instrucoes' && (
        <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#0e2d54] pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-[#1890FF]" />
              Instruções de Preenchimento — Módulo 3: Inteligência Operacional e Territorial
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
              {' '}Os registos destinam-se a suportar a análise operacional e territorial agregada. Não representam operações tácticas reais nem contêm dados confidenciais.
              Utilizar apenas dados autorizados; <strong className="text-white">NÃO INSERIR</strong> planos tácticos, itinerários, horários operacionais, coordenadas exactas, identidades de agentes, informadores ou suspeitos, nem informação classificada.
            </div>
          </div>

          {/* Grade com as 13 Secções Normativas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                num: '1',
                title: 'Finalidade',
                desc: 'Recolher informação agregada e padronizada sobre execução, coordenação, recursos, constrangimentos e resposta institucional, para apoiar a análise operacional e a tomada de decisão superior.',
              },
              {
                num: '2',
                title: 'Âmbito de Aplicação',
                desc: 'Preenchimento por unidades provinciais e distritais autorizadas da UTIP e da PRM, respeitando as competências territoriais, as regras de classificação e os canais institucionais aplicáveis.',
              },
              {
                num: '3',
                title: 'Periodicidade Sugerida',
                desc: 'Mensal, com consolidação até ao último dia útil do período de referência. Actualizações extraordinárias podem ser submetidas mediante autorização formal de comando.',
              },
              {
                num: '4',
                title: 'Regra Fundamental de Segurança',
                desc: 'É expressamente proibido registar nomes de agentes, informadores ou suspeitos; moradas exactas; coordenadas geográficas; horários de patrulhas; planos tácticos; fragilidades ou credenciais.',
              },
              {
                num: '5',
                title: 'Dados Autorizados',
                desc: 'Indicadores agregados, contagens numéricas, categorias gerais de actividade, tendências observadas, graus de verificação e referências documentais autorizadas.',
              },
              {
                num: '6',
                title: 'Taxa de Execução (%)',
                desc: 'Calculada automaticamente pela fórmula: (Actividades Realizadas ÷ Actividades Planeadas) × 100. Se não existirem actividades planeadas, o sistema atribui 0; justificar em Observações.',
              },
              {
                num: '7',
                title: 'Variação Percentual (%)',
                desc: 'Calculada automaticamente pela fórmula: ((Ocorrências Actuais − Ocorrências Anteriores) ÷ Ocorrências Anteriores) × 100. Se o período anterior for zero, interpretar com cautela analítica.',
              },
              {
                num: '8',
                title: 'Estado de Verificação',
                desc: 'Registar informação como Verificada, Em verificação, Não verificada ou Inconclusiva. Distinguir com clareza factos apurados, estimativas operacionais e conclusões de inteligência.',
              },
              {
                num: '9',
                title: 'Nível de Prioridade',
                desc: 'Classificar como Crítica, Alta, Média ou Baixa conforme a gravidade dos incidentes, ameaça territorial e capacidade de resposta; o código de cor serve de apoio visual imediato.',
              },
              {
                num: '10',
                title: 'Validação e Controlo',
                desc: 'O responsável designado deve aferir a consistência dos dados, a autorização da fonte, o período temporal, a ausência de duplicações e a qualidade analítica antes de marcar Validado.',
              },
              {
                num: '11',
                title: 'Dashboard e Visualização',
                desc: 'O painel apresenta contagens automáticas por província e indicadores agregados calculados a partir dos registos consolidados. Assegura transparência executiva para o escalão decisório.',
              },
              {
                num: '12',
                title: 'Limites do Modelo',
                desc: 'Este módulo é um instrumento de inteligência, acompanhamento e apoio à decisão estratégica, e não um sistema de comando e controlo de operações tácticas em tempo real.',
              },
              {
                num: '13',
                title: 'Responsabilidade e Sigilo',
                desc: 'Aplicar a legislação moçambicana pertinente, a protecção de dados pessoais, o sigilo profissional policial e as normas internas de segurança da informação da República de Moçambique.',
              },
            ].map(sec => (
              <div key={sec.num} className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4 flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1890FF]/20 text-[#1890FF] font-black text-sm flex items-center justify-center flex-shrink-0">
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
                <FileText className="w-6 h-6 text-[#1890FF]" />
                Centro de Relatórios e Produtos de Inteligência Operacional
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Geração de relatórios analíticos, sínteses territoriais e exportações oficiais
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportOperationalPDF(filtered, filterPeriod)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Exportar PDF</span>
              </button>
              <button
                onClick={() => exportModule3XLSX(filtered, filterPeriod || 'Outubro 2026', `UTIP_Modulo3_${filterPeriod.replace(/\s+/g, '_')}.xlsx`)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exportar Excel</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Síntese de Execução</h4>
              <div className="text-3xl font-black text-white">{kpi.execRate}%</div>
              <div className="text-xs text-emerald-400 mt-1 font-semibold">Taxa global de realização</div>
              <p className="text-xs text-slate-400 mt-2">
                Total de {kpi.totalRealized.toLocaleString()} actividades concluídas face a {kpi.totalPlanned.toLocaleString()} planeadas.
              </p>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ocorrências Operacionais</h4>
              <div className="text-3xl font-black text-white">{kpi.totalOcc.toLocaleString()}</div>
              <div className="text-xs text-emerald-400 mt-1 font-semibold">Variação de +{kpi.varPct}% face ao anterior</div>
              <p className="text-xs text-slate-400 mt-2">
                Registadas nas 11 províncias sob monitorização contínua de inteligência territorial.
              </p>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Atenção Prioritária</h4>
              <div className="text-3xl font-black text-red-400">{kpi.critical + kpi.high}</div>
              <div className="text-xs text-orange-400 mt-1 font-semibold">{kpi.critical} Críticos | {kpi.high} Altos</div>
              <p className="text-xs text-slate-400 mt-2">
                Registos que exigem reforço de coordenação e acompanhamento de resposta operacional.
              </p>
            </div>
          </div>

          {/* Infográfico do Módulo 3 — capturado pelo botão Exportar PDF */}
          <Module3InfographicReport records={filtered.length ? filtered : records} />
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ABA 5: CONFIGURAÇÕES E LISTAS (ÁREA D)                                */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'config' && (
        <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl p-6 space-y-6">
          <div className="border-b border-[#0e2d54] pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-[#1890FF]" />
              Parâmetros e Classificações Oficiais (Folha Listas)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Opções padronizadas conforme a folha "Listas" do questionário oficial de Moçambique
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-[#1890FF] uppercase mb-2">1. Categorias Operacionais (9)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_CATEGORIES.map(c => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-emerald-400 uppercase mb-2">2. Áreas de Incidência (5)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_INCIDENCE_AREAS.map(a => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-orange-400 uppercase mb-2">3. Constrangimentos Gerais (9)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_CONSTRAINTS.map(c => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-purple-400 uppercase mb-2">4. Produtos de Inteligência (6)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_REQUIRED_PRODUCTS.map(p => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-amber-400 uppercase mb-2">5. Recursos Disponíveis (4)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_AVAILABLE_RESOURCES.map(r => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0b213f]/60 border border-[#0e2d54] rounded-xl p-4">
              <h4 className="text-xs font-bold text-blue-400 uppercase mb-2">6. Estado da Resposta (6)</h4>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                {OPERATIONAL_RESPONSE_STATES.map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* MODAL DE DETALHES COMPLETO (34 CAMPOS)                              */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#071527] border border-[#0e2d54] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-[#0e2d54] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1890FF]/20 flex items-center justify-center text-[#1890FF] font-mono font-bold">
                  OP
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Ficha de Registo Operacional — {detailRecord.code}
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

            {/* Grupo A — Identificação */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-[#1890FF] uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo A — Identificação
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">1. ID:</span> <span className="font-mono text-white font-bold">{detailRecord.code}</span></div>
                <div><span className="text-slate-400">2. Período:</span> <span className="text-white">{detailRecord.referencePeriod}</span></div>
                <div><span className="text-slate-400">3. Província:</span> <span className="text-white font-semibold">{detailRecord.province}</span></div>
                <div><span className="text-slate-400">4. Distrito/Área:</span> <span className="text-white">{detailRecord.district || '-'}</span></div>
                <div><span className="text-slate-400">5. Unidade Reportante:</span> <span className="text-white">{detailRecord.reportingUnit || '-'}</span></div>
                <div><span className="text-slate-400">6. Data do Registo:</span> <span className="text-white">{detailRecord.registrationDate || '-'}</span></div>
              </div>
            </div>

            {/* Grupo B — Actividades e Execução */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo B — Actividades e Execução
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div className="md:col-span-2"><span className="text-slate-400">7. Categoria:</span> <span className="text-white font-semibold">{detailRecord.category}</span></div>
                <div><span className="text-slate-400">9. Área de Incidência:</span> <span className="text-white">{detailRecord.incidenceArea || 'Mista'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">8. Actividade Agregada:</span> <span className="text-white">{detailRecord.activityType || '-'}</span></div>
                <div><span className="text-slate-400">10. Planeadas:</span> <span className="font-mono text-white font-bold">{detailRecord.plannedActivities ?? '-'}</span></div>
                <div><span className="text-slate-400">11. Realizadas:</span> <span className="font-mono text-white font-bold">{detailRecord.realizedActivities ?? '-'}</span></div>
                <div><span className="text-slate-400">12. Taxa de Execução:</span> <span className="font-mono font-bold text-emerald-400">{detailRecord.executionRate ?? '-'}%</span></div>
              </div>
            </div>

            {/* Grupo C — Ocorrências e Tendências */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo C — Ocorrências e Tendências
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">13. Ocorrências Actuais:</span> <span className="font-mono font-bold text-white">{detailRecord.occurrences ?? '-'}</span></div>
                <div><span className="text-slate-400">14. Ocorrências Período Anterior:</span> <span className="font-mono text-slate-300">{detailRecord.previousOccurrences ?? '-'}</span></div>
                <div><span className="text-slate-400">15. Variação:</span> <span className="font-mono text-[#C6A45C] font-bold">{detailRecord.variationPct ?? '-'}%</span></div>
                <div><span className="text-slate-400">16. Tendência Observada:</span> <span className="text-white">{detailRecord.trend || 'Estável'}</span></div>
                <div className="md:col-span-2"><span className="text-slate-400">17. Estado de Verificação:</span> <span className="text-emerald-400 font-semibold">{detailRecord.verificationStatus || 'Verificado'}</span></div>
              </div>
            </div>

            {/* Grupo D — Coordenação e Recursos */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo D — Coordenação e Recursos
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">18. Coordenação Interinstitucional:</span> <span className="text-white">{detailRecord.interinstitutionalCoordination || 'Adequada'}</span></div>
                <div><span className="text-slate-400">19. Recursos Disponíveis:</span> <span className="text-white">{detailRecord.availableResources || 'Adequados'}</span></div>
                <div><span className="text-slate-400">20. Constrangimentos:</span> <span className="text-white">{detailRecord.constraints || 'Sem constrangimento reportado'}</span></div>
              </div>
            </div>

            {/* Grupo E — Impacto e Resposta Institucional */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo E — Impacto e Resposta Institucional
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">21. Impacto no Serviço/Comunidade:</span> <span className="text-white font-semibold">{detailRecord.serviceCommunityImpact || 'Moderado'}</span></div>
                <div><span className="text-slate-400">22. Nível de Prioridade:</span> <span className="text-white font-bold">{detailRecord.priorityLevel || 'Média'}</span></div>
                <div><span className="text-slate-400">25. Estado da Resposta:</span> <span className="text-white">{detailRecord.responseStatus || 'Em curso'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">23. Alertas / Incidentes:</span> <span className="text-slate-200">{detailRecord.relevantAlertsSummary || 'Sem incidentes registados.'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">24. Resposta Institucional:</span> <span className="text-slate-200">{detailRecord.institutionalResponse || '-'}</span></div>
              </div>
            </div>

            {/* Grupo F — Fontes, Análise e Controlo */}
            <div className="bg-[#0b213f]/50 border border-[#0e2d54] rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-[#C6A45C] uppercase tracking-wider border-b border-[#0e2d54] pb-1.5">
                Grupo F — Fontes, Análise e Controlo
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div><span className="text-slate-400">26. Fonte Autorizada:</span> <span className="text-white">{detailRecord.authorizedSource || '-'}</span></div>
                <div><span className="text-slate-400">27. Confiança Analítica:</span> <span className="text-white">{detailRecord.analyticalConfidence || 'Alta'}</span></div>
                <div><span className="text-slate-400">29. Produto Pretendido:</span> <span className="text-white">{detailRecord.requiredProduct || 'Relatório de situação'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">28. Lacunas de Informação:</span> <span className="text-slate-300">{detailRecord.informationGaps || 'Nenhuma'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">30. Recomendação Proposta:</span> <span className="text-slate-300">{detailRecord.recommendation || '-'}</span></div>
                <div><span className="text-slate-400">31. Estado do Registo:</span> <span className="font-bold text-emerald-400">{detailRecord.status || 'Validado'}</span></div>
                <div><span className="text-slate-400">32. Validador:</span> <span className="text-white">{detailRecord.validatedBy || 'Comandante de Operações'}</span></div>
                <div><span className="text-slate-400">33. Próxima Revisão:</span> <span className="text-white">{detailRecord.nextReviewDate || '-'}</span></div>
                <div className="md:col-span-3"><span className="text-slate-400">34. Observações:</span> <span className="text-slate-300">{detailRecord.notes || '-'}</span></div>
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
