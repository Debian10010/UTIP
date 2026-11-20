import React, { useState, useMemo } from 'react'
import {
  LayoutDashboard,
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
  CheckCircle2,
  Clock,
  RotateCcw,
  Eye,
  Filter,
  MapPin,
  Bell,
  BarChart3,
  Building2,
  Database,
  Layers,
  Sparkles,
  Download,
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
import { ValidationBadge } from '../common/Badges'
import { PROVINCES } from '../../constants'
import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../../hooks/useAuth'

export default function NationalDashboard({
  data,
  onNavigate,
  onOpenRecordModal,
  onExportReport,
}) {
  const { isDark } = useTheme()
  const { user } = useAuth()
  const { strategic = [], criminal = [], operational = [], digital = [] } = data || {}

  const [selectedProvince, setSelectedProvince] = useState(null)
  const [selectedInstitutionFilter, setSelectedInstitutionFilter] = useState('Todas')
  const [selectedRecordDetail, setSelectedRecordDetail] = useState(null)

  // ─── 1. MÉTRICAS GLOBAIS DE FLUXO E WORKFLOW DA UTIP ─────────────────────────
  const sList = Array.isArray(strategic) ? strategic : []
  const cList = Array.isArray(criminal) ? criminal : []
  const oList = Array.isArray(operational) ? operational : []
  const dList = Array.isArray(digital) ? digital : []

  const allRecords = useMemo(
    () => [
      ...sList.map((r) => ({ ...r, moduleKey: 'strategic', moduleName: 'Módulo 1 — Estratégico', institution: r?.reportingUnit?.includes('SERNIC') ? 'SERNIC' : 'PRM' })),
      ...cList.map((r) => ({
        ...r,
        moduleKey: 'criminal',
        moduleName: 'Módulo 2 — Criminal',
        institution:
          r?.institution === 'PRM'
            ? 'PRM'
            : r?.responsibleUnit?.includes('SERNIC') ||
              r?.reportingUnit?.includes('SERNIC') ||
              r?.reportingUnit?.includes('Criminal') ||
              r?.responsibleUnit?.includes('Criminal') ||
              r?.category?.includes('Investigação') ||
              !r?.institution
            ? 'SERNIC'
            : 'SERNIC',
      })),
      ...oList.map((r) => ({ ...r, moduleKey: 'operational', moduleName: 'Módulo 3 — Operacional', institution: 'PRM' })),
      ...dList.map((r) => ({ ...r, moduleKey: 'digital', moduleName: 'Módulo 4 — Dados/IA', institution: 'MINT/UTIP' })),
    ],
    [sList, cList, oList, dList]
  )

  const totalRecords = allRecords.length

  const validatedCount = useMemo(
    () => allRecords.filter((r) => r.status === 'Validado' || r.recordStatus === 'Validado' || r.verificationStatus === 'Verificado').length,
    [allRecords]
  )

  const pendingCount = useMemo(
    () => allRecords.filter((r) => !['Validado', 'Verificado', 'Devolvido'].includes(r.status || r.recordStatus)).length,
    [allRecords]
  )

  const returnedCount = useMemo(
    () => allRecords.filter((r) => r.status === 'Devolvido' || r.recordStatus === 'Devolvido' || r.status === 'Rejeitado').length,
    [allRecords]
  )

  const validationRate = totalRecords > 0 ? Math.round((validatedCount / totalRecords) * 100) : 0

  const isSimulated = useMemo(
    () => allRecords.some((r) => r.simulated === true || r.isSimulated === true),
    [allRecords]
  )

  // ─── 2. ORIGEM DA INFORMAÇÃO POR INSTITUIÇÃO ────────────────────────────────
  const institutionCounts = useMemo(() => {
    let prm = 0
    let sernic = 0
    let mint = 0
    allRecords.forEach((r) => {
      if (r.institution === 'SERNIC') sernic++
      else if (r.institution === 'MINT/UTIP' || r.institution === 'MINT') mint++
      else prm++
    })
    return { PRM: prm, SERNIC: sernic, MINT: mint }
  }, [allRecords])

  // ─── 3. COBERTURA TERRITORIAL (11 PROVÍNCIAS) ───────────────────────────────
  const provincialStats = useMemo(() => {
    const map = {}
    PROVINCES.forEach((prov) => {
      map[prov] = {
        name: prov,
        strategic: 0,
        criminal: 0,
        operational: 0,
        total: 0,
        validated: 0,
        hasGaps: false,
      }
    })

    sList.forEach((r) => {
      const p = r?.province
      if (map[p]) {
        map[p].strategic++
        map[p].total++
        if (r.status === 'Validado') map[p].validated++
      }
    })

    cList.forEach((r) => {
      const p = r?.province
      if (map[p]) {
        map[p].criminal++
        map[p].total++
        if (r.status === 'Validado') map[p].validated++
      }
    })

    oList.forEach((r) => {
      const p = r?.province
      if (map[p]) {
        map[p].operational++
        map[p].total++
        if (r.status === 'Validado') map[p].validated++
      }
    })

    // Detecta lacunas de cobertura (províncias com 0 ou 1 registo)
    PROVINCES.forEach((prov) => {
      if (map[prov].total === 0) {
        map[prov].hasGaps = true
      }
    })

    return map
  }, [sList, cList, oList])

  const coveredProvincesCount = useMemo(
    () => Object.values(provincialStats).filter((p) => p.total > 0).length,
    [provincialStats]
  )

  // ─── 4. QUALIDADE E CONSISTÊNCIA DOS DADOS ──────────────────────────────────
  const qualityStats = useMemo(() => {
    let highConfidence = 0
    let verifiedSources = 0
    let withGaps = 0

    allRecords.forEach((r) => {
      const conf = String(r.confidence || r.sourceConfidence || r.analyticalConfidence || r.analyticalPriority || '')
      if (conf.includes('Alta') || conf.includes('1') || conf.includes('Confirmado') || conf.includes('Prioritária') || conf.includes('Urgente')) highConfidence++

      const src = String(r.sourceReliability || r.sourceConfidence || r.sourceReference || '')
      if (src.includes('A') || src.includes('B') || src.includes('Confiável') || src.includes('Oficial') || src.includes('SIM-') || src.includes('FONTE')) verifiedSources++

      if (r.informationGaps && r.informationGaps.trim().length > 3 && !r.informationGaps.includes('Nenhuma')) {
        withGaps++
      }
    })

    return {
      highConfidencePct: totalRecords > 0 ? Math.round((highConfidence / totalRecords) * 100) : 0,
      verifiedSourcesPct: totalRecords > 0 ? Math.round((verifiedSources / totalRecords) * 100) : 0,
      withGaps,
    }
  }, [allRecords, totalRecords])

  // ─── 5. DISTRIBUIÇÃO POR MÓDULOS ────────────────────────────────────────────
  const moduleBreakdown = [
    { name: 'M1 — Estratégico', short: 'Estratégico', validados: sList.filter((r) => r?.status === 'Validado').length, pendentes: sList.filter((r) => r?.status !== 'Validado').length, total: sList.length, color: '#3b82f6' },
    { name: 'M2 — Criminal', short: 'Criminal', validados: cList.filter((r) => r?.status === 'Validado').length, pendentes: cList.filter((r) => r?.status !== 'Validado').length, total: cList.length, color: '#ef4444' },
    { name: 'M3 — Operacional', short: 'Operacional', validados: oList.filter((r) => r?.status === 'Validado').length, pendentes: oList.filter((r) => r?.status !== 'Validado').length, total: oList.length, color: '#10b981' },
    { name: 'M4 — Integrado/IA', short: 'Integrado/IA', validados: dList.filter((r) => r?.status === 'Validado').length, pendentes: dList.filter((r) => r?.status !== 'Validado').length, total: dList.length, color: '#a855f7' },
  ]

  // Estilos
  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F4F8FC]'
  const cardBg = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200 shadow-xs'
  const text = isDark ? 'text-white' : 'text-[#003B78]'
  const sub = isDark ? 'text-slate-400' : 'text-slate-600'

  return (
    <div className={`space-y-6 ${bg} p-2 md:p-6 rounded-2xl`}>
      {/* ─── CABEÇALHO INSTITUCIONAL DO PAINEL GERAL UTIP ─────────────────────── */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white p-6 shadow-xl border border-white/10 overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none">
          <img src="/skyline-header.png" alt="" className="h-full w-full object-cover" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border-2 border-[#C6A45C] flex items-center justify-center shrink-0 shadow-lg p-1">
              <img src="/emblema-mocambique.png" alt="Emblema de Moçambique" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C]">
                  UTIP · CENTRO DE ACOMPANHAMENTO INTERNO
                </span>
                <span className="text-xs text-blue-200">Polícia da República de Moçambique</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">
                Painel Geral UTIP — Coordenação & Acompanhamento
              </h1>
              <p className="text-xs md:text-sm text-blue-100 mt-0.5 max-w-2xl">
                Monitorização do fluxo integrado de dados dos Módulos 1, 2 e 3, validação institucional, cobertura territorial e estado da Inteligência Artificial.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('digital')}
              className="px-4 py-2 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <BrainCircuit size={16} />
              Central de Inteligência (M4)
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-white/20 transition cursor-pointer"
            >
              <FileText size={16} />
              Relatórios Integrados
            </button>
          </div>
        </div>
      </div>

      {/* ─── BANNER OFICIAL DE AUDITORIA E DADOS DEMONSTRATIVOS ─── */}
      {isSimulated && (
        <div className="bg-amber-950/40 border border-amber-500/50 rounded-xl p-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200/90 leading-relaxed">
            <strong className="text-amber-300">AVISO DE INTEGRIDADE (DADOS DEMONSTRATIVOS):</strong> Registos de simulação e teste identificados na base. Dados de treino ou demonstração não devem ser apresentados como estatísticas oficiais homologadas.
          </div>
        </div>
      )}

      {/* ─── FAIXA DE METADADOS: PERÍODO, TERRITÓRIO, ORIGEM E VALIDAÇÃO ─── */}
      <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Período:</span>
          <span className="font-semibold text-white">Outubro 2026</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Âmbito:</span>
          <span className="font-semibold text-white">Nacional ({coveredProvincesCount}/11 Províncias Cobertas)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Instituições:</span>
          <span className="font-semibold text-emerald-400">PRM ({institutionCounts.PRM}) · SERNIC ({institutionCounts.SERNIC}) · MINT ({institutionCounts.MINT})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase">Taxa de Homologação:</span>
          <span className="font-mono font-bold text-[#C6A45C]">{validationRate}% Validados</span>
        </div>
      </div>

      {/* ─── LINHA 1: CARTÕES DE FLUXO E WORKFLOW DE REGISTOS ─────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total de Registos */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Total de Registos</span>
            <Database size={16} className="text-[#075CB5]" />
          </div>
          <div className={`text-2xl md:text-3xl font-black ${text}`}>{totalRecords}</div>
          <div className="text-[11px] text-slate-400 mt-1">Soma M1 + M2 + M3 + M4</div>
        </div>

        {/* Validados */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-emerald-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Validados</span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-emerald-500">{validatedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">{validationRate}% do total homologado</div>
        </div>

        {/* Pendentes */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-amber-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Pendentes</span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-amber-500">{pendingCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Aguardam revisão técnica</div>
        </div>

        {/* Devolvidos / Rascunhos */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-rose-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Devolvidos / Rascunho</span>
            <RotateCcw size={16} className="text-rose-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-rose-500">{returnedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Necessitam correcção</div>
        </div>

        {/* Cobertura Territorial */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-blue-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Cobertura Territorial</span>
            <Globe2 size={16} className="text-[#075CB5]" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-[#075CB5]">{coveredProvincesCount} / 11</div>
          <div className="text-[11px] text-slate-400 mt-1">Províncias com reporte activo</div>
        </div>
      </div>

      {/* ─── LINHA 2: DISTRIBUIÇÃO INSTITUCIONAL & COBERTURA TERRITORIAL ───────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Origem da Informação por Instituição (PRM, SERNIC, MINT) */}
        <div className={`p-5 rounded-2xl border ${cardBg} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-[#075CB5]" />
                <h3 className={`font-bold text-sm ${text}`}>Origem por Instituição</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                PRM · SERNIC · MINT
              </span>
            </div>
            <p className={`text-xs ${sub} mb-4`}>
              Fluxo de registos submetidos pelas entidades de segurança e investigação criminal.
            </p>

            <div className="space-y-3">
              {/* PRM */}
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-black text-xs text-blue-400">PRM — Polícia da República de Moçambique</span>
                  <span className="text-xs font-black text-white">{institutionCounts.PRM} registos</span>
                </div>
                <div className="w-full bg-slate-700/40 rounded-full h-2">
                  <div
                    className="bg-[#075CB5] h-2 rounded-full transition-all"
                    style={{ width: `${totalRecords > 0 ? (institutionCounts.PRM / totalRecords) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Comandos Provinciais, Distritais e Esquadras</div>
              </div>

              {/* SERNIC */}
              <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-black text-xs text-red-400">SERNIC — Investigação Criminal</span>
                  <span className="text-xs font-black text-white">{institutionCounts.SERNIC} registos</span>
                </div>
                <div className="w-full bg-slate-700/40 rounded-full h-2">
                  <div
                    className="bg-[#D01B28] h-2 rounded-full transition-all"
                    style={{ width: `${totalRecords > 0 ? (institutionCounts.SERNIC / totalRecords) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Direcções Centrais e Provinciais de Investigação</div>
              </div>

              {/* MINT */}
              <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-black text-xs text-amber-400">MINT — Gabinetes & UTIP Central</span>
                  <span className="text-xs font-black text-white">{institutionCounts.MINT} registos</span>
                </div>
                <div className="w-full bg-slate-700/40 rounded-full h-2">
                  <div
                    className="bg-[#C6A45C] h-2 rounded-full transition-all"
                    style={{ width: `${totalRecords > 0 ? (institutionCounts.MINT / totalRecords) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Políticas, Governação e Inteligência Digital</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Interoperabilidade: 100% activa</span>
            <span className="text-emerald-400 font-bold">● Sincronizado</span>
          </div>
        </div>

        {/* Mapa e Cobertura Territorial — Painel próprio, integrado e estritamente delimitado */}
        <div className={`p-5 rounded-2xl border ${cardBg} lg:col-span-2 flex flex-col justify-between relative overflow-hidden shadow-sm`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#075CB5]" />
              <h3 className={`font-bold text-sm ${text}`}>Distribuição e Cobertura Territorial</h3>
            </div>
            <span className="text-xs text-slate-400">11 Províncias de Moçambique</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Painel próprio do mapa de Moçambique */}
            <div className="md:col-span-6 w-full h-[280px] flex items-center justify-center relative rounded-xl bg-[#081528] border border-[#1E3A5F]/60 p-2 overflow-hidden shadow-inner">
              <MozambiqueMap
                data={strategic}
                selectedProvince={selectedProvince}
                onSelectProvince={setSelectedProvince}
                height={260}
                theme={isDark ? 'dark' : 'light'}
                className="w-full h-full border-0 bg-transparent shadow-none"
              />
            </div>

            {/* Resumo por Província */}
            <div className="md:col-span-6 space-y-1.5 h-[280px] overflow-y-auto pr-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 sticky top-0 bg-[#0d1f36] py-1 z-10">
                Resumo por Província:
              </div>
              {PROVINCES.map((prov) => {
                const stat = provincialStats[prov] || { total: 0, validated: 0 }
                return (
                  <div
                    key={prov}
                    onClick={() => setSelectedProvince(prov === selectedProvince ? null : prov)}
                    className={`p-2 rounded-lg text-xs flex items-center justify-between cursor-pointer transition ${
                      selectedProvince === prov
                        ? 'bg-[#075CB5] text-white font-bold'
                        : stat.total > 0
                        ? isDark ? 'bg-slate-800/60 hover:bg-slate-800 text-slate-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                        : isDark ? 'bg-slate-900/40 text-slate-500' : 'bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span className="truncate">{prov}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {stat.total > 0 ? (
                        <>
                          <span className="font-bold">{stat.total} reg.</span>
                          <span className="text-[10px] text-emerald-400">({stat.validated} val.)</span>
                        </>
                      ) : (
                        <span className="text-[10px] text-amber-400">Sem reporte</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ─── LINHA 3: ESTADO DOS 4 MÓDULOS & QUALIDADE DOS DADOS ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de Validação por Módulo */}
        <div className={`p-5 rounded-2xl border ${cardBg} lg:col-span-2`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 size={18} className="text-[#075CB5]" />
              <h3 className={`font-bold text-sm ${text}`}>Indicadores e Validação por Módulo</h3>
            </div>
            <span className="text-xs text-slate-400">M1 · M2 · M3 · M4</span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3654' : '#e2e8f0'} />
                <XAxis dataKey="short" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0d1f36' : '#ffffff',
                    borderColor: '#1e3654',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="validados" name="Registos Validados" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pendentes" name="Pendentes / Rascunhos" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Qualidade e Estado da Inteligência Artificial */}
        <div className={`p-5 rounded-2xl border ${cardBg} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit size={18} className="text-[#C6A45C]" />
                <h3 className={`font-bold text-sm ${text}`}>Consistência e Motor IA</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ACTIVO
              </span>
            </div>
            <p className={`text-xs ${sub} mb-4`}>
              Estado da ingestão, conformidade dos campos e auditoria de inteligência artificial.
            </p>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className={sub}>Fontes Confiáveis (Grau A/B):</span>
                <span className={`font-bold ${text}`}>{qualityStats.verifiedSourcesPct}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className={sub}>Confiança Analítica Elevada:</span>
                <span className={`font-bold ${text}`}>{qualityStats.highConfidencePct}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className={sub}>Fichas com Lacunas de Informação:</span>
                <span className="font-bold text-amber-400">{qualityStats.withGaps} registo(s)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className={sub}>Processamento Estatístico IA:</span>
                <span className="font-bold text-emerald-400">Automatizado (M4)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className={sub}>Base de Dados Activa:</span>
                <span className="font-bold text-[#075CB5]">MongoDB Atlas / IndexedDB</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex gap-2">
            <button
              onClick={() => onNavigate('digital')}
              className="w-full py-2 bg-[#075CB5] hover:bg-[#003B78] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ver Relatório Geral M4</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ─── LINHA 4: TABELA DE REGISTOS RECENTES COM STATUS DE VALIDAÇÃO ──────── */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className={`font-bold text-sm ${text}`}>Acompanhamento dos Registos Submetidos</h3>
            <p className={`text-xs ${sub}`}>Visualização operacional dos dados recebidos por módulo e estado de validação.</p>
          </div>

          <div className="flex items-center gap-2">
            {['Todas', 'PRM', 'SERNIC', 'MINT/UTIP'].map((inst) => (
              <button
                key={inst}
                onClick={() => setSelectedInstitutionFilter(inst)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedInstitutionFilter === inst
                    ? 'bg-[#075CB5] text-white shadow-xs'
                    : isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {inst}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                <th className="py-2.5 px-3">Código / ID</th>
                <th className="py-2.5 px-3">Módulo</th>
                <th className="py-2.5 px-3">Instituição</th>
                <th className="py-2.5 px-3">Província</th>
                <th className="py-2.5 px-3">Tema / Ocorrência</th>
                <th className="py-2.5 px-3">Estado</th>
                <th className="py-2.5 px-3 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {allRecords
                .filter((r) => selectedInstitutionFilter === 'Todas' || r.institution === selectedInstitutionFilter)
                .slice(0, 8)
                .map((rec) => (
                  <tr key={rec.id || rec.code} className={`hover:bg-slate-800/20 transition ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-400">{rec.code || rec.id}</td>
                    <td className="py-2.5 px-3 font-medium">{rec.moduleName}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        rec.institution === 'SERNIC' ? 'bg-red-500/20 text-red-400' :
                        rec.institution === 'MINT/UTIP' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {rec.institution}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">{rec.province || 'Nacional'}</td>
                    <td className="py-2.5 px-3 truncate max-w-xs">{rec.theme || rec.category || rec.activityType || '—'}</td>
                    <td className="py-2.5 px-3">
                      <ValidationBadge status={rec.status || rec.recordStatus || 'Rascunho'} />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onNavigate(rec.moduleKey)}
                        className="px-2.5 py-1 bg-slate-700/50 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-bold transition cursor-pointer"
                      >
                        Ver Módulo
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
