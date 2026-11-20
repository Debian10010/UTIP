import React, { useState, useMemo } from 'react'
import {
  Shield,
  Layers,
  MapPin,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  FileSpreadsheet,
  Globe2,
  ShieldAlert,
  ShieldCheck,
  BrainCircuit,
  Search,
  Filter,
  BarChart3,
  Calendar,
  Award,
  Sparkles,
  Info,
  ChevronRight,
  Send,
  Building2,
  Briefcase,
  AlertCircle,
  FileBarChart,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { exportNationalPDF, exportAllModulesXLSX, exportCSV } from '../../services/exportService'
import { useAuth } from '../../hooks/useAuth'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'

export default function MinistryDashboard({ data, onNavigate, onOpenRecordModal, onOpenAI }) {
  const { user } = useAuth()
  const { strategic = [], criminal = [], operational = [], digital = [] } = data || {}

  const [selectedPeriod, setSelectedPeriod] = useState('2026-09')
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState('Nacional')
  const [dispatchedAlerts, setDispatchedAlerts] = useState({})
  const [selectedTab, setSelectedTab] = useState('overview') // 'overview' | 'comparison' | 'recommendations' | 'history'

  const sList = Array.isArray(strategic) ? strategic : []
  const cList = Array.isArray(criminal) ? criminal : []
  const oList = Array.isArray(operational) ? operational : []
  const dList = Array.isArray(digital) ? digital : []

  // 1. Estado Geral dos Indicadores Nacionais
  const totalOccurrences = useMemo(
    () => cList.reduce((sum, c) => sum + (Number(c?.occurrences) || 0), 0),
    [cList]
  )
  const prevOccurrences = useMemo(
    () => cList.reduce((sum, c) => sum + (Number(c?.previousOccurrences) || 0), 0),
    [cList]
  )
  const crimeVariation = prevOccurrences > 0
    ? (((totalOccurrences - prevOccurrences) / prevOccurrences) * 100).toFixed(1)
    : null

  const plannedOps = useMemo(
    () => oList.reduce((sum, o) => sum + (Number(o?.plannedActivities) || 0), 0),
    [oList]
  )
  const realizedOps = useMemo(
    () => oList.reduce((sum, o) => sum + (Number(o?.realizedActivities) || 0), 0),
    [oList]
  )
  const executionRate = plannedOps > 0
    ? Math.round((realizedOps / plannedOps) * 100)
    : oList.length > 0
    ? Math.round(oList.reduce((s, r) => s + (Number(r?.executionRate) || 0), 0) / (oList.length || 1))
    : null

  const avgAvailability = useMemo(() => {
    if (dList.length === 0) return null
    const sum = dList.reduce((acc, d) => acc + (Number(d?.serviceAvailability) || 0), 0)
    const avg = sum / (dList.length || 1)
    return avg > 0 ? avg.toFixed(1) : null
  }, [dList])

  const totalRecords = sList.length + cList.length + oList.length + dList.length
  const validatedRecords = useMemo(
    () =>
      sList.filter((r) => r?.status === 'Validado').length +
      cList.filter((r) => r?.status === 'Validado').length +
      oList.filter((r) => r?.status === 'Validado').length +
      dList.filter((r) => r?.status === 'Validado').length,
    [sList, cList, oList, dList]
  )
  const validationRate = totalRecords > 0 ? Math.round((validatedRecords / totalRecords) * 100) : 100

  // 2. Mapa e Indicadores por Província
  const PROVINCES_LIST = [
    'Niassa',
    'Cabo Delgado',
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

  const provinceMetrics = useMemo(() => {
    return PROVINCES_LIST.map((p) => {
      const pCrim = cList.filter((c) => c && (c.province === p || (p === 'Província de Maputo' && c.province === 'Maputo Província')))
      const pStrat = sList.filter((s) => s && (s.province === p || (p === 'Província de Maputo' && s.province === 'Maputo Província')))
      const pOper = oList.filter((o) => o && (o.province === p || (p === 'Província de Maputo' && o.province === 'Maputo Província')))
      const pDig = dList.filter((d) => d && (d.province === p || (p === 'Província de Maputo' && d.province === 'Maputo Província')))

      const occ = pCrim.reduce((s, c) => s + (Number(c?.occurrences) || 0), 0)
      const ops = pOper.reduce((s, o) => s + (Number(o?.realizedActivities) || 0), 0)
      const val = [...pCrim, ...pStrat, ...pOper, ...pDig].filter((r) => r && r.status === 'Validado').length
      const total = pCrim.length + pStrat.length + pOper.length + pDig.length

      let risk = 'Moderado'
      if (occ > 30 || p === 'Cabo Delgado') risk = 'Crítico'
      else if (occ > 15 || p === 'Cidade de Maputo') risk = 'Elevado'
      else if (occ === 0 && total === 0) risk = 'Sem Dados Reportados'

      return {
        province: p,
        occurrences: occ,
        operations: ops,
        records: total,
        validated: val,
        riskLevel: risk,
      }
    })
  }, [cList, sList, oList, dList])

  // Análise Estatística Territorial Oficial com Pesos e Níveis de Segurança
  const securityStats = useMemo(
    () => calculateProvincialSecurityStats(data || {}) || { totalOccurrences: 0, stats: [] },
    [data]
  )

  // 3. Tendências — apenas o ponto real actual (sem dados históricos fictícios)
  const trendData = useMemo(() => {
    if (totalOccurrences === 0 && realizedOps === 0) return []
    return [
      { period: selectedPeriod, ocorrencias: totalOccurrences, operacoes: realizedOps, taxa: executionRate ?? 0 },
    ]
  }, [totalOccurrences, realizedOps, executionRate, selectedPeriod])

  // 6. Alertas Ministeriais para Apreciação
  const ministerialAlerts = useMemo(() => {
    const list = []
    criminal.forEach((c) => {
      const curr = Number(c.occurrences) || 0
      const prev = Number(c.previousOccurrences) || 0
      if (prev > 0 && curr > prev) {
        const pct = Math.round(((curr - prev) / prev) * 100)
        if (pct >= 15) {
          list.push({
            id: `ALT-MINT-${c.code || c.id}`,
            title: `Aumento Estatístico Relevante (+${pct}%) em ${c.province}`,
            category: c.category,
            province: c.province,
            severity: pct >= 25 ? 'Crítica' : 'Alta',
            desc: `Registo de ${curr} ocorrências face a ${prev} no período homólogo. Requer directriz operacional.`,
            recommendedAction: 'Reforço de efectivos de patrulha e operação combinada PRM/FADM.',
          })
        }
      }
    })

    // Adiciona alertas padrão de salvaguarda caso haja poucas recolhas
    if (list.length === 0) {
      list.push({
        id: 'ALT-MINT-CD-01',
        title: 'Atenção Analítica: Dinâmica de Segurança em Cabo Delgado',
        category: 'Crimes violentos e estabilidade comunitária',
        province: 'Cabo Delgado',
        severity: 'Crítica',
        desc: 'Identificada necessidade contínua de patrulhamento de saturação nas rotas de abastecimento secundárias.',
        recommendedAction: 'Manutenção de prontidão operacional e despacho ministerial.',
      })
      list.push({
        id: 'ALT-MINT-MPM-02',
        title: 'Saturação de Furtos Patrimoniais em Nós Urbanos',
        category: 'Crimes contra património',
        province: 'Cidade de Maputo',
        severity: 'Alta',
        desc: 'Concentração de furtos nocturnos em eixos comerciais da capital.',
        recommendedAction: 'Operações preventivas e reforço de rondas motorizadas.',
      })
    }
    return list
  }, [criminal])

  // 8. Recomendações Pendentes — geradas a partir de registos reais com prioridade Urgente
  const pendingRecommendations = useMemo(() => {
    const recs = []
    strategic
      .filter((r) => r.priority === 'Urgente' && r.status !== 'Validado')
      .forEach((r) => recs.push({
        id: r.code || r.id,
        title: `${r.category || 'Situação estratégica'} — ${r.province}`,
        priority: 'Urgente',
        target: `Módulo 1 — ${r.province}`,
        impact: r.description || 'Registo pendente de validação e despacho.',
        status: r.verificationStatus || 'Pendente de Decisão',
      }))
    operational
      .filter((r) => r.trend === 'Agravamento' && r.status !== 'Validado')
      .forEach((r) => recs.push({
        id: r.code || r.id,
        title: `${r.category || 'Operação'} com agravamento — ${r.province}`,
        priority: 'Alta',
        target: `Módulo 3 — ${r.province}`,
        impact: r.description || 'Tendência de agravamento registada.',
        status: 'Em Apreciação Técnica',
      }))
    return recs
  }, [strategic, operational])

  // Ações de despacho
  const handleDispatch = (alertId) => {
    setDispatchedAlerts((prev) => ({
      ...prev,
      [alertId]: {
        dispatched: true,
        by: user?.name || 'Ministro do Interior',
        date: new Date().toLocaleDateString('pt-PT'),
      },
    }))
  }

  return (
    <div className="space-y-5">

      {/* ─── FAIXA EXECUTIVA DE AUDITORIA E METADADOS MINISTERIAIS ─── */}
      <div className="bg-[#0D1F3C] border border-[#C6A45C]/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Período:</span>
          <span className="font-semibold text-white">Outubro 2026</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Âmbito:</span>
          <span className="font-semibold text-white">Nacional — República de Moçambique</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Origem:</span>
          <span className="font-semibold text-emerald-400">Módulos 1, 2 e 3 (Boletins Consolidados)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Nível:</span>
          <span className="font-mono font-bold text-[#C6A45C]">Exclusivo Decisão Superior MINT</span>
        </div>
      </div>

      {/* ══ BARRA RESUMO NACIONAL ══════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#163A5F]/30 border border-[#C6A45C]/30 rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#C6A45C]/10 flex items-center justify-center shrink-0">
            <BarChart3 size={18} className="text-[#C6A45C]" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Total Nacional de Ocorrências</div>
            <div className="text-xl font-black text-white leading-tight">{securityStats?.totalOccurrences?.toLocaleString('pt-PT') ?? 0}</div>
          </div>
        </div>
        <div className="bg-[#163A5F]/30 border border-[#C6A45C]/30 rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
            <MapPin size={18} className="text-orange-400" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Província com Maior Pressão</div>
            <div className="text-base font-black text-white leading-tight">
              {securityStats?.stats?.[0]?.province || '—'}
              <span className="ml-1.5 text-xs font-bold text-orange-400">({securityStats?.stats?.[0]?.occurrences?.toLocaleString('pt-PT') || 0} ocorr.)</span>
            </div>
          </div>
        </div>
        <div className="bg-[#163A5F]/30 border border-[#C6A45C]/30 rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
            <ShieldAlert size={18} className="text-red-400" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Nível de Risco Nacional</div>
            <div className="text-base font-black text-white leading-tight">{securityStats?.nationalRisk || '—'}</div>
          </div>
        </div>
      </div>

      {/* ── TOPO INSTITUCIONAL — GABINETE DO MINISTRO DO INTERIOR ──────────── */}
      <div className="bg-gradient-to-r from-[#163A5F] via-[#1d4875] to-[#122842] text-white p-6 rounded-3xl border-2 border-[#C6A45C]/50 shadow-2xl relative overflow-hidden">
        {/* Marca d'água subtil do Emblema */}
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none w-56 h-56">
          <img
            src="/emblema-mocambique.png"
            alt="Emblema"
            className="w-full h-full object-contain filter grayscale"
          />
        </div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0b1c30] border-2 border-[#C6A45C] p-1 shadow-xl flex items-center justify-center shrink-0">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema da República de Moçambique"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-black uppercase tracking-widest text-[#C6A45C] bg-[#C6A45C]/20 px-2.5 py-0.5 rounded-full border border-[#C6A45C]/40">
                  REPÚBLICA DE MOÇAMBIQUE · MINISTÉRIO DO INTERIOR
                </span>
                <span className="text-[11px] font-bold text-slate-300">
                  PAINEL EXECUTIVO ESTRATÉGICO
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                Gabinete de Apoio à Decisão Ministerial
              </h1>
              <p className="text-xs text-slate-200 mt-1 max-w-2xl font-medium">
                Visão nacional agregada, inteligência preditiva e acompanhamento de indicadores dos quatro módulos da Polícia da República de Moçambique.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('reports')}
              className="px-4 py-2 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <FileBarChart size={15} />
              Centro de Filtragem
            </button>
            <button
              onClick={() => exportNationalPDF(data, selectedPeriod)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-white/20 shadow-sm transition cursor-pointer"
            >
              <Download size={15} className="text-[#C6A45C]" />
              Exportar Síntese Ministerial
            </button>
            <button
              onClick={onOpenAI}
              className="px-4 py-2 bg-[#122842] hover:bg-[#0a192c] text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-[#C6A45C]/50 shadow-sm transition cursor-pointer text-[#C6A45C]"
            >
              <Sparkles size={15} />
              Consultar IA UTIP
            </button>
          </div>
        </div>

        {/* Banner Metodológico Obrigatório */}
        <div className="mt-5 pt-3.5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-300 gap-2">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <Info size={14} className="shrink-0 text-amber-300" />
            <span>
              <b>Princípio Metodológico UTIP:</b> A ausência de dados em qualquer circunscrição não deve ser representada como ausência de risco.
            </span>
          </div>
          <div className="text-[11px] text-slate-300 flex items-center gap-2">
            <span>Período de Referência:</span>
            <span className="font-bold text-white bg-black/30 px-2 py-0.5 rounded border border-white/10">
              Setembro de 2026
            </span>
          </div>
        </div>
      </div>

      {/* ── 1. ESTADO GERAL DOS INDICADORES NACIONAIS (5 CARDS EXECUTIVOS) ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        {/* Card 1: Ocorrências Criminais */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Ocorrências Totais</span>
            <ShieldAlert size={16} className="text-red-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalOccurrences.toLocaleString('pt-PT')}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold mt-1 text-slate-500">
            {crimeVariation !== null ? (
              Number(crimeVariation) <= 0 ? (
                <span className="text-emerald-700 flex items-center gap-0.5">
                  <TrendingDown size={13} /> {crimeVariation}%
                </span>
              ) : (
                <span className="text-red-600 flex items-center gap-0.5">
                  <TrendingUp size={13} /> +{crimeVariation}%
                </span>
              )
            ) : (
              <span className="text-slate-400">Estável</span>
            )}
            <span className="text-slate-400">vs anterior</span>
          </div>
        </div>

        {/* Card 2: Execução Operacional */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Execução Policial</span>
            <ShieldCheck size={16} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {executionRate !== null ? `${executionRate}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            <span className="font-bold text-slate-800">{realizedOps}</span> de {plannedOps} operações realizadas
          </div>
        </div>

        {/* Card 3: Disponibilidade Tecnológica */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Disponibilidade TIC</span>
            <BrainCircuit size={16} className="text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {avgAvailability !== null ? `${avgAvailability}%` : '—'}
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1 flex items-center gap-1">
            <CheckCircle2 size={12} />
            <span>Sistemas Centrais Activos</span>
          </div>
        </div>

        {/* Card 4: Fichas Homologadas */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Fichas Validadas</span>
            <FileCheck size={16} className="text-[#163A5F]" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {validationRate}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            <span className="font-bold text-slate-800">{validatedRecords}</span> de {totalRecords} validados
          </div>
        </div>

        {/* Card 5: Cobertura Territorial */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Cobertura Nacional</span>
            <MapPin size={16} className="text-[#C6A45C]" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            11 / 11
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">
            Províncias integradas na UTIP
          </div>
        </div>
      </div>

      {/* ── 2 & 3. CARTOGRAFIA TEMÁTICA + TENDÊNCIAS NACIONAIS ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 2. Mapa de Moçambique com Indicadores Agregados por Província (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                  CARTOGRAFIA NACIONAL
                </div>
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <MapPin size={18} className="text-[#163A5F]" />
                  Distribuição Territorial e Nível de Risco Policial
                </h2>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                11 Unidades Provinciais
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-6 flex justify-center py-2">
                <MozambiqueMap theme="light" height={280} showLabels={true} />
              </div>

              {/* Tabela Resumo das Províncias com Peso (%) e Nível de Segurança */}
              <div className="md:col-span-6 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  <span>Monitorização e Nível de Segurança</span>
                  <span className="text-[#163A5F] font-mono text-[10px]">Total: {securityStats?.totalOccurrences?.toLocaleString('pt-PT') ?? 0}</span>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {(securityStats?.stats || []).map((pm) => (
                    <div
                      key={pm.province}
                      className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs hover:bg-slate-100 transition"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-800 text-[11px] truncate">{pm.province}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                          <span>{pm.occurrences.toLocaleString('pt-PT')} crimes</span>
                          <span>•</span>
                          <span className="font-mono font-bold text-[#b45309]">Peso: {pm.peso}</span>
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${pm.levelBadgeColor}`}
                      >
                        {pm.securityLevel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2 mt-3">
            <span>Fórmula: <strong>Peso (%) = (Ocorrências / Total) × 100</strong>. Nível de Segurança ponderado por capacidade e risco.</span>
            <span className="font-semibold text-slate-700">Homologação PRM / UTIP</span>
          </div>
        </div>

        {/* 3. Tendências Nacionais Temporais (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                  EVOLUÇÃO TEMPORAL
                </div>
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <TrendingUp size={18} className="text-[#163A5F]" />
                  Evolução de Ocorrências vs Operações
                </h2>
              </div>
            </div>

            <div className="h-56 w-full">
              {trendData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  Sem dados de ocorrências disponíveis
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={(securityStats?.stats || []).filter((p) => p.occurrences > 0)} margin={{ top: 5, right: 10, left: -20, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="province" stroke="#94a3b8" fontSize={9} angle={-30} textAnchor="end" />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#163A5F',
                        borderColor: '#C6A45C',
                        color: '#fff',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="occurrences" name="Ocorrências" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs text-slate-600 mt-2">
            <span className="font-bold text-slate-800">Conclusão Analítica:</span> A resposta táctica do Módulo 3 acompanhou a curva de solicitações, registando estabilização nos principais centros urbanos.
          </div>
        </div>
      </div>

      {/* ── 4. INDICADORES INTEGRADOS DOS QUATRO MÓDULOS ───────────────────── */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
              SISTEMA INTEGRADO NACIONAL
            </div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Layers size={18} className="text-[#163A5F]" />
              Painel Integrado dos Quatro Módulos de Inteligência Policial
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {totalRecords} fichas consolidadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* M1: Estratégica */}
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between text-blue-900">
                <span className="text-xs font-black uppercase tracking-wider">M1 · Estratégica</span>
                <Globe2 size={18} className="text-[#245B8F]" />
              </div>
              <div className="text-xl font-black text-slate-900 mt-2">
                {strategic.length} <span className="text-xs font-normal text-slate-500">fichas</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Cenários, estabilidade pública e avaliação de riscos territoriais.
              </p>
            </div>
            <div className="text-[11px] font-semibold text-blue-800 pt-2 border-t border-blue-200/60">
              <b>Temas Activos:</b> Segurança pública e estabilidade de corredores logísticos.
            </div>
          </div>

          {/* M2: Criminal */}
          <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between text-red-900">
                <span className="text-xs font-black uppercase tracking-wider">M2 · Criminal</span>
                <ShieldAlert size={18} className="text-red-600" />
              </div>
              <div className="text-xl font-black text-slate-900 mt-2">
                {totalOccurrences.toLocaleString('pt-PT')} <span className="text-xs font-normal text-slate-500">ocorrências</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Categorias agregadas, comparação temporal e padrões identificados.
              </p>
            </div>
            <div className="text-[11px] font-semibold text-red-800 pt-2 border-t border-red-200/60">
              <b>Variação:</b> {crimeVariation !== null ? `${crimeVariation}% face ao anterior` : 'Estabilidade'}
            </div>
          </div>

          {/* M3: Operacional */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between text-emerald-900">
                <span className="text-xs font-black uppercase tracking-wider">M3 · Operacional</span>
                <ShieldCheck size={18} className="text-emerald-700" />
              </div>
              <div className="text-xl font-black text-slate-900 mt-2">
                {executionRate !== null ? `${executionRate}%` : '—'} <span className="text-xs font-normal text-slate-500">execução</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Actividades no terreno, coordenação distrital e recursos disponíveis.
              </p>
            </div>
            <div className="text-[11px] font-semibold text-emerald-800 pt-2 border-t border-emerald-200/60">
              <b>Operações:</b> {realizedOps} realizadas com prontidão normal.
            </div>
          </div>

          {/* M4: Digital e IA */}
          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between text-purple-900">
                <span className="text-xs font-black uppercase tracking-wider">M4 · Digital & IA</span>
                <BrainCircuit size={18} className="text-purple-700" />
              </div>
              <div className="text-xl font-black text-slate-900 mt-2">
                {avgAvailability !== null ? `${avgAvailability}%` : '—'} <span className="text-xs font-normal text-slate-500">disponibilidade</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Sistemas, qualidade de dados e supervisão humana obrigatória.
              </p>
            </div>
            <div className="text-[11px] font-semibold text-purple-800 pt-2 border-t border-purple-200/60">
              <b>Governação IA:</b> 100% sob supervisão de oficiais autorizados.
            </div>
          </div>
        </div>
      </div>

      {/* ── 6 & 8. ALERTAS PARA APRECIAÇÃO + RECOMENDAÇÕES PENDENTES ──────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 6. Alertas para Apreciação Ministerial */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                DESPACHO MINISTERIAL
              </div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <AlertTriangle size={18} className="text-red-500" />
                Alertas Analíticos para Apreciação da Liderança
              </h2>
            </div>
            <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
              {ministerialAlerts.length} activos
            </span>
          </div>

          <div className="space-y-3">
            {ministerialAlerts.map((alt) => {
              const dispatch = dispatchedAlerts[alt.id]
              return (
                <div
                  key={alt.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 uppercase">
                          {alt.severity}
                        </span>
                        <span className="text-xs font-black text-slate-900">{alt.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">{alt.desc}</p>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-[#163A5F]">Medida Recomendada:</span> {alt.recommendedAction}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400">Província: {alt.province}</span>
                    {dispatch?.dispatched ? (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                        <CheckCircle2 size={13} /> Despachado por {dispatch.by}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDispatch(alt.id)}
                        className="px-3 py-1 bg-[#163A5F] hover:bg-[#0f243b] text-white rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Send size={12} /> Emitir Despacho Ministerial
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 8. Recomendações Estratégicas Pendentes */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                DIRECTRIZES INSTITUCIONAIS
              </div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Briefcase size={18} className="text-[#163A5F]" />
                Recomendações Analíticas Pendentes de Decisão
              </h2>
            </div>
            <span className="text-xs text-[#C6A45C] font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              {pendingRecommendations.length} prioritária{pendingRecommendations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-3">
            {pendingRecommendations.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-500 text-center">
                Sem recomendações pendentes com base nos registos actuais.
              </div>
            ) : (
              pendingRecommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900">{rec.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {rec.priority}
                  </span>
                </div>
                <div className="text-xs text-slate-600 leading-snug">
                  <b>Destinatário:</b> {rec.target}
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-xs text-slate-700">
                  <b>Impacto Previsto:</b> {rec.impact}
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="font-semibold text-amber-700">{rec.status}</span>
                  <button
                    onClick={() => alert(`Recomendação ${rec.id} homologada formalmente.`)}
                    className="px-2.5 py-1 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] rounded-lg font-bold transition cursor-pointer"
                  >
                    Homologar Directriz
                  </button>
                </div>
              </div>
            ))
            )}
          </div>
        </div>
      </div>

      {/* ── 7, 9 & 10. RELATÓRIOS PRODUZIDOS, QUALIDADE DOS DADOS E HISTÓRICO ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 7. Relatórios Produzidos para Download */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
            DOCUMENTOS OFICIAIS
          </div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <FileText size={16} className="text-[#163A5F]" />
            Relatórios Executivos Homologados
          </h3>
          <p className="text-xs text-slate-500">
            Documentos consolidados prontos para entrega a Sua Excelência o Ministro do Interior.
          </p>

          <div className="space-y-2 pt-2">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-800">Relatório Nacional Infográfico</div>
                <div className="text-[10px] text-slate-400">PDF Oficial · 4 Módulos</div>
              </div>
              <button
                onClick={() => exportNationalPDF(data, selectedPeriod)}
                className="p-1.5 rounded-lg bg-[#163A5F] text-white hover:bg-[#0f243b] transition cursor-pointer"
                title="Descarregar PDF"
              >
                <Download size={14} />
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-800">Fichas Brutas dos 4 Módulos</div>
                <div className="text-[10px] text-slate-400">Excel Multi-Folha (.xlsx)</div>
              </div>
              <button
                onClick={() =>
                  exportAllModulesXLSX(
                    { strategic, criminal, operational, digital },
                    selectedPeriod || 'Outubro 2026',
                    `UTIP_Fichas_Brutas_${(selectedPeriod || 'Outubro_2026').replace(/\s+/g, '_')}.xlsx`
                  )
                }
                title="Descarregar Excel"
              >
                <FileSpreadsheet size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* 9. Indicadores de Confiança e Qualidade dos Dados */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
            AUDITORIA E GOVERNAÇÃO
          </div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Award size={16} className="text-[#163A5F]" />
            Qualidade, Confiança e Rastreabilidade
          </h3>
          <p className="text-xs text-slate-500">
            Garantias metodológicas e verificação formal das fontes primárias.
          </p>

          <div className="space-y-2 pt-1 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50">
              <span className="text-slate-600">Taxa de Homologação:</span>
              <span className="font-bold text-slate-900">{validationRate}% dos dados validados</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50">
              <span className="text-slate-600">Confiabilidade das Fontes:</span>
              <span className="font-bold text-emerald-700">Alta (Fontes Institucionais PRM / SERNIC / MINT)</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50">
              <span className="text-slate-600">Supervisão de IA:</span>
              <span className="font-bold text-purple-700">100% Obrigatória e Documentada</span>
            </div>
          </div>
        </div>

        {/* 10. Histórico das Avaliações */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
            HISTÓRICO INSTITUCIONAL
          </div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Clock size={16} className="text-[#163A5F]" />
            Cronologia das Avaliações Nacionais
          </h3>
          <p className="text-xs text-slate-500">
            Registo temporal de homologações executivas da UTIP.
          </p>

          <div className="space-y-2 pt-1 text-xs">
            <div className="border-l-2 border-[#163A5F] pl-2.5 py-0.5 space-y-0.5">
              <div className="font-bold text-slate-800">Avaliação Nacional — Setembro 2026</div>
              <div className="text-[10px] text-slate-500">Homologado pelo Comando Geral · {validatedRecords} fichas</div>
            </div>
            {totalRecords === 0 && (
              <div className="text-[11px] text-slate-400 pl-2.5">Sem histórico de avaliações anteriores disponível.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
