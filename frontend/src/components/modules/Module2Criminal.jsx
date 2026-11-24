import React, { useState, useMemo } from 'react'
import {
  ShieldAlert, Plus, Download, Search, Filter, CheckCircle2,
  AlertTriangle, AlertCircle, Clock, Edit2, Trash2, Eye,
  TrendingUp, TrendingDown, Minus, FileSpreadsheet, FileText,
  Calendar, MapPin, BarChart3, Bell, ClipboardList, Shield,
  ArrowRight, RefreshCw, Info, Lock, Flame, ChevronRight,
  X, FileCheck, Users, Hash, Activity, Package, Printer, FileBarChart,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart,
  Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import {
  PROVINCES,
  CRIMINAL_CATEGORIES,
  CRIMINAL_TRENDS,
  CRIMINAL_VERIFICATION_STATES,
  CRIMINAL_COMMUNITY_IMPACTS,
  CRIMINAL_ANALYTICAL_PRIORITIES,
  CRIMINAL_RECORD_STATES,
  CRIMINAL_PERIODICITIES,
  CRIMINAL_RECURRENT_PATTERNS,
  CRIMINAL_RELIABILITY_LEVELS,
  CRIMINAL_CONFIDENCE_LEVELS,
  CRIMINAL_REQUIRED_PRODUCTS,
} from '../../constants'
import {
  getDistrictsForProvince,
  getAllDistrictsGrouped,
  getProvinceForDistrict,
} from '../../constants/institutionalHierarchy'
import { exportXLSX, exportModule2XLSX, exportCriminalPDF } from '../../services/exportService'
import Module2InfographicReport from '../reports/Module2InfographicReport'
import CriminalInlineForm from './CriminalInlineForm'
import { useData } from '../../hooks/useData'

// ── Paleta Institucional ──────────────────────────────────────────────────────
const C = {
  navy: '#0b213f', blue: '#163A5F', mid: '#245B8F', gold: '#C6A45C',
  red: '#C94A4A', green: '#10b981', amber: '#f59e0b', purple: '#7c3aed',
  teal: '#0d9488',
}

const TREND_COLORS = {
  'Aumentou':           '#ef4444',
  'Estável':            '#eab308',
  'Diminuiu':           '#10b981',
  'Mista':              '#f97316',
  'Sem dados suficientes': '#94a3b8',
  'Agravamento':        '#ef4444',
  'Redução':            '#10b981',
}

const IMPACT_COLORS = {
  'Crítico':     '#ef4444',
  'Alto':        '#f97316',
  'Moderado':    '#eab308',
  'Baixo':       '#10b981',
  'Não avaliado':'#94a3b8',
}

const PRIORITY_COLORS = {
  'Urgente':    '#ef4444',
  'Prioritária':'#f97316',
  'Rotina':     '#10b981',
}

const STATUS_COLORS = {
  'Validado':    '#10b981',
  'Em análise':  '#eab308',
  'Pendente':    '#94a3b8',
  'Rejeitado':   '#ef4444',
}

const REFERENCE_PERIODS = [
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

// ── Componentes auxiliares ────────────────────────────────────────────────────
function KpiCard({ icon: Icon, label, value, sub, color = C.gold, dark = true }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
      dark ? 'bg-[#163A5F]/60 border-[#245B8F]/40' : 'bg-white border-slate-200'
    }`}>
      <div className="p-2 rounded-lg" style={{ background: color + '22' }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
        <p className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-800'}`}>{value}</p>
        {sub && <p className="text-[10px] text-slate-400">{sub}</p>}
      </div>
    </div>
  )
}

function SectionCard({ title, subtitle, children, className = '' }) {
  return (
    <div className={`bg-[#163A5F]/50 border border-[#245B8F]/40 rounded-2xl p-4 ${className}`}>
      {title && (
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wide">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  )
}

function TrendBadge({ trend }) {
  const color = TREND_COLORS[trend] || '#94a3b8'
  const Icon = trend === 'Aumentou' || trend === 'Agravamento' ? TrendingUp
    : trend === 'Diminuiu' || trend === 'Redução' ? TrendingDown
    : Minus
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
      style={{ backgroundColor: color + 'cc' }}>
      <Icon className="w-3 h-3" /> {trend}
    </span>
  )
}

function StatusPill({ status }) {
  const color = STATUS_COLORS[status] || '#94a3b8'
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
      style={{ backgroundColor: color + 'cc' }}>
      {status}
    </span>
  )
}

function PriorityPill({ priority }) {
  const color = PRIORITY_COLORS[priority] || '#94a3b8'
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
      style={{ backgroundColor: color + 'cc' }}>
      {priority}
    </span>
  )
}

// ── Modal de Detalhe ──────────────────────────────────────────────────────────
function DetailModal({ record, onClose }) {
  if (!record) return null
  const groups = [
    { label: 'A — Identificação', fields: [
      ['ID / Código', record.code], ['Período de referência', record.referencePeriod],
      ['Periodicidade', record.periodicity], ['Província', record.province],
      ['Distrito / Área agregada', record.district], ['Data de recolha', record.collectionDate],
      ['Unidade responsável', record.responsibleUnit],
    ]},
    { label: 'B — Caracterização Criminal', fields: [
      ['Categoria criminal', record.category], ['Subcategoria / descrição agregada', record.subcategory],
      ['Ocorrências registadas', record.occurrences], ['Ocorrências no período anterior', record.previousOccurrences],
      ['Variação (%)', record.variationPct != null && !isNaN(Number(record.variationPct)) ? Number(record.variationPct).toFixed(1) + '%' : 'N/C'],
      ['Tendência', record.trend],
    ]},
    { label: 'C — Padrões Criminais', fields: [
      ['Estado de verificação', record.verificationStatus],
      ['Padrões recorrentes confirmados', record.recurrentPatterns],
      ['Descrição do padrão agregado', record.patternDescription],
      ['Distribuição temporal agregada', record.temporalDistribution],
      ['Distribuição geográfica agregada', record.geographicDistribution],
    ]},
    { label: 'D — Impacto e Resultados', fields: [
      ['Impacto sobre a comunidade', record.communityImpact],
      ['Danos / prejuízos agregados', record.damagesLosses],
      ['Casos encaminhados para investigação', record.casesForwarded],
      ['Casos concluídos / resolvidos', record.casesResolved],
      ['Alertas analíticos emitidos', record.alertsIssued],
    ]},
    { label: 'E — Fontes e Análise', fields: [
      ['Fonte autorizada / referência', record.sourceReference],
      ['Confiabilidade da fonte', record.sourceReliability],
      ['Confiança da análise', record.analysisConfidence],
      ['Lacunas de informação', record.informationGaps],
      ['Prioridade analítica', record.analyticalPriority],
      ['Produto de inteligência requerido', record.requiredProduct],
      ['Recomendação / encaminhamento', record.recommendation],
    ]},
    { label: 'F — Controlo e Acompanhamento', fields: [
      ['Estado do registo', record.status],
      ['Responsável pela validação', record.validatedBy],
      ['Data da próxima revisão', record.nextReviewDate],
      ['Observações', record.notes],
    ]},
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#0b213f] border border-[#245B8F]/60 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-[#163A5F] px-6 py-4 flex items-center justify-between border-b border-[#245B8F]/40 rounded-t-2xl">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C6A45C]">Módulo 2 — Inteligência Criminal</div>
            <h2 className="text-white font-bold text-lg">{record.code}</h2>
            <div className="flex items-center gap-2 mt-1">
              <TrendBadge trend={record.trend} />
              <StatusPill status={record.status} />
              <PriorityPill priority={record.analyticalPriority} />
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          {groups.map(g => (
            <div key={g.label}>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#C6A45C] mb-2 pb-1 border-b border-[#245B8F]/40">{g.label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {g.fields.map(([k, v]) => v != null && v !== '' && (
                  <div key={k}>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">{k}</span>
                    <p className="text-sm text-white font-medium">{String(v)}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Componente Principal ──────────────────────────────────────────────────────
export default function Module2Criminal({ records = [], onOpenModal, onEditRecord, onDeleteRecord, onUpdateStatus }) {
  const { save } = useData()
  const [tab, setTab] = useState('dashboard')
  const [filterPeriod, setFilterPeriod] = useState('Todas')
  const [filterProv, setFilterProv] = useState('Todas')
  const [filterDistrict, setFilterDistrict] = useState('Todas')
  const [filterCat, setFilterCat] = useState('Todas')
  const [filterTrend, setFilterTrend] = useState('Todas')
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterPriority, setFilterPriority] = useState('Todas')
  const [filterImpact, setFilterImpact] = useState('Todos')
  const [mapProvince, setMapProvince] = useState(null)
  const [search, setSearch] = useState('')
  const [detailRecord, setDetailRecord] = useState(null)

  // ── Dados filtrados ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return records.filter(r => {
      if (filterPeriod !== 'Todas') {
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
      if (filterStatus !== 'Todos' && r.status !== filterStatus) return false
      if (filterPriority !== 'Todas' && r.analyticalPriority !== filterPriority) return false
      if (filterImpact !== 'Todos' && r.communityImpact !== filterImpact) return false
      if (mapProvince && r.province !== mapProvince) return false
      if (search) {
        const q = search.toLowerCase()
        return (r.code?.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q) ||
          r.province?.toLowerCase().includes(q) || r.district?.toLowerCase().includes(q) || r.subcategory?.toLowerCase().includes(q))
      }
      return true
    })
  }, [records, filterPeriod, filterProv, filterDistrict, filterCat, filterTrend, filterStatus, filterPriority, filterImpact, mapProvince, search])

  // ── KPIs Globais ─────────────────────────────────────────────────────────────
  const kpi = useMemo(() => {
    const totalOcc = filtered.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
    const totalFwd = filtered.reduce((s, r) => s + (Number(r.casesForwarded) || 0), 0)
    const totalRes = filtered.reduce((s, r) => s + (Number(r.casesResolved) || 0), 0)
    const totalAlerts = filtered.reduce((s, r) => s + (Number(r.alertsIssued) || 0), 0)
    const verified = filtered.filter(r => r.verificationStatus === 'Verificado').length
    const urgent = filtered.filter(r => r.analyticalPriority === 'Urgente').length
    const inAnalysis = filtered.filter(r => r.status === 'Em análise').length
    const resolved = filtered.filter(r => r.status === 'Validado').length
    return { total: filtered.length, totalOcc, totalFwd, totalRes, totalAlerts, verified, urgent, inAnalysis, resolved }
  }, [filtered])

  // ── Dados de Gráficos ─────────────────────────────────────────────────────────
  const trendData = useMemo(() => {
    const counts = {}
    CRIMINAL_TRENDS.forEach(t => counts[t] = 0)
    filtered.forEach(r => { if (r.trend) counts[r.trend] = (counts[r.trend] || 0) + 1 })
    return Object.entries(counts).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const categoryData = useMemo(() => {
    const counts = {}
    filtered.forEach(r => { if (r.category) counts[r.category] = (counts[r.category] || 0) + 1 })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const impactData = useMemo(() => {
    const counts = {}
    CRIMINAL_COMMUNITY_IMPACTS.forEach(i => counts[i] = 0)
    filtered.forEach(r => { if (r.communityImpact) counts[r.communityImpact] = (counts[r.communityImpact] || 0) + 1 })
    return Object.entries(counts).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const provinceData = useMemo(() => {
    const pMap = {}
    filtered.forEach(r => {
      const p = r.province || 'Desconhecido'
      if (!pMap[p]) pMap[p] = { registos: 0, ocorrencias: 0, encaminhados: 0, resolvidos: 0, alertas: 0 }
      pMap[p].registos++
      pMap[p].ocorrencias += Number(r.occurrences) || 0
      pMap[p].encaminhados += Number(r.casesForwarded) || 0
      pMap[p].resolvidos += Number(r.casesResolved) || 0
      pMap[p].alertas += Number(r.alertsIssued) || 0
    })
    return Object.entries(pMap).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.ocorrencias - a.ocorrencias)
  }, [filtered])

  const priorityData = useMemo(() => {
    const counts = {}
    CRIMINAL_ANALYTICAL_PRIORITIES.forEach(p => counts[p] = 0)
    filtered.forEach(r => { if (r.analyticalPriority) counts[r.analyticalPriority] = (counts[r.analyticalPriority] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const patternData = useMemo(() => {
    const yes = filtered.filter(r => r.recurrentPatterns === 'Sim').length
    const no = filtered.filter(r => r.recurrentPatterns === 'Não').length
    const confirming = filtered.filter(r => r.recurrentPatterns === 'Em confirmação').length
    const tbd = filtered.filter(r => r.recurrentPatterns === 'Por determinar').length
    return [
      { name: 'Confirmados', value: yes },
      { name: 'Não confirmados', value: no },
      { name: 'Em confirmação', value: confirming },
      { name: 'Por determinar', value: tbd },
    ].filter(d => d.value > 0)
  }, [filtered])

  const topAlerts = useMemo(() =>
    filtered.filter(r => r.alertsIssued > 0)
      .sort((a, b) => b.alertsIssued - a.alertsIssued)
      .slice(0, 7), [filtered])

  const topRecs = useMemo(() =>
    filtered.filter(r => r.recommendation)
      .sort((a, b) => {
        const order = { 'Urgente': 0, 'Prioritária': 1, 'Rotina': 2 }
        return (order[a.analyticalPriority] ?? 3) - (order[b.analyticalPriority] ?? 3)
      })
      .slice(0, 5), [filtered])

  const riskMap = useMemo(() => {
    const map = {}
    filtered.forEach(r => {
      const p = r.province
      if (!p) return
      const impactOrder = { 'Crítico': 4, 'Alto': 3, 'Moderado': 2, 'Baixo': 1, 'Não avaliado': 0 }
      if (!map[p] || (impactOrder[r.communityImpact] || 0) > (impactOrder[map[p]] || 0)) {
        map[p] = r.communityImpact || 'Não avaliado'
      }
    })
    return map
  }, [filtered])

  function clearFilters() {
    setFilterPeriod('Todas'); setFilterProv('Todas'); setFilterDistrict('Todas'); setFilterCat('Todas')
    setFilterTrend('Todas'); setFilterStatus('Todos'); setFilterPriority('Todas')
    setFilterImpact('Todos'); setMapProvince(null); setSearch('')
  }

  const now = new Date().toLocaleString('pt-MZ', { dateStyle: 'full', timeStyle: 'short' })

  // ── Tabs ──────────────────────────────────────────────────────────────────────
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'nova_recolha', label: 'Nova Recolha', icon: Plus },
    { id: 'recolha', label: 'Recolha Criminal', icon: ClipboardList },
    { id: 'infografico', label: 'Infográfico M2', icon: FileBarChart },
    { id: 'relatorios', label: 'Relatórios', icon: FileText },
    { id: 'instrucoes', label: 'Instruções', icon: Info },
    { id: 'config', label: 'Configurações', icon: Shield },
  ]

  return (
    <div className="space-y-5 text-slate-100">
      {/* Cabeçalho Institucional */}
      <div className="bg-[#163A5F] border-b border-[#245B8F]/60 px-6 py-4 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-[#C6A45C]">
                MÓDULO 2
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                SERNIC — Serviço Nacional de Investigação Criminal
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">Inteligência Criminal</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Última actualização</div>
              <div className="text-sm font-bold text-[#C6A45C]">{now}</div>
            </div>
            <button
              onClick={() => exportModule2XLSX(filtered, filterPeriod || 'Outubro 2026', `UTIP_Modulo2_Inteligencia_Criminal_${new Date().toISOString().slice(0, 10)}.xlsx`)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg font-bold text-sm transition-colors cursor-pointer"
              title="Baixar registos criminais em Excel (.xlsx) com cabeçalhos oficiais em Português"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">Baixar em Excel (.xlsx)</span>
            </button>
            <button
              onClick={() => setTab('nova_recolha')}
              className="flex items-center gap-2 bg-[#C6A45C] hover:bg-[#b89344] text-[#0b213f] px-4 py-2 rounded-lg font-bold text-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nova Recolha
            </button>
          </div>
        </div>
      </div>

      {/* Navegação Lateral (tabs) */}
      <div className="flex border-b border-[#245B8F]/40 bg-[#0d1f38] overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
              tab === t.id
                ? 'border-[#C6A45C] text-[#C6A45C]'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── NOVA RECOLHA (FORMULÁRIO EMBUTIDO NO PRÓPRIO MÓDULO SEM POPUP) ───────── */}
      {tab === 'nova_recolha' && (
        <div className="p-4 md:p-6 space-y-5">
          <CriminalInlineForm
            onSave={async (newRecord) => {
              await save('criminal', newRecord)
            }}
            onCancel={() => setTab('recolha')}
          />
        </div>
      )}

      {/* ─── DASHBOARD ─────────────────────────────────────────────────────────── */}
      {tab === 'dashboard' && (
        <div className="p-4 md:p-6 space-y-5">
          {/* Filtros */}
          <div className="bg-[#163A5F]/50 border border-[#245B8F]/40 rounded-2xl p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Período</label>
                <select value={filterPeriod} onChange={e => setFilterPeriod(e.target.value)}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]">
                  <option value="Todas">Todos</option>
                  {REFERENCE_PERIODS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Província</label>
                <select
                  value={filterProv}
                  onChange={e => {
                    setFilterProv(e.target.value)
                    setFilterDistrict('Todas')
                  }}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]"
                >
                  <option value="Todas">Todas</option>
                  {PROVINCES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Distrito</label>
                <select
                  value={filterDistrict}
                  onChange={e => {
                    const d = e.target.value
                    setFilterDistrict(d)
                    if (d !== 'Todas' && filterProv === 'Todas') {
                      const p = getProvinceForDistrict(d)
                      if (p) setFilterProv(p)
                    }
                  }}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C] min-w-[160px]"
                >
                  <option value="Todas">
                    {filterProv === 'Todas' ? 'Todos os Distritos (Nacional)' : `Todos os Distritos (${filterProv})`}
                  </option>
                  {filterProv !== 'Todas' ? (
                    getDistrictsForProvince(filterProv).map(d => <option key={d} value={d}>{d}</option>)
                  ) : (
                    Object.entries(getAllDistrictsGrouped()).map(([prov, dists]) => (
                      <optgroup key={prov} label={prov}>
                        {dists.map(d => (
                          <option key={`${prov}-${d}`} value={d}>{d} ({prov})</option>
                        ))}
                      </optgroup>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Categoria</label>
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]">
                  <option value="Todas">Todas</option>
                  {CRIMINAL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Tendência</label>
                <select value={filterTrend} onChange={e => setFilterTrend(e.target.value)}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]">
                  <option value="Todas">Todas</option>
                  {CRIMINAL_TRENDS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Estado</label>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]">
                  <option value="Todos">Todos</option>
                  {CRIMINAL_RECORD_STATES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Prioridade</label>
                <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
                  className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C6A45C]">
                  <option value="Todas">Todas</option>
                  {CRIMINAL_ANALYTICAL_PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <button onClick={clearFilters}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-[#C6A45C]/60 text-[#C6A45C] hover:bg-[#C6A45C]/10 text-sm font-semibold transition-colors">
                <RefreshCw className="w-3.5 h-3.5" /> Limpar Filtros
              </button>
            </div>
          </div>

          {/* KPI Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <KpiCard icon={ClipboardList} label="Registos" value={kpi.total} sub="Total recebidos" />
            <KpiCard icon={Hash} label="Ocorrências" value={kpi.totalOcc.toLocaleString()} sub="Casos registados" color="#f97316" />
            <KpiCard icon={Activity} label="Casos em Análise" value={kpi.inAnalysis} sub="Estado: Em análise" color={C.amber} />
            <KpiCard icon={CheckCircle2} label="Casos Resolvidos" value={kpi.totalRes.toLocaleString()} sub="Concluídos/resolvidos" color={C.green} />
            <KpiCard icon={Bell} label="Alertas Emitidos" value={kpi.totalAlerts} sub="Alertas analíticos" color={C.red} />
            <KpiCard icon={Clock} label="Pendentes" value={kpi.total - kpi.resolved} sub="Não validados" color="#94a3b8" />
          </div>

          {/* Secção 1 — Visão Geral */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SectionCard title="1. Visão Geral da Situação Criminal" subtitle="Síntese da informação criminal agregada das 11 unidades territoriais" className="lg:col-span-1">
              <MozambiqueMap
                selectedProvince={mapProvince}
                onSelectProvince={p => { setMapProvince(p); if (p) setFilterProv(p) }}
                theme="dark"
                height={300}
                customRiskMap={riskMap}
              />
              <div className="grid grid-cols-2 gap-2 mt-3">
                {[
                  ['Províncias analisadas', [...new Set(filtered.map(r => r.province))].length, C.gold],
                  ['Registos recebidos', kpi.total, C.blue],
                  ['Registos verificados', filtered.filter(r => r.verificationStatus === 'Verificado').length, C.green],
                  ['Casos em análise', kpi.inAnalysis, C.amber],
                  ['Alertas emitidos', kpi.totalAlerts, C.red],
                  ['Casos encaminhados', kpi.totalFwd, C.mid],
                ].map(([l, v, c]) => (
                  <div key={l} className="bg-[#0b213f]/60 rounded-lg p-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: c }}></div>
                    <div>
                      <div className="text-[10px] text-slate-400">{l}</div>
                      <div className="text-base font-bold text-white">{v}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Secção 2 — Evolução e Tendência */}
            <SectionCard title="2. Evolução e Tendência Criminal" subtitle="Distribuição dos registos por tendência detectada" className="lg:col-span-1">
              <div className="flex items-center justify-center mb-2">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={trendData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" label={false}>
                      {trendData.map((entry, i) => (
                        <Cell key={i} fill={TREND_COLORS[entry.name] || '#94a3b8'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v + ' registos', n]} contentStyle={{ background: '#0b213f', border: '1px solid #245B8F', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center text-xs font-bold text-slate-300 mb-3">Total de {filtered.length} Registos</div>
              <div className="space-y-1.5">
                {trendData.map(d => (
                  <div key={d.name} className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: TREND_COLORS[d.name] }}></div>
                      <span className="text-slate-300">{d.name}</span>
                    </div>
                    <span className="font-bold text-white">{d.value}</span>
                  </div>
                ))}
              </div>
              {/* Variação percentual média */}
              {filtered.length > 0 && (() => {
                const withVar = filtered.filter(r => r.previousOccurrences > 0)
                if (withVar.length === 0) return null
                const avgVar = withVar.reduce((s, r) => s + (r.variationPct || 0), 0) / withVar.length
                const isPos = avgVar >= 0
                return (
                  <div className={`mt-3 p-2 rounded-lg text-center border ${isPos ? 'border-red-500/40 bg-red-900/20' : 'border-green-500/40 bg-green-900/20'}`}>
                    <div className="text-[10px] text-slate-400">Variação percentual média das ocorrências</div>
                    <div className={`text-xl font-bold ${isPos ? 'text-red-400' : 'text-green-400'}`}>
                      {isPos ? '+' : ''}{!isNaN(Number(avgVar)) ? Number(avgVar).toFixed(1) : '0.0'}%
                    </div>
                    <div className="text-[10px] text-slate-400">vs. período anterior</div>
                  </div>
                )
              })()}
            </SectionCard>

            {/* Secção 3 — Distribuição Territorial */}
            <SectionCard title="3. Distribuição Territorial" subtitle="11 Províncias de Moçambique — Total e Verificação" className="lg:col-span-1">
              <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                {provinceData.map(p => {
                  const trend = filtered.filter(r => r.province === p.name).map(r => r.trend)
                  const dominantTrend = trend.length > 0 ? trend.reduce((a, b, _, arr) => arr.filter(v => v === a).length >= arr.filter(v => v === b).length ? a : b, trend[0]) : 'Estável'
                  return (
                    <div key={p.name}
                      onClick={() => { setMapProvince(p.name); setFilterProv(p.name) }}
                      className="bg-[#0b213f]/60 rounded-lg p-2 flex items-center justify-between gap-2 cursor-pointer hover:bg-[#245B8F]/30 transition-colors">
                      <div>
                        <div className="text-[11px] font-bold text-white">{p.name}</div>
                        <div className="text-[9.5px] text-[#C6A45C] truncate max-w-[200px]" title={`Distritos de ${p.name}: ${getDistrictsForProvince(p.name).join(', ')}`}>
                          Distritos: {getDistrictsForProvince(p.name).slice(0, 3).join(', ')}...
                        </div>
                        <div className="text-[10px] text-slate-400">{p.registos} reg. • {p.ocorrencias} ocorr.</div>
                      </div>
                      <TrendBadge trend={dominantTrend || 'Estável'} />
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          </div>

          {/* Secção 4 — Categorias Criminais */}
          <SectionCard title="4. Principais Categorias Criminais" subtitle="Número de registos e ocorrências por categoria criminal">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#245B8F22" />
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 10 }} width={180} />
                <Tooltip contentStyle={{ background: '#0b213f', border: '1px solid #245B8F', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                <Bar dataKey="value" name="Registos" radius={[0, 4, 4, 0]} fill={C.mid}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={[C.mid, C.gold, C.red, C.green, C.purple, C.teal, '#e11d48', '#0ea5e9', '#f97316', '#8b5cf6', '#06b6d4', '#14b8a6', '#a3a3a3'][i % 13]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>

          {/* Secções 5 + 6 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Secção 5 — Padrões e Tendências */}
            <SectionCard title="5. Padrões e Tendências Identificados" subtitle="Padrões recorrentes confirmados nos registos">
              <div className="flex items-center justify-center mb-2">
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={patternData} cx="50%" cy="50%" innerRadius={35} outerRadius={60} dataKey="value" label={({ name, value }) => `${value}`} labelLine={false}>
                      {patternData.map((_, i) => (
                        <Cell key={i} fill={[C.green, C.red, C.amber, '#94a3b8'][i]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0b213f', border: '1px solid #245B8F', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {patternData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-[11px]">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: [C.green, C.red, C.amber, '#94a3b8'][i] }}></div>
                    <span className="text-slate-300">{d.name}</span>
                    <span className="font-bold text-white ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#245B8F]/40">
                <div className="text-[10px] font-bold uppercase text-[#C6A45C] mb-2">Distribuição Temporal / Geográfica</div>
                {filtered.filter(r => r.temporalDistribution).slice(0, 3).map(r => (
                  <div key={r.code} className="text-[11px] text-slate-300 mb-1">
                    <span className="text-slate-500">{r.province}:</span> {r.temporalDistribution}
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Secção 6 — Impacto sobre a Comunidade */}
            <SectionCard title="6. Impacto sobre a Comunidade" subtitle="Classificação do impacto por categoria de registo">
              <div className="flex items-center justify-center mb-2">
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={impactData} cx="50%" cy="50%" innerRadius={35} outerRadius={60} dataKey="value" label={({ name, value }) => `${value}`} labelLine={false}>
                      {impactData.map((entry, i) => (
                        <Cell key={i} fill={IMPACT_COLORS[entry.name] || '#94a3b8'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0b213f', border: '1px solid #245B8F', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center text-xs font-bold text-slate-300 mb-3">Total de {filtered.length} Registos</div>
              <div className="space-y-1.5">
                {impactData.map(d => (
                  <div key={d.name} className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: IMPACT_COLORS[d.name] }}></div>
                      <span className="text-slate-300">{d.name}</span>
                    </div>
                    <span className="font-bold text-white">{d.value}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Secção 7 — Encaminhamento e Resolução */}
          <SectionCard title="7. Encaminhamento e Resolução" subtitle="Casos encaminhados para investigação e casos concluídos/resolvidos">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-3">
                <div className="bg-[#0b213f]/60 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-[#C6A45C]">{kpi.totalFwd.toLocaleString()}</div>
                  <div className="text-xs text-slate-400 mt-1">Casos Encaminhados</div>
                </div>
                <div className="bg-[#0b213f]/60 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-green-400">{kpi.totalRes.toLocaleString()}</div>
                  <div className="text-xs text-slate-400 mt-1">Casos Resolvidos</div>
                </div>
                {kpi.totalFwd > 0 && (
                  <div className="bg-[#0b213f]/60 rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-blue-400">{Math.round((kpi.totalRes / kpi.totalFwd) * 100)}%</div>
                    <div className="text-xs text-slate-400 mt-1">Taxa de Resolução (declarada)</div>
                  </div>
                )}
              </div>
              <div className="md:col-span-2">
                <div className="text-[10px] font-bold uppercase text-[#C6A45C] mb-2">Distribuição por Província</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={provinceData.slice(0, 8)} margin={{ left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B8F22" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: '#0b213f', border: '1px solid #245B8F', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="encaminhados" name="Encaminhados" fill={C.mid} radius={[2, 2, 0, 0]} />
                    <Bar dataKey="resolvidos" name="Resolvidos" fill={C.green} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </SectionCard>

          {/* Secção 8 — Alertas e Prioridades */}
          <SectionCard title="8. Alertas e Prioridades Analíticas" subtitle="Registos com alertas emitidos e distribuição por prioridade analítica">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-red-900/30 border border-red-500/40 rounded-xl p-3 text-center">
                    <Bell className="w-5 h-5 text-red-400 mx-auto mb-1" />
                    <div className="text-2xl font-bold text-red-400">{kpi.totalAlerts}</div>
                    <div className="text-[10px] text-slate-400">Alertas Emitidos</div>
                  </div>
                  <div className="bg-orange-900/30 border border-orange-500/40 rounded-xl p-3 text-center">
                    <AlertCircle className="w-5 h-5 text-orange-400 mx-auto mb-1" />
                    <div className="text-2xl font-bold text-orange-400">{kpi.urgent}</div>
                    <div className="text-[10px] text-slate-400">Prioridade Urgente</div>
                  </div>
                </div>
                <div className="space-y-2">
                  {priorityData.map(p => (
                    <div key={p.name} className="flex items-center justify-between gap-2 p-2 bg-[#0b213f]/60 rounded-lg">
                      <span className="text-sm text-slate-300">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 rounded-full" style={{ width: `${Math.max(8, (p.value / (kpi.total || 1)) * 80)}px`, backgroundColor: PRIORITY_COLORS[p.name] }}></div>
                        <span className="text-sm font-bold text-white w-6 text-right">{p.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-[#C6A45C] mb-2">Registos com Alertas</div>
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {topAlerts.map(r => (
                    <div key={r.code} className="bg-[#0b213f]/60 rounded-lg p-2.5 flex items-start gap-2 cursor-pointer hover:bg-[#245B8F]/20"
                      onClick={() => setDetailRecord(r)}>
                      <Bell className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-bold text-white truncate">{r.category}</div>
                        <div className="text-[10px] text-slate-400">{r.province} • {r.alertsIssued} alerta(s)</div>
                      </div>
                      <PriorityPill priority={r.analyticalPriority} />
                    </div>
                  ))}
                  {topAlerts.length === 0 && <div className="text-[11px] text-slate-500 text-center py-4">Nenhum alerta nos registos filtrados</div>}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Secção 9 — Produtos de Inteligência Criminal */}
          <SectionCard title="9. Produtos de Inteligência Criminal" subtitle="Documentos analíticos disponíveis para geração">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: 'Relatório Estatístico', icon: FileSpreadsheet, color: C.mid },
                { label: 'Análise de Tendências', icon: TrendingUp, color: C.gold },
                { label: 'Alerta Analítico', icon: Bell, color: C.red },
                { label: 'Briefing', icon: FileText, color: C.green },
                { label: 'Relatório Temático', icon: FileCheck, color: C.purple },
              ].map(p => (
                <button key={p.label}
                  onClick={() => setTab('relatorios')}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#245B8F]/40 bg-[#0b213f]/60 hover:bg-[#245B8F]/30 transition-colors text-center cursor-pointer">
                  <div className="p-2.5 rounded-lg" style={{ background: p.color + '22' }}>
                    <p.icon className="w-5 h-5" style={{ color: p.color }} />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-300">{p.label}</span>
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Rodapé */}
          <div className="text-center text-[10px] text-slate-500 py-2">
            UTIP — Inteligência Criminal • Última actualização: {now} • Módulo 2 | Versão 1.0
          </div>
        </div>
      )}

      {/* ─── RECOLHA CRIMINAL ─────────────────────────────────────────────────── */}
      {tab === 'recolha' && (
        <div className="p-4 md:p-6 space-y-4">
          {/* Barra de pesquisa e acções */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Pesquisar por código, categoria, província..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#163A5F]/60 border border-[#245B8F]/60 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#C6A45C]" />
            </div>
            <div className="flex items-center gap-2">
              <select value={filterPeriod} onChange={e => setFilterPeriod(e.target.value)}
                className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none">
                <option value="Todas">Todos os Períodos</option>
                {REFERENCE_PERIODS.map(p => <option key={p}>{p}</option>)}
              </select>
              <select
                value={filterProv}
                onChange={e => {
                  setFilterProv(e.target.value)
                  setFilterDistrict('Todas')
                }}
                className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
              >
                <option value="Todas">Todas as Províncias</option>
                {PROVINCES.map(p => <option key={p}>{p}</option>)}
              </select>
              <select
                value={filterDistrict}
                onChange={e => setFilterDistrict(e.target.value)}
                className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
              >
                <option value="Todas">Todos os Distritos</option>
                {getDistrictsForProvince(filterProv).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="bg-[#0b213f] border border-[#245B8F]/60 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none">
                <option value="Todos">Todos os Estados</option>
                {CRIMINAL_RECORD_STATES.map(s => <option key={s}>{s}</option>)}
              </select>
              <button onClick={() => onOpenModal?.('criminal')}
                className="flex items-center gap-2 bg-[#C6A45C] hover:bg-[#b89344] text-[#0b213f] px-4 py-2 rounded-lg font-bold text-sm transition-colors">
                <Plus className="w-4 h-4" /> Nova Recolha
              </button>
            </div>
          </div>

          {/* Contador */}
          <div className="text-sm text-slate-400">{filtered.length} registo(s) encontrado(s)</div>

          {/* Tabela */}
          <div className="bg-[#163A5F]/30 border border-[#245B8F]/40 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#163A5F]/80 border-b border-[#245B8F]/40">
                    {['Código', 'Período', 'Província / Distrito', 'Categoria Criminal', 'Ocorr.', 'Anterior', 'Var.%', 'Tendência', 'Enc.', 'Res.', 'Alertas', 'Impacto', 'Prioridade', 'Estado', 'Acções'].map(h => (
                      <th key={h} className="px-3 py-2.5 text-left font-bold text-slate-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <tr key={r.id || r.code} className={`border-b border-[#245B8F]/20 hover:bg-[#245B8F]/10 transition-colors ${i % 2 === 0 ? '' : 'bg-[#163A5F]/20'}`}>
                      <td className="px-3 py-2 text-[#C6A45C] font-mono font-bold whitespace-nowrap">{r.code}</td>
                      <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{r.referencePeriod}</td>
                      <td className="px-3 py-2 text-slate-200 whitespace-nowrap">
                        <div className="font-semibold">{r.province}</div>
                        {r.district && <div className="text-[10px] text-slate-400 font-normal">{r.district}</div>}
                      </td>
                      <td className="px-3 py-2 text-slate-200 max-w-[160px] truncate" title={r.category}>{r.category}</td>
                      <td className="px-3 py-2 text-white font-bold text-center">{r.occurrences}</td>
                      <td className="px-3 py-2 text-slate-400 text-center">{r.previousOccurrences ?? '—'}</td>
                      <td className="px-3 py-2 text-center font-bold" style={{ color: (r.variationPct || 0) > 0 ? '#ef4444' : (r.variationPct || 0) < 0 ? '#10b981' : '#eab308' }}>
                        {r.variationPct != null && !isNaN(Number(r.variationPct)) ? (Number(r.variationPct) > 0 ? '+' : '') + Number(r.variationPct).toFixed(1) + '%' : 'N/C'}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap"><TrendBadge trend={r.trend} /></td>
                      <td className="px-3 py-2 text-center text-slate-300">{r.casesForwarded}</td>
                      <td className="px-3 py-2 text-center text-green-400 font-bold">{r.casesResolved}</td>
                      <td className="px-3 py-2 text-center">
                        {r.alertsIssued > 0 ? <span className="text-red-400 font-bold">{r.alertsIssued}</span> : <span className="text-slate-500">0</span>}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white" style={{ backgroundColor: (IMPACT_COLORS[r.communityImpact] || '#94a3b8') + 'cc' }}>{r.communityImpact}</span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap"><PriorityPill priority={r.analyticalPriority} /></td>
                      <td className="px-3 py-2 whitespace-nowrap"><StatusPill status={r.status} /></td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setDetailRecord(r)} title="Ver detalhe" className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"><Eye className="w-3.5 h-3.5" /></button>
                          <button onClick={() => onEditRecord?.(r)} title="Editar" className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
                          {r.status !== 'Validado' && (
                            <button onClick={() => onUpdateStatus?.(r.id, 'Validado')} title="Validar" className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-green-400"><CheckCircle2 className="w-3.5 h-3.5" /></button>
                          )}
                          <button onClick={() => onDeleteRecord?.(r.id)} title="Eliminar" className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={15} className="px-4 py-8 text-center text-slate-500">Nenhum registo encontrado com os filtros seleccionados.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── INSTRUÇÕES ────────────────────────────────────────────────────────── */}
      {tab === 'instrucoes' && (
        <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4">
          <div className="bg-[#163A5F] border border-[#245B8F]/60 rounded-2xl p-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C6A45C] mb-1">UTIP — Módulo 2: Inteligência Criminal</div>
            <h2 className="text-2xl font-bold text-white mb-1">Instruções de Preenchimento</h2>
            <p className="text-slate-400 text-sm">Orientações oficiais para a recolha de dados criminais agregados nas 11 províncias de Moçambique.</p>
          </div>

          {[
            { title: '1. Objectivo da Recolha Criminal', content: 'Recolher dados agregados sobre fenómenos criminais, tendências e padrões, apoiando a análise criminal e a produção de relatórios institucionais de inteligência. Esta recolha destina-se à produção de informação analítica — não à gestão de processos individuais ou investigações específicas.' },
            { title: '2. Cobertura Territorial', content: 'As 11 unidades territoriais de Moçambique: Niassa, Cabo Delgado, Nampula, Zambézia, Tete, Manica, Sofala, Inhambane, Gaza, Maputo Província e Cidade de Maputo. Cada registo deve identificar a sua origem territorial com precisão.' },
            { title: '3. Periodicidade da Recolha', content: 'Seleccionar diário, semanal, mensal ou trimestral conforme a fonte e o procedimento institucional. A periodicidade deve ser consistente ao longo do tempo para permitir comparações válidas entre períodos.' },
            { title: '4. Preenchimento das Categorias Criminais', content: 'Utilizar exclusivamente as categorias oficiais do sistema: Crimes contra pessoas, Crimes contra património, Crimes violentos, Crime organizado, Crimes económico-financeiros, Tráfico de drogas, Tráfico de pessoas, Cibercrime, Crimes rodoviários, Violência doméstica e Outros. Não criar categorias não padronizadas.' },
            { title: '5. Registo de Ocorrências Actuais e Anteriores', content: 'O campo "Ocorrências registadas" representa o número total de ocorrências agregadas no período de referência. O campo "Ocorrências no período anterior" é necessário para o cálculo da variação percentual. Ambos devem ser preenchidos com dados autorizados e verificados.' },
            { title: '6. Cálculo da Variação Percentual', content: 'A variação é calculada automaticamente: Variação (%) = ((Ocorrências actuais − Ocorrências anteriores) / Ocorrências anteriores) × 100. Se o período anterior for zero ou estiver vazio, o resultado fica em branco (não calculável). O resultado calculado não pode ser alterado manualmente sem justificação autorizada.' },
            { title: '7. Interpretação das Tendências', content: 'Não interpretar automaticamente o aumento de ocorrências como prova de aumento real da criminalidade. Considerar sempre: a qualidade da fonte, alterações nas metodologias de registo, comparabilidade dos períodos e contexto territorial. Uma variação numérica não é evidência isolada de causalidade.' },
            { title: '8. Identificação de Padrões Recorrentes', content: 'O campo "Padrões recorrentes confirmados" deve ser preenchido com: Sim (padrão estabelecido e validado), Não (sem padrão identificado), Em confirmação (padrão provisório) ou Por determinar (análise pendente). Apresentar apenas padrões sustentados por informação verificada.' },
            { title: '9. Distribuição Temporal e Geográfica Agregada', content: 'Descrever os padrões observados em termos de distribuição no tempo (ex.: horário nocturno, fins-de-semana) e no espaço (ex.: eixos rodoviários, zonas fronteiriças). Usar descrições agregadas — não coordenadas específicas de ocorrências individuais.' },
            { title: '10. Avaliação do Impacto sobre a Comunidade', content: 'Classificar o impacto com base nos dados disponíveis: Baixo, Moderado, Alto, Crítico ou Não avaliado. O impacto sobre a comunidade é uma dimensão diferente do número de ocorrências. Não confundir volume criminal com grau de impacto.' },
            { title: '11. Registo de Casos Encaminhados e Concluídos', content: 'Casos encaminhados: número de situações remetidas para investigação aprofundada. Casos concluídos/resolvidos: número de processos encerrados com resultado. Estes indicadores representam números declarados — não constituem uma taxa de resolução sem metodologia definida.' },
            { title: '12. Fontes Autorizadas', content: 'Registar referências autorizadas (ex.: Relatórios do Comando Provincial PRM, Alfândegas de Moçambique, SERNIC). Não inserir credenciais de acesso, dados operacionais sensíveis, nomes de informadores ou conteúdo de investigações restritas.' },
            { title: '13. Confiabilidade da Fonte', content: 'Classificar a confiabilidade como Alta, Média, Baixa ou Não avaliada. Uma fonte com baixa confiabilidade não invalida o registo, mas deve ser indicada para que o analista possa ponderar o peso da informação na sua análise.' },
            { title: '14. Confiança da Análise', content: 'Classificar a confiança como Alta, Média, Baixa ou Não avaliada. Reflecte a robustez da análise face às evidências disponíveis — não é a mesma coisa que a confiabilidade da fonte. Uma fonte fiável pode ter análise incompleta por lacunas de informação.' },
            { title: '15. Prioridade Analítica', content: 'Classificar como: Rotina (acompanhamento regular), Prioritária (atenção elevada, resposta planeada) ou Urgente (atenção imediata requerida). Esta classificação orienta a alocação de recursos analíticos — não substitui o juízo do oficial responsável.' },
            { title: '16. Produtos de Inteligência', content: 'Indicar o tipo de produto analítico requerido: Relatório estatístico, Análise de tendências, Alerta analítico, Briefing ou Relatório temático. Os produtos devem ser gerados com base nos dados verificados e validados disponíveis.' },
            { title: '17. Verificação e Validação', content: 'Verificado: a informação foi cruzada com outras fontes. Validado: o registo foi revisto e aprovado pelo responsável competente. Pendente: ainda não analisado. Em análise: revisão em curso. A distinção entre informação comunicada, verificada e validada é fundamental.' },
            { title: '18. Protecção da Informação', content: 'Esta recolha trabalha exclusivamente com dados agregados. É expressamente proibido inserir: nomes de suspeitos ou vítimas, contactos pessoais, moradas particulares, identificadores pessoais, credenciais de acesso, conteúdo de investigações restritas ou informações operacionais sensíveis. AVISO: Os dados de demonstração são fictícios e não representam estatísticas criminais reais de Moçambique.' },
          ].map((s, i) => (
            <div key={i} className="bg-[#163A5F]/50 border border-[#245B8F]/40 rounded-xl p-5">
              <h3 className="font-bold text-[#C6A45C] mb-2">{s.title}</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{s.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* ─── INFOGRÁFICO MÓDULO 2 ────────────────────────────────────────────── */}
      {tab === 'infografico' && (
        <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-4">
          <Module2InfographicReport records={filtered.length ? filtered : records} />
        </div>
      )}

      {/* ─── RELATÓRIOS ─────────────────────────────────────────────────────────── */}
      {tab === 'relatorios' && (
        <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
          <div className="bg-[#163A5F] border border-[#245B8F]/60 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Relatórios — Módulo 2</h2>
              <p className="text-slate-400 text-sm">Produtos de inteligência criminal geráveis com base nos registos consolidados e validados.</p>
            </div>
            <button
              onClick={() => exportModule2XLSX(filtered.length ? filtered : records, filterPeriod || 'Outubro 2026', `UTIP_Modulo2_Base_Geral_${new Date().toISOString().slice(0, 10)}.xlsx`)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer self-start md:self-auto"
            >
              <FileSpreadsheet className="w-4 h-4" /> Baixar Todos em Excel (.xlsx)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Relatório Estatístico Criminal', icon: FileSpreadsheet, desc: 'Sumário estatístico das ocorrências agregadas por província, categoria e período.', color: C.mid },
              { label: 'Análise de Tendências', icon: TrendingUp, desc: 'Comparação de tendências entre períodos com variações percentuais calculadas.', color: C.gold },
              { label: 'Alerta Analítico', icon: Bell, desc: 'Destaque de registos urgentes, alertas emitidos e áreas de risco elevado.', color: C.red },
              { label: 'Briefing Executivo', icon: FileText, desc: 'Síntese executiva para tomadores de decisão com indicadores essenciais.', color: C.green },
              { label: 'Relatório Temático', icon: FileCheck, desc: 'Análise aprofundada por categoria criminal, província ou período específico.', color: C.purple },
            ].map(p => (
              <div key={p.label} className="bg-[#163A5F]/50 border border-[#245B8F]/40 rounded-xl p-5 flex gap-4 items-start">
                <div className="p-3 rounded-xl flex-shrink-0" style={{ background: p.color + '22' }}>
                  <p.icon className="w-5 h-5" style={{ color: p.color }} />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white mb-1">{p.label}</div>
                  <div className="text-xs text-slate-400 mb-3">{p.desc}</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => exportCriminalPDF(filtered.length ? filtered : records, filterPeriod)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#245B8F]/60 hover:bg-[#245B8F] text-xs font-bold text-white transition-colors cursor-pointer"
                      title="Baixar Relatório em PDF"
                    >
                      <Printer className="w-3.5 h-3.5" /> PDF
                    </button>
                    <button
                      onClick={() => exportModule2XLSX(filtered.length ? filtered : records, filterPeriod || 'Outubro 2026', `UTIP_Modulo2_${p.label.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/70 hover:bg-emerald-600 text-xs font-bold text-white transition-colors cursor-pointer"
                      title="Baixar Relatório em Excel (.xlsx) com cabeçalhos oficiais em Português"
                    >
                      <Download className="w-3.5 h-3.5" /> Excel (.xlsx)
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Painel Infográfico Integrado do Módulo 2 */}
          <div className="pt-4 border-t border-[#245B8F]/30">
            <h3 className="text-sm font-bold text-[#C6A45C] uppercase tracking-wider mb-3">Painel Infográfico Oficial — Inteligência Criminal</h3>
            <Module2InfographicReport records={filtered.length ? filtered : records} />
          </div>

          <div className="bg-amber-900/20 border border-amber-500/40 rounded-xl p-4 text-sm text-amber-200">
            <strong>Nota:</strong> Os relatórios são gerados com base nos dados actualmente disponíveis na base de dados local. Dados simulados para fins de demonstração — não constituem estatísticas criminais oficiais.
          </div>
        </div>
      )}

      {/* ─── CONFIGURAÇÕES ──────────────────────────────────────────────────────── */}
      {tab === 'config' && (
        <div className="p-4 md:p-6 max-w-2xl mx-auto">
          <div className="bg-[#163A5F] border border-[#245B8F]/60 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Configurações — Módulo 2</h2>
            <div className="grid grid-cols-1 gap-3">
              {[
                { label: 'Período de referência predefinido', value: 'Outubro 2026' },
                { label: 'Unidade responsável predefinida', value: 'Departamento de Inteligência Criminal UTIP' },
                { label: 'Estado do registo inicial', value: 'Em análise' },
                { label: 'Alerta automático por variação (%)', value: '+20% ou superior' },
              ].map(c => (
                <div key={c.label} className="flex items-center justify-between p-3 bg-[#0b213f]/60 rounded-lg">
                  <span className="text-sm text-slate-300">{c.label}</span>
                  <span className="text-sm font-bold text-[#C6A45C]">{c.value}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#245B8F]/40 text-xs text-slate-500">
              As configurações são definidas pelo Administrador do Sistema. Para alterações, contactar o responsável técnico da UTIP.
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhe */}
      {detailRecord && <DetailModal record={detailRecord} onClose={() => setDetailRecord(null)} />}
    </div>
  )
}
