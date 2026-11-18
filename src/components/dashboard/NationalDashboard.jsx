import React, { useState, useMemo } from 'react'
import {
  FileText,
  Users,
  AlertTriangle,
  Activity,
  FileCheck,
  Globe2,
  ShieldAlert,
  ShieldCheck,
  BrainCircuit,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  CheckSquare,
  Plus,
  Maximize2,
  CheckCircle2,
  Clock,
  RotateCcw,
  Eye,
  Filter,
  MapPin,
  Bell,
  BarChart3,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, MODULES } from '../../constants'
import { useTheme } from '../../hooks/useTheme'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'

export default function NationalDashboard({
  data,
  onNavigate,
  onOpenRecordModal,
  onExportReport,
}) {
  const { isDark } = useTheme()
  const { strategic = [], criminal = [], operational = [], digital = [] } = data || {}

  const [selectedProvince, setSelectedProvince] = useState(null)
  const [selectedRecordDetail, setSelectedRecordDetail] = useState(null)

  // ── INDICADORES PRINCIPAIS ────────────────────────────────────────────────
  const totalRecords = strategic.length + criminal.length + operational.length + digital.length

  const validatedRecords = useMemo(() => {
    return (
      strategic.filter((r) => r.status === 'Validado').length +
      criminal.filter((r) => r.status === 'Validado').length +
      operational.filter((r) => r.status === 'Validado').length +
      digital.filter((r) => r.status === 'Validado').length
    )
  }, [strategic, criminal, operational, digital])

  const pendingRecords = totalRecords - validatedRecords

  const activitiesInProgress = useMemo(
    () => operational.filter((r) => r.executionState === 'Em curso').length,
    [operational]
  )

  const activitiesCompleted = useMemo(
    () => operational.filter((r) => r.executionState === 'Concluída').length,
    [operational]
  )

  // Relatórios produzidos: contagem real de registos com relatório gerado
  const totalReports = useMemo(
    () => [...strategic, ...criminal, ...operational, ...digital].filter((r) => r.reportGenerated === true).length,
    [strategic, criminal, operational, digital]
  )

  const totalOccurrences = useMemo(() => {
    return criminal.reduce((acc, curr) => acc + (Number(curr.occurrences) || 0), 0)
  }, [criminal])

  // Pessoas monitorizadas: soma de suspeitos + arguidos dos registos criminais
  const pessoasMonitorizadas = useMemo(() => {
    return criminal.reduce((acc, r) => acc + (Number(r.suspects) || 0) + (Number(r.defendants) || 0), 0)
  }, [criminal])

  // Zonas de risco: províncias com pelo menos 1 registo de nível Alto ou Crítico
  const zonasRisco = useMemo(() => {
    const provincesWithRisk = new Set([
      ...strategic.filter((r) => r.impactPotential === 'Alto' || r.priority === 'Urgente').map((r) => r.province),
      ...criminal.filter((r) => Number(r.occurrences) > 0).map((r) => r.province),
      ...operational.filter((r) => r.trend === 'Agravamento').map((r) => r.province),
    ])
    return provincesWithRisk.size
  }, [strategic, criminal, operational])

  // Taxa de execução operacional real
  const taxaExecucao = useMemo(() => {
    const totalPlanned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
    const totalRealized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
    if (totalPlanned === 0) return null
    return Math.round((totalRealized / totalPlanned) * 100)
  }, [operational])

  // ── DADOS DE GRÁFICOS (calculados dos registos reais) ────────────────────
  // Distribuição real de categorias dos registos criminais
  const crimeBreakdown = useMemo(() => {
    const COLORS = ['#3b82f6','#0ea5e9','#ef4444','#f59e0b','#eab308','#6366f1','#94a3b8']
    const counts = {}
    criminal.forEach((r) => {
      const cat = r.category || 'Outros'
      counts[cat] = (counts[cat] || 0) + (Number(r.occurrences) || 1)
    })
    const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1
    return Object.entries(counts).map(([name, val], i) => ({
      name,
      value: Math.round((val / total) * 100),
      color: COLORS[i % COLORS.length],
    }))
  }, [criminal])

  const moduleDistributionData = [
    {
      name: 'Módulo 1',
      short: 'Estratégica',
      validados: strategic.filter((r) => r.status === 'Validado').length,
      pendentes: strategic.filter((r) => r.status !== 'Validado').length,
    },
    {
      name: 'Módulo 2',
      short: 'Criminal',
      validados: criminal.filter((r) => r.status === 'Validado').length,
      pendentes: criminal.filter((r) => r.status !== 'Validado').length,
    },
    {
      name: 'Módulo 3',
      short: 'Operacional',
      validados: operational.filter((r) => r.status === 'Validado').length,
      pendentes: operational.filter((r) => r.status !== 'Validado').length,
    },
    {
      name: 'Módulo 4',
      short: 'Digital/IA',
      validados: digital.filter((r) => r.status === 'Validado').length,
      pendentes: digital.filter((r) => r.status !== 'Validado').length,
    },
  ]

  const provincialStats = useMemo(() => {
    return PROVINCES.map((prov) => {
      const pStrat = strategic.filter((r) => r.province === prov)
      const pCrim  = criminal.filter((r)   => r.province === prov)
      const pOps   = operational.filter((r) => r.province === prov)
      const pDig   = digital.filter((r)    => r.province === prov)

      const total = pStrat.length + pCrim.length + pOps.length + pDig.length
      const valid =
        pStrat.filter((r) => r.status === 'Validado').length +
        pCrim.filter((r)  => r.status === 'Validado').length +
        pOps.filter((r)   => r.status === 'Validado').length +
        pDig.filter((r)   => r.status === 'Validado').length
      const pending = total - valid

      let risk = 'Normal'
      if (['Cabo Delgado', 'Cidade de Maputo'].includes(prov)) risk = 'Crítico'
      else if (['Nampula', 'Sofala', 'Província de Maputo'].includes(prov)) risk = 'Alto'
      else if (['Tete', 'Manica'].includes(prov)) risk = 'Moderado'
      else risk = 'Baixo'

      return { province: prov, total, valid, pending, risk }
    })
  }, [strategic, criminal, operational, digital])

  // Análise Estatística Territorial com Ponderação (Peso %) e Nível de Segurança
  const securityStats = useMemo(() => calculateProvincialSecurityStats(data), [data])

  const recentRecords = useMemo(() => {
    const list = [
      ...strategic.map((r) => ({ ...r, modName: 'Módulo 1 · Estratégica', modColor: '#245B8F', modId: 'strategic', date: r.collectionDate || r.period })),
      ...criminal.map((r)  => ({ ...r, modName: 'Módulo 2 · Criminal',    modColor: '#C94A4A', modId: 'criminal',  date: r.updateDate    || r.period })),
      ...operational.map((r)=>({ ...r, modName: 'Módulo 3 · Operacional', modColor: '#21865B', modId: 'operational',date: r.startDate    || r.period })),
      ...digital.map((r)   => ({ ...r, modName: 'Módulo 4 · Digital e IA',modColor: '#C6A45C', modId: 'digital',   date: r.occurrenceDate|| '2026-10' })),
    ]
    return list.slice(0, 8)
  }, [strategic, criminal, operational, digital])

  // Alertas reais: registos com trend Agravamento ou prioridade Urgente
  const recentAlerts = useMemo(() => {
    const alerts = []
    strategic
      .filter((r) => r.priority === 'Urgente' || r.trend === 'Agravamento')
      .slice(0, 2)
      .forEach((r) => alerts.push({ level: 'Crítico', color: 'bg-red-600 text-white', text: `${r.category || 'Situação crítica'} — ${r.province}`, time: r.collectionDate || r.period || '' }))
    criminal
      .filter((r) => Number(r.variationPct) > 10 || r.trend === 'Agravamento')
      .slice(0, 2)
      .forEach((r) => alerts.push({ level: 'Alto', color: 'bg-orange-500 text-white', text: `${r.category || 'Crime'} em ${r.province}`, time: r.updateDate || r.period || '' }))
    operational
      .filter((r) => r.trend === 'Agravamento')
      .slice(0, 1)
      .forEach((r) => alerts.push({ level: 'Moderado', color: 'bg-amber-400 text-slate-900', text: `${r.category || 'Operação'} — ${r.province}`, time: r.startDate || r.period || '' }))
    return alerts
  }, [strategic, criminal, operational])

  // Relatórios recentes: baseado nos registos mais recentes de cada módulo
  const latestReports = useMemo(() => {
    const recs = [
      ...strategic.map((r) => ({ title: `Inteligência Estratégica — ${r.province}`, date: r.collectionDate || r.period || '' })),
      ...criminal.map((r) => ({ title: `Análise Criminal — ${r.province}`, date: r.updateDate || r.period || '' })),
      ...operational.map((r) => ({ title: `Relatório Operacional — ${r.province}`, date: r.startDate || r.period || '' })),
    ]
    return recs.slice(0, 5)
  }, [strategic, criminal, operational])

  // ── HELPERS ───────────────────────────────────────────────────────────────
  const riskBg = (risk) => {
    if (risk === 'Crítico')  return 'bg-red-100 text-red-800'
    if (risk === 'Alto')     return 'bg-orange-100 text-orange-800'
    if (risk === 'Moderado') return 'bg-amber-100 text-amber-800'
    return 'bg-emerald-100 text-emerald-800'
  }

  return (
    <div className="space-y-6">

      {/* ══ BARRA RESUMO NACIONAL ══════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <Activity size={18} className="text-[#245B8F]" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Total Nacional de Ocorrências</div>
            <div className="text-xl font-black text-slate-800 leading-tight">{securityStats.totalOccurrences.toLocaleString('pt-PT')}</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
            <MapPin size={18} className="text-orange-500" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Província com Maior Pressão</div>
            <div className="text-base font-black text-slate-800 leading-tight">
              {securityStats.stats[0]?.province || '—'}
              <span className="ml-1.5 text-xs font-bold text-orange-500">({securityStats.stats[0]?.occurrences?.toLocaleString('pt-PT') || 0} ocorr.)</span>
            </div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <ShieldAlert size={18} className="text-red-500" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Nível de Risco Nacional</div>
            <div className="text-base font-black text-slate-800 leading-tight">{securityStats.nationalRisk || '—'}</div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          1. PRIMEIRA LINHA — INDICADORES PRINCIPAIS (KPI CARDS)
      ══════════════════════════════════════════════════════════════════════ */}
      <div>
        <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
          Indicadores Nacionais Consolidados
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">

          {/* Ocorrências Registadas */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-blue-50 text-[#245B8F] flex items-center justify-center shrink-0">
              <FileText size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-800 leading-none">{totalOccurrences.toLocaleString('pt-PT')}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Ocorrências registadas</div>
            </div>
          </div>

          {/* Pessoas Monitorizadas */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Users size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-800 leading-none">{pessoasMonitorizadas}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Pessoas monitorizadas</div>
            </div>
          </div>

          {/* Zonas de Risco */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-amber-700 leading-none">{zonasRisco}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Zonas de risco</div>
            </div>
          </div>

          {/* Operações em Curso */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Activity size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-800 leading-none">{activitiesInProgress}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Operações em curso</div>
            </div>
          </div>

          {/* Actividades Concluídas */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <CheckSquare size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-800 leading-none">{activitiesCompleted}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Actividades concluídas</div>
              {taxaExecucao !== null && (
                <div className="text-xs text-teal-700 font-bold mt-1">Taxa de execução {taxaExecucao}%</div>
              )}
            </div>
          </div>

          {/* Relatórios Produzidos */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <FileCheck size={26} />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-800 leading-none">{totalReports}</div>
              <div className="text-sm font-semibold text-slate-600 mt-0.5 leading-tight">Relatórios produzidos</div>
              <div className="text-xs text-purple-700 font-bold mt-1">PDF, XLSX e CSV</div>
            </div>
          </div>

        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          2. SEGUNDA LINHA — OS 4 MÓDULOS (ÁREAS DE INTELIGÊNCIA)
      ══════════════════════════════════════════════════════════════════════ */}
      <div>
        <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
          Visão Operacional dos Quatro Módulos
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* MÓDULO 1 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-[#1d64c2] text-white p-4 flex items-center gap-3">
              <Globe2 size={28} className="shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-widest uppercase opacity-80">MÓDULO 1</div>
                <h3 className="text-sm font-black uppercase leading-snug">INTELIGÊNCIA ESTRATÉGICA</h3>
              </div>
            </div>
            <div className="bg-[#0f3b72] text-xs text-slate-200 font-semibold text-center py-1.5 tracking-wider uppercase">
              ANTECIPAR • ANALISAR • ORIENTAR • PROTEGER
            </div>

            <div className="h-20 bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 flex items-center justify-center">
              <div className="text-center text-white px-3">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">Sala de Cenários</div>
                <div className="text-sm font-black">Moçambique &amp; Região Austral</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border-b border-slate-100 text-center">
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-blue-700 text-base">{strategic.length}</div>
                <div className="text-xs text-slate-500 font-medium">Registos</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-emerald-700 text-base">{strategic.filter((r) => r.status === 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Validados</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-amber-700 text-base">{strategic.filter((r) => r.status !== 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Pendentes</div>
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1">
              {['Tendências de segurança regional', 'Riscos emergentes e ameaças híbridas', 'Cooperação internacional', 'Avaliação de impacto socioeconómico'].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckSquare size={15} className="text-[#1d64c2] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="p-3 pt-0">
              <button
                onClick={() => onNavigate('strategic')}
                className="w-full py-2.5 bg-[#1d64c2] hover:bg-[#15509d] text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <span>Aceder à Área 1</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* MÓDULO 2 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-[#dc2626] text-white p-4 flex items-center gap-3">
              <ShieldAlert size={28} className="shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-widest uppercase opacity-80">MÓDULO 2</div>
                <h3 className="text-sm font-black uppercase leading-snug">INTELIGÊNCIA CRIMINAL</h3>
              </div>
            </div>
            <div className="bg-[#991b1b] text-xs text-slate-200 font-semibold text-center py-1.5 tracking-wider uppercase">
              CONHECER • ANALISAR • DESARTICULAR • PREVENIR
            </div>

            <div className="h-20 bg-gradient-to-r from-red-950 via-slate-900 to-slate-950 flex items-center justify-center">
              <div className="text-center text-white px-3">
                <div className="text-xs font-bold uppercase tracking-wider text-rose-300">Combate ao Crime Organizado</div>
                <div className="text-sm font-black">POLÍCIA DE MOÇAMBIQUE</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border-b border-slate-100 text-center">
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-red-600 text-base">{criminal.length}</div>
                <div className="text-xs text-slate-500 font-medium">Registos</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-emerald-700 text-base">{criminal.filter((r) => r.status === 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Validados</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-amber-700 text-base">{criminal.filter((r) => r.status !== 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Pendentes</div>
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1">
              {['Crime organizado', 'Tráfico de drogas', 'Tráfico de pessoas', 'Crime financeiro', 'Cibercrime e outros'].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <div className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="p-3 pt-0">
              <button
                onClick={() => onNavigate('criminal')}
                className="w-full py-2.5 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <span>Aceder à Área 2</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* MÓDULO 3 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-[#16a34a] text-white p-4 flex items-center gap-3">
              <ShieldCheck size={28} className="shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-widest uppercase opacity-80">MÓDULO 3</div>
                <h3 className="text-sm font-black uppercase leading-snug">INTELIGÊNCIA OPERACIONAL</h3>
              </div>
            </div>
            <div className="bg-[#15803d] text-xs text-slate-200 font-semibold text-center py-1.5 tracking-wider uppercase">
              VIGIAR • ANALISAR • PREVENIR • APOIAR OPERAÇÕES
            </div>

            <div className="h-20 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 flex items-center justify-center">
              <div className="text-center text-white px-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Coordenação e Presença</div>
                <div className="text-sm font-black">OPERAÇÕES NO TERRENO</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border-b border-slate-100 text-center">
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-emerald-700 text-base">{operational.length}</div>
                <div className="text-xs text-slate-500 font-medium">Actividades</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-emerald-700 text-base">{operational.filter((r) => r.status === 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Validados</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-amber-700 text-base">{operational.filter((r) => r.status !== 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Pendentes</div>
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1">
              {['Patrulhamento e vigilância', 'Gestão de eventos e multidões', 'Segurança de infra-estruturas críticas', 'Monitoria territorial (GIS)', 'Apoio às operações no terreno'].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="p-3 pt-0">
              <button
                onClick={() => onNavigate('operational')}
                className="w-full py-2.5 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <span>Aceder à Área 3</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* MÓDULO 4 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-[#d97706] text-white p-4 flex items-center gap-3">
              <BrainCircuit size={28} className="shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-widest uppercase opacity-80">MÓDULO 4 · IA</div>
                <h3 className="text-sm font-black uppercase leading-snug">DIGITAL, DADOS E IA</h3>
              </div>
            </div>
            <div className="bg-[#b45309] text-xs text-slate-200 font-semibold text-center py-1.5 tracking-wider uppercase">
              DADOS • INOVAÇÃO • INTELIGÊNCIA • SEGURANÇA
            </div>

            <div className="h-20 bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 flex items-center justify-center">
              <div className="text-center text-white px-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Auditoria &amp; IA</div>
                <div className="text-sm font-black">QUALIDADE DOS DADOS</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border-b border-slate-100 text-center">
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-amber-700 text-base">{digital.length}</div>
                <div className="text-xs text-slate-500 font-medium">Incidentes</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-emerald-700 text-base">{digital.filter((r) => r.status === 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Validados</div>
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <div className="font-black text-amber-700 text-base">{digital.filter((r) => r.status !== 'Validado').length}</div>
                <div className="text-xs text-slate-500 font-medium">Pendentes</div>
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1">
              {['Big Data e análise de dados', 'Inteligência artificial', 'Cibersegurança', 'Fontes abertas (OSINT)', 'Sistemas integrados'].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="p-3 pt-0">
              <button
                onClick={() => onNavigate('digital')}
                className="w-full py-2.5 bg-[#d97706] hover:bg-[#b45309] text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <span>Aceder à Área 4</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          3. TERCEIRA LINHA — GRÁFICOS ANALÍTICOS
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Ocorrências por Província (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                Ocorrências por Província
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Distribuição real de ocorrências criminais registadas</p>
            </div>
          </div>
          {criminal.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Sem registos criminais disponíveis
            </div>
          ) : (
            <div className="h-52 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={securityStats.stats.filter((p) => p.occurrences > 0)}
                  margin={{ top: 5, right: 10, left: -20, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="province" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="occurrences" fill="#3b82f6" name="Ocorrências" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="text-xs text-slate-400 pt-3 border-t border-slate-100 flex items-center justify-between mt-2">
            <span>Fonte: registos do Módulo 2 — Inteligência Criminal</span>
            <span className="text-emerald-600 font-bold">{totalOccurrences.toLocaleString('pt-PT')} registadas</span>
          </div>
        </div>

        {/* Tipo de Ocorrências — Donut (3 cols) */}
        <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Tipo de Ocorrências</h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribuição por categoria criminal</p>
          </div>
          {crimeBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Sem dados disponíveis
            </div>
          ) : (
            <>
              <div className="h-44 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={crimeBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={2} dataKey="value">
                      {crimeBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-black text-slate-800">{totalOccurrences.toLocaleString('pt-PT')}</span>
                  <span className="text-xs text-slate-400 uppercase font-bold">Total</span>
                </div>
              </div>
              <div className="space-y-2 mt-3 pt-3 border-t border-slate-100">
                {crimeBreakdown.slice(0, 5).map((c) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }}></span>
                      <span className="text-xs text-slate-600 truncate">{c.name}</span>
                    </div>
                    <span className="font-bold text-slate-800 text-xs ml-2">{c.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Registos por Módulo — Barras (4 cols) */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Registos por Módulo &amp; Estado</h3>
            <p className="text-xs text-slate-500 mt-0.5">Validação por área de inteligência</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 mb-3">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#10b981]"></span> Validados</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#f59e0b]"></span> Pendentes</span>
          </div>
          <div className="h-52 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleDistributionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="short" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="validados" fill="#10b981" name="Validados" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pendentes" fill="#f59e0b" name="Pendentes" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-slate-400 pt-3 border-t border-slate-100 mt-2">
            {validatedRecords} de {totalRecords} registos validados no sistema
          </div>
        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          4. QUARTA LINHA — MAPA + PROVÍNCIAS + ALERTAS & RELATÓRIOS
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Mapa de Situação (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                Mapa de Situação — Moçambique
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Clique numa província para filtrar</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setSelectedProvince(null)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs cursor-pointer" title="Limpar selecção">
                <RotateCcw size={14} />
              </button>
              <button onClick={() => onNavigate('maps')} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs cursor-pointer" title="Expandir Mapa">
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          {/* Legenda */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mb-3">
            {[['bg-red-600','Crítico'],['bg-orange-500','Alto'],['bg-amber-400','Moderado'],['bg-emerald-500','Baixo'],['bg-blue-200','Normal']].map(([c,l]) => (
              <span key={l} className="flex items-center gap-1.5"><span className={`w-2.5 h-2.5 rounded-full ${c}`}></span>{l}</span>
            ))}
          </div>

          <MozambiqueMap selectedProvince={selectedProvince} onSelectProvince={(p) => setSelectedProvince(p)} theme={isDark ? 'dark' : 'light'} height={300} />

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Nível de risco por área territorial</span>
            <button onClick={() => onNavigate('maps')} className="text-xs text-[#1d64c2] font-bold hover:underline cursor-pointer">
              Ver mapa completo →
            </button>
          </div>
        </div>

        {/* Distribuição Provincial com Peso (%) e Nível de Segurança (4 cols) */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="pb-3 border-b border-slate-100 mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">Distribuição & Nível de Segurança</h3>
              <p className="text-xs text-slate-500 mt-0.5">11 Províncias — Ponderação Relativa e Risco</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#163A5F] bg-slate-100 px-2 py-0.5 rounded">
              Total: {securityStats.totalOccurrences.toLocaleString('pt-PT')}
            </span>
          </div>
          <div className="overflow-y-auto max-h-80 pr-1 space-y-2">
            {securityStats.stats.map((p) => {
              const isSelected = selectedProvince === p.province
              return (
                <div
                  key={p.province}
                  onClick={() => setSelectedProvince(isSelected ? null : p.province)}
                  className={`p-2.5 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 border-[#245B8F] text-blue-900 font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 truncate">{p.province}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span>{p.occurrences.toLocaleString('pt-PT')} crimes</span>
                      <span>·</span>
                      <span className="font-mono font-bold text-[#b45309]">Peso: {p.peso}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${p.levelBadgeColor}`}>
                      {p.securityLevel}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2 flex items-center justify-between">
            <span>Fórmula: Peso = (Ocorrências / Total) × 100</span>
            <span className="font-bold text-[#163A5F]">Padrão SIIP-UTIP</span>
          </div>
        </div>

        {/* Alertas & Relatórios Rápidos (3 cols) */}
        <div className="lg:col-span-3 space-y-4">

          {/* Alertas Recentes */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-red-500" />
                <h3 className="text-sm font-black text-slate-800 uppercase">Alertas Recentes</h3>
              </div>
              <button onClick={() => onNavigate('records')} className="text-xs text-[#1d64c2] font-bold hover:underline cursor-pointer">
                Ver todos →
              </button>
            </div>
            <div className="space-y-3">
              {recentAlerts.slice(0, 4).map((a, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold shrink-0 ${a.color}`}>{a.level}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-800 leading-snug">{a.text}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Últimos Relatórios */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-[#245B8F]" />
                <h3 className="text-sm font-black text-slate-800 uppercase">Últimos Relatórios</h3>
              </div>
              <button onClick={() => onNavigate('reports')} className="text-xs text-[#1d64c2] font-bold hover:underline cursor-pointer">
                Ver todos →
              </button>
            </div>
            <div className="space-y-2">
              {latestReports.map((r, i) => (
                <div key={i} onClick={() => onNavigate('reports')} className="p-2 rounded-lg hover:bg-slate-50 transition cursor-pointer flex items-center justify-between">
                  <div className="flex items-center gap-2 truncate pr-1">
                    <FileText size={14} className="text-[#1d64c2] shrink-0" />
                    <span className="text-xs font-medium text-slate-700 truncate">{r.title}</span>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 ml-2">{r.date}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          5. QUINTA LINHA — ACTIVIDADE RECENTE (TABELA INTEGRADA)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              Actividade Recente dos Registos Integrados
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">Últimas entradas agregadas guardadas na base de dados (MongoDB Atlas)</p>
          </div>
          <button onClick={() => onNavigate('records')} className="text-sm text-[#1d64c2] font-bold hover:underline cursor-pointer">
            Ver todos os registos ({totalRecords}) →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#163A5F] text-white uppercase text-xs tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3">Código</th>
                <th className="px-5 py-3">Módulo</th>
                <th className="px-5 py-3">Província</th>
                <th className="px-5 py-3">Data / Período</th>
                <th className="px-5 py-3">Estado Validação</th>
                <th className="px-5 py-3 text-right">Acção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentRecords.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-3 font-mono font-bold text-slate-800 text-sm">{item.code}</td>
                  <td className="px-5 py-3">
                    <span
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: item.modColor }}
                    >
                      {item.modName}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-800 text-sm">{item.province}</td>
                  <td className="px-5 py-3 text-slate-600 text-sm">{item.date}</td>
                  <td className="px-5 py-3">
                    <ValidationBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setSelectedRecordDetail(item)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 ml-auto cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Detalhes</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes */}
      {selectedRecordDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div
              className="p-5 text-white flex items-center justify-between"
              style={{ backgroundColor: selectedRecordDetail.modColor || '#163A5F' }}
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider opacity-80">{selectedRecordDetail.modName}</div>
                <h3 className="text-lg font-bold mt-0.5">{selectedRecordDetail.code}</h3>
              </div>
              <button onClick={() => setSelectedRecordDetail(null)} className="p-1.5 rounded-full hover:bg-white/20 text-white cursor-pointer text-lg leading-none">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Província</span>
                  <div className="font-bold text-slate-800 text-base mt-0.5">{selectedRecordDetail.province}</div>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Data / Período</span>
                  <div className="font-bold text-slate-800 text-base mt-0.5">{selectedRecordDetail.date}</div>
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Estado de Validação</span>
                <div className="mt-1"><ValidationBadge status={selectedRecordDetail.status} /></div>
              </div>
              {selectedRecordDetail.description && (
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Descrição</span>
                  <p className="mt-1 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">{selectedRecordDetail.description}</p>
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button onClick={() => setSelectedRecordDetail(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold cursor-pointer">Fechar</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
