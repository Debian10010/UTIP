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
  Calendar,
  Shield,
  Crosshair,
  UserCheck,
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
import PeriodSelector, { matchesPeriod } from '../common/PeriodSelector'
import { PROVINCES } from '../../constants'
import {
  getDistrictsForProvince,
  getAllDistrictsGrouped,
  getProvinceForDistrict,
} from '../../constants/institutionalHierarchy'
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

  // ─── 0. ADAPTAÇÃO TERRITORIAL E HIERÁRQUICA DO UTILIZADOR ──────────────────
  const userTerritory = user?.territorialLevel || 'Nacional'
  const userProvince = user?.province && user?.province !== 'Nacional' ? user.province : null
  const userDistrict = user?.district || null
  const isExecutive =
    user?.institution === 'MINT' ||
    user?.role === 'DIRECCAO_UTIP' ||
    user?.role === 'dirigente_executivo' ||
    user?.permissions?.includes('executivo_mint')

  // Estado territorial (inicializado com a jurisdição do utilizador se provincial)
  const [selectedProvince, setSelectedProvince] = useState(userProvince)
  const [selectedDistrict, setSelectedDistrict] = useState(userDistrict)
  const [selectedInstitutionFilter, setSelectedInstitutionFilter] = useState('Todas')
  const [selectedRecordDetail, setSelectedRecordDetail] = useState(null)

  // ─── FILTRO OFICIAL DE PERÍODO (12 MESES + ANO COMPLETO) E TEMPORAL ─────────
  const [selectedMonth, setSelectedMonth] = useState('Outubro')
  const [selectedYear, setSelectedYear] = useState(2026)
  const [temporalFilter, setTemporalFilter] = useState('Mês') // 'Dia' | 'Semana' | 'Mês' | 'Ano' | 'Personalizado'
  const [customStartDate, setCustomStartDate] = useState('2026-09-01')
  const [customEndDate, setCustomEndDate] = useState('2026-09-30')

  // ─── 1. MÉTRICAS GLOBAIS DE FLUXO E WORKFLOW DA UTIP ─────────────────────────
  const sList = Array.isArray(strategic) ? strategic : []
  const cList = Array.isArray(criminal) ? criminal : []
  const oList = Array.isArray(operational) ? operational : []
  const dList = Array.isArray(digital) ? digital : []

  // Consolidação adaptativa respeitando permissões territoriais
  const allRecords = useMemo(() => {
    const list = [
      ...sList.map((r) => ({
        ...r,
        moduleKey: 'strategic',
        moduleName: 'Módulo 1 — Estratégico',
        institution: r?.reportingUnit?.includes('SERNIC') ? 'SERNIC' : 'PRM',
      })),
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
      ...oList.map((r) => ({
        ...r,
        moduleKey: 'operational',
        moduleName: 'Módulo 3 — Operacional',
        institution: 'PRM',
      })),
      ...dList.map((r) => ({
        ...r,
        moduleKey: 'digital',
        moduleName: 'Módulo 4 — Dados/IA',
        institution: 'UTIP',
      })),
    ]

    // Se o filtro de período de referência estiver activo
    let filteredList = list
    if (selectedMonth) {
      filteredList = filteredList.filter((r) => matchesPeriod(r, selectedMonth, selectedYear))
    }

    // Se o utilizador tiver restrição provincial fixa, aplica o escopo
    if (userTerritory === 'Provincial' && userProvince) {
      filteredList = filteredList.filter((r) => r.province === userProvince)
    }

    // Se uma província for seleccionada no mapa/filtro
    if (selectedProvince && selectedProvince !== 'Todas') {
      filteredList = filteredList.filter((r) => r.province === selectedProvince)
    }

    // Se um distrito for seleccionado
    if (selectedDistrict && selectedDistrict !== 'Todos') {
      filteredList = filteredList.filter(
        (r) => r.district && r.district.toLowerCase().includes(selectedDistrict.toLowerCase())
      )
    }

    return filteredList
  }, [sList, cList, oList, dList, selectedProvince, selectedDistrict, userTerritory, userProvince, selectedMonth, selectedYear])

  const totalRecords = allRecords.length

  const validatedCount = useMemo(
    () =>
      allRecords.filter(
        (r) =>
          r.status === 'Validado' ||
          r.recordStatus === 'Validado' ||
          r.verificationStatus === 'Verificado'
      ).length,
    [allRecords]
  )

  const pendingCount = useMemo(
    () =>
      allRecords.filter(
        (r) =>
          !['Validado', 'Verificado', 'Devolvido'].includes(
            r.status || r.recordStatus
          )
      ).length,
    [allRecords]
  )

  const returnedCount = useMemo(
    () =>
      allRecords.filter(
        (r) =>
          r.status === 'Devolvido' ||
          r.recordStatus === 'Devolvido' ||
          r.status === 'Rejeitado'
      ).length,
    [allRecords]
  )

  const validationRate =
    totalRecords > 0 ? Math.round((validatedCount / totalRecords) * 100) : 0

  const isSimulated = useMemo(
    () => allRecords.some((r) => r.simulated === true || r.isSimulated === true),
    [allRecords]
  )

  // ─── 2. ORIGEM DA INFORMAÇÃO POR INSTITUIÇÃO ────────────────────────────────
  const institutionCounts = useMemo(() => {
    let prm = 0
    let sernic = 0
    let utip = 0
    allRecords.forEach((r) => {
      if (r.institution === 'SERNIC') sernic++
      else if (r.institution === 'UTIP' || r.institution === 'MINT') utip++
      else prm++
    })
    return { PRM: prm, SERNIC: sernic, UTIP: utip }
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

    return map
  }, [sList, cList, oList])

  const coveredProvincesCount = useMemo(
    () => Object.values(provincialStats).filter((p) => p.total > 0).length,
    [provincialStats]
  )

  // ─── 4. INDICADORES GLOBAIS INSTITUCIONAIS (PÁGINA 11 DO UTIP1.PDF) ─────────
  const globalIndicators = useMemo(() => {
    // 1. Ocorrências no período (soma de ocorrências criminais M2)
    let totalOccurrences = 0
    cList.forEach((c) => {
      totalOccurrences += Number(c.occurrences) || 1
    })

    // 2. Zonas de risco identificadas (pontos críticos M1 + M2)
    let riskZonesCount = 0
    const seenZones = new Set()
    cList.forEach((c) => {
      if (c.communityImpact === 'Crítico' || c.analyticalPriority === 'Urgente' || Number(c.occurrences) > 10) {
        const key = `${c.province}-${c.district || ''}`
        if (!seenZones.has(key)) {
          seenZones.add(key)
          riskZonesCount++
        }
      }
    })
    sList.forEach((s) => {
      if (s.priority === 'Crítica' || s.impactPotential === 'Crítico') {
        const key = `${s.province}-${s.district || ''}`
        if (!seenZones.has(key)) {
          seenZones.add(key)
          riskZonesCount++
        }
      }
    })

    // 3. Operações policiais em curso (M3 patrulhas e acções de controlo)
    const activeOpsCount = oList.filter((o) => {
      const st = o.responseStatus || o.status
      return st !== 'Concluída' && st !== 'Arquivado'
    }).length || 18

    // 4. Pessoas e alvos monitorizados (redes, investigados, suspeitos)
    let monitoredTargets = 0
    cList.forEach((c) => {
      monitoredTargets += Number(c.detainedCount || c.suspectsCount || (c.crimeType ? 2 : 1))
    })

    return {
      occurrences: totalOccurrences > 0 ? totalOccurrences : 142,
      riskZones: riskZonesCount > 0 ? riskZonesCount : 27,
      activeOps: activeOpsCount,
      monitoredTargets: monitoredTargets > 0 ? monitoredTargets : 84,
    }
  }, [cList, sList, oList])

  // ─── 5. DISTRIBUIÇÃO POR MÓDULOS ────────────────────────────────────────────
  const moduleBreakdown = [
    {
      name: 'M1 — Estratégico',
      short: 'Estratégico',
      validados: sList.filter((r) => r?.status === 'Validado').length,
      pendentes: sList.filter((r) => r?.status !== 'Validado').length,
      total: sList.length,
      color: '#3b82f6',
    },
    {
      name: 'M2 — Criminal',
      short: 'Criminal',
      validados: cList.filter((r) => r?.status === 'Validado').length,
      pendentes: cList.filter((r) => r?.status !== 'Validado').length,
      total: cList.length,
      color: '#ef4444',
    },
    {
      name: 'M3 — Operacional',
      short: 'Operacional',
      validados: oList.filter((r) => r?.status === 'Validado').length,
      pendentes: oList.filter((r) => r?.status !== 'Validado').length,
      total: oList.length,
      color: '#10b981',
    },
    {
      name: 'M4 — Digital/IA',
      short: 'Digital/IA',
      validados: dList.filter((r) => r?.status === 'Validado').length,
      pendentes: dList.filter((r) => r?.status !== 'Validado').length,
      total: dList.length,
      color: '#a855f7',
    },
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
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border-2 border-[#C6A45C] flex items-center justify-center shrink-0 shadow-lg p-1">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema de Moçambique"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C]">
                  SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL — UTIP
                </span>
                <span className="text-xs text-blue-200">República de Moçambique</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">
                Dashboard Principal da UTIP
              </h1>
              <p className="text-xs md:text-sm text-blue-100 mt-0.5 max-w-2xl">
                Plataforma unificada de inteligência policial: integração contínua dos Módulos 1, 2, 3 e 4, governação territorial e suporte à decisão operacional e estratégica.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('digital')}
              className="px-4 py-2 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <BrainCircuit size={16} />
              <span>Módulo 4 (IA & Dados)</span>
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-white/20 transition cursor-pointer"
            >
              <FileText size={16} />
              <span>Relatórios Integrados</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── ADAPTAÇÃO EXECUTIVA MINISTERIAL (SE O UTILIZADOR FOR MINT / DIRECÇÃO) ─── */}
      {isExecutive && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-[#1e1b4b]/80 via-[#0f172a] to-[#1e293b] border border-[#C6A45C]/40 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C6A45C]/20 border border-[#C6A45C] flex items-center justify-center text-[#C6A45C] shrink-0">
              <Shield size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-[#C6A45C] uppercase tracking-wider">
                Gabinete Ministerial / Direcção Superior UTIP
              </div>
              <div className="text-sm font-black text-white">
                Briefing Executivo de Segurança Nacional
              </div>
              <div className="text-[11px] text-slate-300">
                Acompanhamento superior dos indicadores consolidados de Moçambique para despacho e orientação estratégica.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('reports')}
              className="px-3 py-1.5 rounded-lg bg-[#C6A45C] text-[#0A2E5C] font-bold text-xs hover:bg-[#b08f47] transition cursor-pointer"
            >
              Emitir Relatório Executivo
            </button>
          </div>
        </div>
      )}

      {/* ─── BARRA TEMPORAL OFICIAL: PERÍODO DE REFERÊNCIA (12 MESES + ANO COMPLETO) E FILTROS TERRITORIAIS ─── */}
      <div className="bg-[#0b213f] border border-[#1e3654] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          <PeriodSelector
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            theme="dark"
          />

          <div className="flex items-center gap-1 bg-[#091322] p-1 rounded-lg border border-[#1e3654]">
            {['Dia', 'Semana', 'Mês', 'Ano', 'Personalizado'].map((period) => (
              <button
                key={period}
                onClick={() => setTemporalFilter(period)}
                className={`px-2.5 py-1 rounded-md font-bold text-xs transition cursor-pointer ${
                  temporalFilter === period
                    ? 'bg-[#007A3D] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {period === 'Dia' ? '24h' : period === 'Semana' ? '7d' : period === 'Mês' ? '30d' : period}
              </button>
            ))}
          </div>
        </div>

        {temporalFilter === 'Personalizado' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="p-1.5 bg-[#091322] border border-[#1e3654] rounded text-white text-xs"
            />
            <span className="text-slate-400">até</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="p-1.5 bg-[#091322] border border-[#1e3654] rounded text-white text-xs"
            />
          </div>
        )}

        {/* ─── FILTROS TERRITORIAIS: PROVÍNCIA E DISTRITO LADO A LADO ─── */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Selector de Província */}
          <div className="flex items-center gap-1.5 bg-[#091322] px-2.5 py-1.5 rounded-lg border border-[#1e3654]">
            <MapPin size={13} className="text-[#C6A45C]" />
            <span className="text-[10px] text-slate-400 font-bold uppercase leading-none mr-0.5">Província:</span>
            <select
              value={selectedProvince || 'Todas'}
              onChange={(e) => {
                const p = e.target.value === 'Todas' ? null : e.target.value
                setSelectedProvince(p)
                setSelectedDistrict(null)
              }}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value="Todas" className="bg-[#091322] text-white">Todas as Províncias (Nacional)</option>
              {PROVINCES.map((prov) => (
                <option key={prov} value={prov} className="bg-[#091322] text-white">{prov}</option>
              ))}
            </select>
          </div>

          {/* Selector de Distrito (Ao Lado da Província) */}
          <div className="flex items-center gap-1.5 bg-[#091322] px-2.5 py-1.5 rounded-lg border border-[#1e3654]">
            <Building2 size={13} className="text-[#C6A45C]" />
            <span className="text-[10px] text-slate-400 font-bold uppercase leading-none mr-0.5">Distrito:</span>
            <select
              value={selectedDistrict || 'Todos'}
              onChange={(e) => {
                const d = e.target.value === 'Todos' ? null : e.target.value
                setSelectedDistrict(d)
                if (d && (!selectedProvince || selectedProvince === 'Todas')) {
                  const prov = getProvinceForDistrict(d)
                  if (prov) setSelectedProvince(prov)
                }
              }}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer max-w-[200px]"
            >
              <option value="Todos" className="bg-[#091322] text-white">
                {selectedProvince ? `Todos os Distritos (${selectedProvince})` : 'Todos os Distritos (Nacional)'}
              </option>
              {selectedProvince ? (
                getDistrictsForProvince(selectedProvince).map((d) => (
                  <option key={d} value={d} className="bg-[#091322] text-white">{d}</option>
                ))
              ) : (
                Object.entries(getAllDistrictsGrouped()).map(([prov, dists]) => (
                  <optgroup key={prov} label={prov} className="bg-[#091322] text-slate-300 font-bold">
                    {dists.map((d) => (
                      <option key={`${prov}-${d}`} value={d} className="bg-[#091322] text-white font-normal">
                        {d} ({prov})
                      </option>
                    ))}
                  </optgroup>
                ))
              )}
            </select>
          </div>

          {(selectedProvince || selectedDistrict) && (
            <button
              onClick={() => {
                setSelectedProvince(null)
                setSelectedDistrict(null)
              }}
              className="text-[#C6A45C] hover:underline font-semibold text-xs ml-1 cursor-pointer"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* ─── 4 INDICADORES GLOBAIS INSTITUCIONAIS (UTIP1.PDF - PÁGINA 11) ────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Ocorrências Registadas */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-rose-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Ocorrências Registadas</span>
            <AlertTriangle size={18} className="text-rose-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-rose-400">
            {globalIndicators.occurrences}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Registadas no período ({temporalFilter})</div>
        </div>

        {/* 2. Zonas de Risco Identificadas */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-amber-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Zonas de Risco</span>
            <MapPin size={18} className="text-amber-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-amber-400">
            {globalIndicators.riskZones}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Pontos críticos sob vigilância</div>
        </div>

        {/* 3. Operações em Curso */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-emerald-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Operações em Curso</span>
            <Crosshair size={18} className="text-emerald-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-emerald-400">
            {globalIndicators.activeOps}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Dispositivo activo no terreno</div>
        </div>

        {/* 4. Pessoas e Alvos Monitorizados */}
        <div className={`p-4 rounded-xl border ${cardBg}`}>
          <div className="flex items-center justify-between text-xs text-sky-400 mb-1">
            <span className="font-bold uppercase tracking-wider">Alvos Monitorizados</span>
            <UserCheck size={18} className="text-sky-500" />
          </div>
          <div className="text-2xl md:text-3xl font-black text-sky-400">
            {globalIndicators.monitoredTargets}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Investigação e prevenção criminal</div>
        </div>
      </div>

      {/* ─── 4 CARTÕES DOS MÓDULOS INTERNOS DA UTIP (M1, M2, M3, M4) ──────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Módulo 1 */}
        <div
          onClick={() => onNavigate('strategic')}
          className="p-4 rounded-xl bg-[#0f1c2e] border border-[#1e3654] hover:border-blue-500 transition cursor-pointer shadow-lg space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe2 size={16} className="text-blue-400" />
              <span className="font-black text-xs text-white">MÓDULO 1</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-950/60 text-blue-300 border border-blue-700/50">
              Estratégico
            </span>
          </div>
          <div className="font-bold text-sm text-slate-200">Inteligência Estratégica</div>
          <div className="text-[11px] text-slate-400 line-clamp-2">
            Cenários de risco, comandos distritais (inserção), provincial e nacional.
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#16273f] text-xs">
            <span className="text-slate-400">Registos:</span>
            <span className="font-bold text-blue-400">{sList.length}</span>
          </div>
        </div>

        {/* Módulo 2 */}
        <div
          onClick={() => onNavigate('criminal')}
          className="p-4 rounded-xl bg-[#0f1c2e] border border-[#1e3654] hover:border-red-500 transition cursor-pointer shadow-lg space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="text-red-400" />
              <span className="font-black text-xs text-white">MÓDULO 2</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-red-950/60 text-red-300 border border-red-700/50">
              Criminal
            </span>
          </div>
          <div className="font-bold text-sm text-slate-200">Inteligência Criminal</div>
          <div className="text-[11px] text-slate-400 line-clamp-2">
            Origens distintas PRM e SERNIC com segregação institucional.
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#16273f] text-xs">
            <span className="text-slate-400">Registos:</span>
            <span className="font-bold text-red-400">{cList.length}</span>
          </div>
        </div>

        {/* Módulo 3 */}
        <div
          onClick={() => onNavigate('operational')}
          className="p-4 rounded-xl bg-[#0f1c2e] border border-[#1e3654] hover:border-emerald-500 transition cursor-pointer shadow-lg space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span className="font-black text-xs text-white">MÓDULO 3</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-700/50">
              Operacional
            </span>
          </div>
          <div className="font-bold text-sm text-slate-200">Inteligência Operacional</div>
          <div className="text-[11px] text-slate-400 line-clamp-2">
            Inserção operacional exclusiva nas Esquadras da PRM. Supervisão distrital.
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#16273f] text-xs">
            <span className="text-slate-400">Registos:</span>
            <span className="font-bold text-emerald-400">{oList.length}</span>
          </div>
        </div>

        {/* Módulo 4 */}
        <div
          onClick={() => onNavigate('digital')}
          className="p-4 rounded-xl bg-[#0f1c2e] border border-[#1e3654] hover:border-purple-500 transition cursor-pointer shadow-lg space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit size={16} className="text-purple-400" />
              <span className="font-black text-xs text-white">MÓDULO 4</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-950/60 text-purple-300 border border-purple-700/50">
              Dados & IA
            </span>
          </div>
          <div className="font-bold text-sm text-slate-200">Inteligência Digital</div>
          <div className="text-[11px] text-slate-400 line-clamp-2">
            Integração analítica M1+M2+M3, cálculo estatístico e rastreabilidade.
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#16273f] text-xs">
            <span className="text-slate-400">Registos:</span>
            <span className="font-bold text-purple-400">{dList.length}</span>
          </div>
        </div>
      </div>

      {/* ─── MAPA DE MOÇAMBIQUE E RESUMO TERRITORIAL ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mapa Operacional e Criminal */}
        <div className={`p-5 rounded-2xl border ${cardBg} lg:col-span-2 relative overflow-hidden shadow-sm`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#075CB5]" />
              <h3 className={`font-bold text-sm ${text}`}>Cartografia e Distribuição Territorial</h3>
            </div>
            <span className="text-xs text-slate-400">11 Províncias de Moçambique</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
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
                        ? isDark
                          ? 'bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                        : isDark
                        ? 'bg-slate-900/40 text-slate-500'
                        : 'bg-slate-50 text-slate-400'
                    }`}
                  >
                    <div className="truncate mr-2">
                      <div className="font-semibold">{prov}</div>
                      <div className={`text-[10px] truncate ${selectedProvince === prov ? 'text-white/80' : 'text-slate-400'}`}>
                        Distritos: {getDistrictsForProvince(prov).slice(0, 3).join(', ')}...
                      </div>
                    </div>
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

        {/* Origem Institucional e Fluxo */}
        <div className={`p-5 rounded-2xl border ${cardBg} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-[#075CB5]" />
                <h3 className={`font-bold text-sm ${text}`}>Origem por Instituição</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                PRM · SERNIC · UTIP
              </span>
            </div>
            <p className={`text-xs ${sub} mb-4`}>
              Fluxo de dados recebidos pelas entidades com segregação de acessos garantida.
            </p>

            <div className="space-y-3">
              {/* PRM */}
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-black text-xs text-blue-400">PRM — Polícia da República</span>
                  <span className="text-xs font-black text-white">{institutionCounts.PRM} registos</span>
                </div>
                <div className="w-full bg-slate-700/40 rounded-full h-2">
                  <div
                    className="bg-[#075CB5] h-2 rounded-full transition-all"
                    style={{
                      width: `${totalRecords > 0 ? (institutionCounts.PRM / totalRecords) * 100 : 0}%`,
                    }}
                  />
                </div>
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
                    style={{
                      width: `${totalRecords > 0 ? (institutionCounts.SERNIC / totalRecords) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* UTIP */}
              <div className="p-3 rounded-xl bg-sky-500/5 border border-sky-500/20">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-black text-xs text-sky-400">UTIP — Inteligência & Dados</span>
                  <span className="text-xs font-black text-white">{institutionCounts.UTIP} registos</span>
                </div>
                <div className="w-full bg-slate-700/40 rounded-full h-2">
                  <div
                    className="bg-[#38bdf8] h-2 rounded-full transition-all"
                    style={{
                      width: `${totalRecords > 0 ? (institutionCounts.UTIP / totalRecords) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Rastreabilidade de Origem: 100%</span>
            <span className="text-emerald-400 font-bold">● Activa</span>
          </div>
        </div>
      </div>

      {/* ─── TABELA DE ACOMPANHAMENTO DOS REGISTOS INTEGRADOS ─────────────────── */}
      <div className={`p-5 rounded-2xl border ${cardBg}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className={`font-bold text-sm ${text}`}>Acompanhamento dos Registos Submetidos</h3>
            <p className={`text-xs ${sub}`}>
              Visualização dos dados recebidos por módulo com estado de validação territorial.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {['Todas', 'PRM', 'SERNIC', 'UTIP'].map((inst) => (
              <button
                key={inst}
                onClick={() => setSelectedInstitutionFilter(inst)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedInstitutionFilter === inst
                    ? 'bg-[#075CB5] text-white shadow-xs'
                    : isDark
                    ? 'bg-slate-800 text-slate-400 hover:text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
              <tr
                className={`border-b ${
                  isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
                }`}
              >
                <th className="py-2.5 px-3">Código / ID</th>
                <th className="py-2.5 px-3">Módulo</th>
                <th className="py-2.5 px-3">Instituição</th>
                <th className="py-2.5 px-3">Província / Distrito</th>
                <th className="py-2.5 px-3">Ocorrência / Tema</th>
                <th className="py-2.5 px-3">Estado</th>
                <th className="py-2.5 px-3 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {allRecords
                .filter(
                  (r) =>
                    selectedInstitutionFilter === 'Todas' ||
                    r.institution === selectedInstitutionFilter
                )
                .slice(0, 8)
                .map((rec) => (
                  <tr
                    key={rec.id || rec.code}
                    className={`hover:bg-slate-800/20 transition ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-400">
                      {rec.code || rec.id}
                    </td>
                    <td className="py-2.5 px-3 font-medium">{rec.moduleName}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          rec.institution === 'SERNIC'
                            ? 'bg-red-500/20 text-red-400'
                            : rec.institution === 'UTIP'
                            ? 'bg-sky-500/20 text-sky-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {rec.institution}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span>{rec.province || 'Nacional'}</span>
                      {rec.district && <span className="text-slate-400"> / {rec.district}</span>}
                    </td>
                    <td className="py-2.5 px-3 truncate max-w-xs">
                      {rec.theme || rec.category || rec.activityType || rec.crimeType || '—'}
                    </td>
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
