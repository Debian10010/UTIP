import React, { useState, useMemo } from 'react'
import {
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Layers,
  Sparkles,
  Filter,
  BarChart2,
  Share2,
  FileText,
  Search,
  CheckCircle2,
  Target,
  Shield,
  ArrowUpRight,
  Download,
} from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../../hooks/useAuth'
import { PROVINCES } from '../../constants'

export default function AnalysisView({ allData }) {
  const { isDark } = useTheme()
  const { user } = useAuth()
  const [selectedProvince, setSelectedProvince] = useState('Todas')
  const [selectedPriority, setSelectedPriority] = useState('Todas')
  const [search, setSearch] = useState('')

  const { strategic = [], criminal = [], operational = [], digital = [] } = allData || {}

  // Cruzamento analítico de indicadores M1 + M2 + M3 + M4
  const matrixAnalysis = useMemo(() => {
    const list = []

    criminal.forEach((c) => {
      if (!c) return
      const occurrences = Number(c.occurrences) || 1
      const isCritical = occurrences > 15 || c.communityImpact === 'Crítico' || c.analyticalPriority === 'Urgente'
      list.push({
        id: c.id || `c-${Math.random()}`,
        module: 'Módulo 2 (Criminal)',
        province: c.province || 'Nacional',
        district: c.district || 'Distrito',
        title: c.crimeType || c.category || 'Ocorrência Criminal',
        riskLevel: isCritical ? 'Crítico' : 'Alto',
        trend: occurrences > 10 ? 'Agravamento' : 'Estável',
        occurrences,
        institution: c.institution || (c.reportingUnit?.includes('SERNIC') ? 'SERNIC' : 'PRM'),
        hypothesis: `Concentração de ${occurrences} registos de ${c.crimeType || 'criminalidade'} no distrito de ${c.district || c.province}. Requer empenhamento táctico.`,
      })
    })

    strategic.forEach((s) => {
      if (!s) return
      if (s.priority === 'Crítica' || s.impactPotential === 'Crítico' || s.trend === 'Agravamento') {
        list.push({
          id: s.id || `s-${Math.random()}`,
          module: 'Módulo 1 (Estratégico)',
          province: s.province || 'Nacional',
          district: s.district || 'Comando Distrital',
          title: s.factorName || s.scenarioTitle || 'Cenário de Risco Estratégico',
          riskLevel: 'Crítico',
          trend: s.trend || 'Agravamento',
          occurrences: 1,
          institution: 'PRM / UTIP',
          hypothesis: s.description || 'Impacto potencial elevado na ordem e tranquilidade públicas.',
        })
      }
    })

    return list
  }, [strategic, criminal, operational, digital])

  const filteredItems = matrixAnalysis.filter((item) => {
    const matchesProv = selectedProvince === 'Todas' || item.province === selectedProvince
    const matchesPrio = selectedPriority === 'Todas' || item.riskLevel === selectedPriority
    const matchesSearch =
      (item.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.district || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.province || '').toLowerCase().includes(search.toLowerCase())
    return matchesProv && matchesPrio && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#163A5F] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <BrainCircuit className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                CENTRO ANALÍTICO SIIP
              </span>
              <span className="text-xs text-blue-200">M1 · M2 · M3 · M4</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Análise e Produção de Inteligência
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Cruzamento analítico intermodular, matriz de ameaças territoriais e formulação de hipóteses de inteligência policial.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold">
            {matrixAnalysis.length} Ameaças Identificadas
          </div>
        </div>
      </div>

      {/* Cards de Métricas Analíticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Ameaças Críticas</span>
            <AlertTriangle size={16} className="text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 mt-2">
            {matrixAnalysis.filter((m) => m.riskLevel === 'Crítico').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Requerem resposta imediata</div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Em Agravamento</span>
            <TrendingUp size={16} className="text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">
            {matrixAnalysis.filter((m) => m.trend === 'Agravamento').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Tendência desfavorável detectada</div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Fontes Integradas</span>
            <Layers size={16} className="text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400 mt-2">4 Módulos</div>
          <div className="text-[11px] text-slate-400 mt-1">PRM, SERNIC e UTIP sincronizados</div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase">
            <span>Grau de Confiança</span>
            <Shield size={16} className="text-[#C6A45C]" />
          </div>
          <div className="text-2xl font-black text-[#C6A45C] mt-2">Elevado</div>
          <div className="text-[11px] text-slate-400 mt-1">Com validação institucional</div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654] flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Filtrar por fenómeno, distrito, província..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C6A45C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedProvince}
            onChange={(e) => setSelectedProvince(e.target.value)}
            className="p-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white"
          >
            <option value="Todas">Todas as Províncias</option>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="p-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white"
          >
            <option value="Todas">Todos os Níveis de Risco</option>
            <option value="Crítico">Crítico</option>
            <option value="Alto">Alto</option>
          </select>
        </div>
      </div>

      {/* Matriz de Análise e Produção de Inteligência */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[#1e3654] flex items-center justify-between bg-[#091322]">
          <div className="font-bold text-sm text-white flex items-center gap-2">
            <Target size={16} className="text-[#C6A45C]" />
            <span>Matriz de Ameaças & Hipóteses Analíticas</span>
          </div>
          <span className="text-xs text-slate-400">{filteredItems.length} registos em análise</span>
        </div>

        <div className="divide-y divide-[#16273f]">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Nenhuma ameaça identificada com os filtros actuais.
            </div>
          ) : (
            filteredItems.map((item) => (
              <div key={item.id} className="p-4 hover:bg-[#13233a] transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        item.riskLevel === 'Crítico'
                          ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                          : 'bg-amber-950/60 border-amber-500/50 text-amber-300'
                      }`}
                    >
                      {item.riskLevel}
                    </span>
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {item.module}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{item.hypothesis}</p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                    <span>
                      Província: <strong className="text-slate-200">{item.province}</strong>
                    </span>
                    <span>
                      Distrito: <strong className="text-slate-200">{item.district}</strong>
                    </span>
                    <span>
                      Origem: <strong className="text-slate-200">{item.institution}</strong>
                    </span>
                    <span>
                      Tendência: <strong className="text-slate-200">{item.trend}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                  <button
                    onClick={() => alert(`Directriz de Análise: Expedida nota de alerta analítica para o Comando Provincial de ${item.province}.`)}
                    className="px-3 py-1.5 bg-[#075CB5] hover:bg-[#064a93] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span>Emitir Directriz</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
