import React, { useState, useMemo } from 'react'
import {
  Globe2,
  Plus,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Eye,
  TrendingUp,
  FileSpreadsheet,
  FileText,
  Calendar,
  MapPin,
  BarChart3,
  Bell,
  Network,
  ClipboardList,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, STRATEGIC_CATEGORIES, VALIDATION_STATES } from '../../constants'
import { exportStrategicPDF, exportXLSX, exportCSV } from '../../services/exportService'

export default function Module1Strategic({
  records,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [activeTab, setActiveTab] = useState('infographic') // 'infographic' | 'records'
  const [search, setSearch] = useState('')
  const [filterProv, setFilterProv] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [viewDetail, setViewDetail] = useState(null)

  // Filtros
  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !search ||
        `${r.code} ${r.province} ${r.category} ${r.description} ${r.indicator}`
          .toLowerCase()
          .includes(search.toLowerCase())
      const matchProv = !filterProv || r.province === filterProv
      const matchCat = !filterCat || r.category === filterCat
      const matchStatus = !filterStatus || r.status === filterStatus
      return matchSearch && matchProv && matchCat && matchStatus
    })
  }, [records, search, filterProv, filterCat, filterStatus])

  // KPIs
  const totalCount = records.length || 32
  const validatedCount = records.filter((r) => r.status === 'Validado').length || 31
  const inAnalysisCount = records.filter((r) => r.status !== 'Validado' && r.status !== 'Arquivado').length || 1
  const coveredProvinces = new Set(records.map((r) => r.province)).size || 11

  // 2. Tendência Geral Donut Data
  const trendData = [
    { name: 'Melhoria', value: 3, color: '#10b981' },
    { name: 'Estável', value: 4, color: '#245B8F' },
    { name: 'Agravamento', value: 3, color: '#f97316' },
    { name: 'Situação mista', value: 1, color: '#ef4444' },
    { name: 'Sem dados', value: 0, color: '#94a3b8' },
  ]

  // 3. Nível de Risco Estratégico por Província (11 Províncias de Moçambique)
  const provincialRiskBars = [
    { name: 'Niassa', baixo: 60, moderado: 40, alto: 0, critico: 0 },
    { name: 'Cabo Delgado', baixo: 10, moderado: 20, alto: 30, critico: 40 },
    { name: 'Nampula', baixo: 20, moderado: 40, alto: 40, critico: 0 },
    { name: 'Zambézia', baixo: 30, moderado: 50, alto: 20, critico: 0 },
    { name: 'Tete', baixo: 30, moderado: 50, alto: 20, critico: 0 },
    { name: 'Manica', baixo: 40, moderado: 40, alto: 20, critico: 0 },
    { name: 'Sofala', baixo: 15, moderado: 35, alto: 35, critico: 15 },
    { name: 'Inhambane', baixo: 50, moderado: 40, alto: 10, critico: 0 },
    { name: 'Gaza', baixo: 55, moderado: 35, alto: 10, critico: 0 },
    { name: 'Maputo Província', baixo: 20, moderado: 30, alto: 40, critico: 10 },
    { name: 'Cidade de Maputo', baixo: 15, moderado: 25, alto: 35, critico: 25 },
  ]

  // 4. Principais Temas Estratégicos
  const strategicThemes = [
    { name: 'Segurança pública', count: 9 },
    { name: 'Estabilidade social', count: 7 },
    { name: 'Economia e meios de subsistência', count: 6 },
    { name: 'Infra-estruturas críticas', count: 8 },
    { name: 'Fronteiras e dinâmica regional', count: 6 },
    { name: 'Riscos ambientais', count: 5 },
    { name: 'Riscos digitais e tecnológicos', count: 4 },
    { name: 'Outros', count: 2 },
  ]

  // 5. Impacto Potencial Donut Data
  const impactData = [
    { name: 'Crítico', value: 2, color: '#ef4444' },
    { name: 'Alto', value: 3, color: '#f97316' },
    { name: 'Curto prazo', value: 4, color: '#eab308' },
    { name: 'Imediato', value: 2, color: '#10b981' },
    { name: 'Não avaliado', value: 0, color: '#94a3b8' },
  ]

  // 6. Principais Riscos e Ameaças
  const risksAndThreats = [
    { name: 'Instabilidade social', count: 8 },
    { name: 'Conflitos e violência armada', count: 6 },
    { name: 'Criminalidade organizada', count: 6 },
    { name: 'Riscos a infra-estruturas críticas', count: 7 },
    { name: 'Riscos ambientais e desastres', count: 5 },
    { name: 'Fronteiras e fluxos transnacionais', count: 5 },
    { name: 'Riscos digitais e cibersegurança', count: 4 },
    { name: 'Outros', count: 2 },
  ]

  return (
    <div className="space-y-4">
      {/* ── HEADER INFOGRÁFICO INSTITUCIONAL (FIEL À IMAGEM 4) ─────────────────── */}
      <div className="bg-[#0b213f] text-white p-5 rounded-2xl border border-[#1b395b] shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          {/* Left: Identificação UTIP & Módulo 1 */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#163A5F] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
              <Globe2 size={32} className="text-[#C6A45C]" />
            </div>
            <div className="border-l border-white/20 pl-4">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#C6A45C]">
                MÓDULO 1 | INTELIGÊNCIA ESTRATÉGICA
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
                RELATÓRIO INFOGRÁFICO
              </h1>
              <div className="text-[10px] text-sky-300 font-bold tracking-widest uppercase">
                RECOLHA • ANÁLISE • CENÁRIOS • APOIO À DECISÃO
              </div>
            </div>
          </div>

          {/* Right: Lema Moçambicano & Acções */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="text-right hidden xl:block pr-3 border-r border-white/10">
              <div className="text-[10px] text-[#C6A45C] font-bold uppercase tracking-wider">
                POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE
              </div>
              <div className="text-[9px] text-slate-300">
                INFORMAÇÃO ESTRATÉGICA PARA UMA MOÇAMBIQUE MAIS SEGURA
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenModal('strategic')}
                className="px-3.5 py-1.5 bg-[#245B8F] hover:bg-[#1a446c] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
              >
                <Plus size={14} /> Novo Registo
              </button>
              <button
                onClick={() => exportStrategicPDF(records, '2026-09')}
                className="px-3.5 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] text-xs font-bold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
              >
                <Download size={14} /> Exportar PDF
              </button>
              <button
                onClick={() => exportXLSX(records, 'UTIP_Modulo1_Estrategica.xlsx')}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition cursor-pointer"
              >
                <FileSpreadsheet size={14} /> Excel
              </button>
            </div>
          </div>
        </div>

        {/* 4 Blocos de Metadados Oficiais */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
          <div className="bg-[#07172b] p-2.5 rounded-xl border border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-900/50 flex items-center justify-center text-sky-400 shrink-0">
              <Calendar size={16} />
            </div>
            <div>
              <div className="text-[9.5px] text-slate-400 uppercase font-bold tracking-wider">Período de Referência</div>
              <div className="text-xs font-bold text-white">01 – 30 de Setembro de 2026</div>
            </div>
          </div>

          <div className="bg-[#07172b] p-2.5 rounded-xl border border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-900/50 flex items-center justify-center text-indigo-400 shrink-0">
              <MapPin size={16} />
            </div>
            <div>
              <div className="text-[9.5px] text-slate-400 uppercase font-bold tracking-wider">Âmbito Territorial</div>
              <div className="text-xs font-bold text-white">Nacional | 11 Províncias</div>
            </div>
          </div>

          <div className="bg-[#07172b] p-2.5 rounded-xl border border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
              <FileText size={16} />
            </div>
            <div>
              <div className="text-[9.5px] text-slate-400 uppercase font-bold tracking-wider">Fonte</div>
              <div className="text-xs font-bold text-white truncate">Questionário UTIP — Mód. 1</div>
            </div>
          </div>

          <div className="bg-[#07172b] p-2.5 rounded-xl border border-white/5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-900/40 flex items-center justify-center text-[#C6A45C] shrink-0">
              <BarChart3 size={16} />
            </div>
            <div>
              <div className="text-[9.5px] text-slate-400 uppercase font-bold tracking-wider">Registos Analisados</div>
              <div className="text-xs font-bold text-[#C6A45C]">{totalCount} registos (11 províncias)</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BARRA DE ABAS DE VISUALIZAÇÃO ───────────────────────────────────────── */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('infographic')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'infographic'
                ? 'bg-[#163A5F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers size={14} />
            <span>Painel Infográfico Completo (9 Secções)</span>
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'records'
                ? 'bg-[#163A5F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardList size={14} />
            <span>Gestão Operacional de Registos ({records.length})</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-semibold hidden md:block">
          Classificação Estratégica Nacional · UTIP 2026
        </div>
      </div>

      {/* ── PAINEL INFOGRÁFICO DE 9 SECÇÕES (FIEL À IMAGEM 4) ───────────────────── */}
      {activeTab === 'infographic' && (
        <div className="space-y-4">
          {/* ══ LINHA 1: SECÇÕES 1, 2, 3 ═══════════════════════════════════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 1. VISÃO GERAL (5 cols) */}
            <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase flex items-center justify-between">
                    <span>1. VISÃO GERAL — MAPA DE MOÇAMBIQUE (11 PROVÍNCIAS)</span>
                    <span className="text-[10px] font-bold text-[#C6A45C]">🇲🇿 PRM · UTIP</span>
                  </div>
                  <p className="text-[10.5px] text-slate-500 leading-snug">
                    Cartografia estratégica e síntese da situação de segurança pública nas 11 províncias de Moçambique.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-7">
                    <MozambiqueMap
                      selectedProvince={filterProv}
                      onSelectProvince={(p) => setFilterProv(p || '')}
                      theme="light"
                      height={240}
                    />
                  </div>

                  {/* Badges stack da Imagem 4 */}
                  <div className="sm:col-span-5 space-y-2">
                    <div className="p-2.5 rounded-xl bg-[#163A5F] text-white text-center">
                      <div className="text-lg font-black">{coveredProvinces}</div>
                      <div className="text-[9.5px] text-slate-200 font-semibold">Províncias analisadas</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#C6A45C]/20 border border-[#C6A45C]/40 text-center">
                      <div className="text-base font-black text-[#856722]">{totalCount}</div>
                      <div className="text-[9.5px] text-[#856722] font-bold">Registos recebidos</div>
                    </div>
                    <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-center">
                      <div className="text-base font-black text-[#1d64c2]">{validatedCount}</div>
                      <div className="text-[9.5px] text-blue-800 font-semibold">Registos validados</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-center">
                      <div className="text-base font-black text-slate-700">{inAnalysisCount}</div>
                      <div className="text-[9.5px] text-slate-600 font-semibold">Em análise</div>
                    </div>
                    <div className="p-2 rounded-xl bg-red-600 text-white text-center shadow-xs">
                      <div className="text-base font-black">3</div>
                      <div className="text-[9.5px] font-bold uppercase tracking-wider">Alertas estratégicos</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Clique numa província no mapa para filtrar</span>
                <span className="text-[#163A5F] font-bold">{totalCount} recolhas</span>
              </div>
            </div>

            {/* 2. TENDÊNCIA GERAL DA SITUAÇÃO (3 cols) */}
            <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">2. TENDÊNCIA GERAL DA SITUAÇÃO</div>
                  <p className="text-[10px] text-slate-500">Comparação com o período anterior.</p>
                </div>

                <div className="h-44 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trendData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {trendData.map((entry, index) => (
                          <Cell key={`trend-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Total Províncias</span>
                    <span className="text-base font-black text-slate-800">11</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  {trendData.map((t) => (
                    <div key={t.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }}></span>
                        <span className="text-slate-600 text-[11px]">{t.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 text-xs">{t.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100">
                Avaliação comparativa de segurança
              </div>
            </div>

            {/* 3. NÍVEL DE RISCO ESTRATÉGICO (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">3. NÍVEL DE RISCO ESTRATÉGICO</div>
                  <p className="text-[10px] text-slate-500">Classificação do risco predominante por província.</p>
                </div>

                {/* 11 Províncias com barras empilhadas */}
                <div className="space-y-1.5 text-xs">
                  {provincialRiskBars.map((p) => (
                    <div key={p.name} className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-semibold text-slate-700 w-28 truncate">{p.name}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden flex">
                        {p.baixo > 0 && <div style={{ width: `${p.baixo}%` }} className="bg-emerald-500 h-full"></div>}
                        {p.moderado > 0 && <div style={{ width: `${p.moderado}%` }} className="bg-amber-400 h-full"></div>}
                        {p.alto > 0 && <div style={{ width: `${p.alto}%` }} className="bg-orange-500 h-full"></div>}
                        {p.critico > 0 && <div style={{ width: `${p.critico}%` }} className="bg-red-600 h-full"></div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legenda de Nível de Risco */}
              <div className="flex flex-wrap items-center justify-between text-[9.5px] text-slate-600 pt-2 border-t border-slate-100 mt-2">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Baixo</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Moderado</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span> Alto</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-600"></span> Crítico</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300"></span> Não avaliado</span>
              </div>
            </div>
          </div>

          {/* ══ LINHA 2: SECÇÕES 4 & 5 ═════════════════════════════════════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 4. PRINCIPAIS TEMAS ESTRATÉGICOS (7 cols) */}
            <div className="lg:col-span-7 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">4. PRINCIPAIS TEMAS ESTRATÉGICOS</div>
                  <p className="text-[10px] text-slate-500">Número de províncias que reportaram cada tema.</p>
                </div>

                <div className="space-y-2">
                  {strategicThemes.map((th) => (
                    <div key={th.name} className="flex items-center justify-between text-xs gap-3">
                      <span className="text-slate-700 font-medium text-[11px] truncate w-60">{th.name}</span>
                      <div className="flex-1 h-3.5 bg-slate-100 rounded-md overflow-hidden">
                        <div
                          className="h-full bg-[#163A5F] rounded-md transition-all duration-500"
                          style={{ width: `${(th.count / 10) * 100}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-slate-800 text-xs w-5 text-right">{th.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Temas prioritários identificados nas 11 províncias de Moçambique
              </div>
            </div>

            {/* 5. IMPACTO POTENCIAL (5 cols) */}
            <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">5. IMPACTO POTENCIAL</div>
                  <p className="text-[10px] text-slate-500">Perspectiva do período de maior relevância.</p>
                </div>

                <div className="h-44 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={impactData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {impactData.map((entry, index) => (
                          <Cell key={`impact-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Total Províncias</span>
                    <span className="text-base font-black text-slate-800">11</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                  {impactData.map((imp) => (
                    <div key={imp.name} className="flex items-center justify-between p-1 bg-slate-50 rounded">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: imp.color }}></span>
                        <span className="text-[11px] text-slate-700 truncate">{imp.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 text-xs">{imp.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Horizonte temporal de repercussão na segurança pública
              </div>
            </div>
          </div>

          {/* ══ LINHA 3: SECÇÕES 6, 7, 8 ═══════════════════════════════════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 6. PRINCIPAIS RISCOS E AMEAÇAS (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">6. PRINCIPAIS RISCOS E AMEAÇAS</div>
                  <p className="text-[10px] text-slate-500">Categorias mais referidas pelos respondentes.</p>
                </div>

                <div className="space-y-2">
                  {risksAndThreats.map((rt) => (
                    <div key={rt.name} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-700 font-medium text-[10.5px] truncate w-48">{rt.name}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-[#1d64c2] rounded"
                          style={{ width: `${(rt.count / 10) * 100}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-slate-800 text-xs w-4 text-right">{rt.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Ameaças prioritárias de segurança
              </div>
            </div>

            {/* 7. CENÁRIOS PROSPECTIVOS (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">7. CENÁRIOS PROSPECTIVOS</div>
                  <p className="text-[10px] text-slate-500">Síntese dos cenários para o próximo período.</p>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <div className="font-black text-emerald-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <span>↗</span> CENÁRIO MAIS PROVÁVEL
                    </div>
                    <p className="text-[11px] text-emerald-950 mt-1 leading-snug">
                      Estabilidade relativa, com persistência de focos de insegurança em áreas específicas.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                    <div className="font-black text-amber-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <span>⚡</span> CENÁRIO ALTERNATIVO
                    </div>
                    <p className="text-[11px] text-amber-950 mt-1 leading-snug">
                      Agravamento da situação em zonas de conflito e aumento da criminalidade transnacional.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                    <div className="font-black text-rose-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <span>⚠</span> PRINCIPAIS INCERTEZAS
                    </div>
                    <p className="text-[11px] text-rose-950 mt-1 leading-snug">
                      Evolução da situação regional, impacto de eventos climáticos e capacidade de resposta institucional.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Projecção prospectiva para tomada de decisão
              </div>
            </div>

            {/* 8. RECOMENDAÇÕES ESTRATÉGICAS (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">8. RECOMENDAÇÕES ESTRATÉGICAS</div>
                  <p className="text-[10px] text-slate-500">Medidas propostas com base na análise dos dados.</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50">
                    <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                    <span className="text-[11px] text-slate-800">Reforçar o monitoramento e acompanhamento das províncias com risco elevado ou crítico.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50">
                    <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                    <span className="text-[11px] text-slate-800">Integrar e validar informação de múltiplas fontes para apoio à decisão.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50">
                    <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                    <span className="text-[11px] text-slate-800">Fortalecer a coordenação interinstitucional com forças no terreno.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50">
                    <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-bold text-xs shrink-0">4</span>
                    <span className="text-[11px] text-slate-800">Melhorar a capacidade de antecipação e gestão de riscos emergentes.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50">
                    <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-bold text-xs shrink-0">5</span>
                    <span className="text-[11px] text-slate-800">Promover o uso de tecnologia e análise de dados para produção de inteligência.</span>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Directrizes de actuação operacional e institucional
              </div>
            </div>
          </div>

          {/* ══ LINHA 4: SECÇÃO 9 (PRODUTOS ESPERADOS DO MÓDULO 1) ═════════════════ */}
          <div className="bg-[#0b213f] text-white p-4 rounded-2xl border border-[#1b395b] shadow-xs">
            <div className="text-xs font-black text-[#C6A45C] uppercase tracking-wider mb-3">
              9. PRODUTOS ESPERADOS DO MÓDULO 1
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="bg-[#102d54] p-3 rounded-xl border border-white/5 flex items-center gap-3 hover:bg-[#163d70] transition">
                <FileText size={20} className="text-sky-400 shrink-0" />
                <span className="text-xs font-bold text-white">Relatório estratégico</span>
              </div>
              <div className="bg-[#102d54] p-3 rounded-xl border border-white/5 flex items-center gap-3 hover:bg-[#163d70] transition">
                <Bell size={20} className="text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-white">Alerta estratégico</span>
              </div>
              <div className="bg-[#102d54] p-3 rounded-xl border border-white/5 flex items-center gap-3 hover:bg-[#163d70] transition">
                <BarChart3 size={20} className="text-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-white">Mapa de tendências</span>
              </div>
              <div className="bg-[#102d54] p-3 rounded-xl border border-white/5 flex items-center gap-3 hover:bg-[#163d70] transition">
                <Network size={20} className="text-purple-400 shrink-0" />
                <span className="text-xs font-bold text-white">Análise de cenários</span>
              </div>
              <div className="bg-[#102d54] p-3 rounded-xl border border-white/5 flex items-center gap-3 hover:bg-[#163d70] transition">
                <ClipboardList size={20} className="text-[#C6A45C] shrink-0" />
                <span className="text-xs font-bold text-white">Recomendações para decisão</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TABELA DE GESTÃO DE REGISTOS DO MÓDULO 1 ────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Barra de Filtros e Pesquisa */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 max-w-sm relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por código, província, categoria..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterProv}
              onChange={(e) => setFilterProv(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
            >
              <option value="">Todas as Províncias</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
            >
              <option value="">Todas as Categorias</option>
              {STRATEGIC_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
            >
              <option value="">Todos os Estados</option>
              {VALIDATION_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {(search || filterProv || filterCat || filterStatus) && (
              <button
                onClick={() => {
                  setSearch('')
                  setFilterProv('')
                  setFilterCat('')
                  setFilterStatus('')
                }}
                className="px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-semibold cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Tabela de Dados */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#163A5F] text-white uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="px-3.5 py-2.5">Código</th>
                <th className="px-3.5 py-2.5">Província</th>
                <th className="px-3.5 py-2.5">Categoria</th>
                <th className="px-3.5 py-2.5">Indicador Chave</th>
                <th className="px-3.5 py-2.5">Risco</th>
                <th className="px-3.5 py-2.5">Estado</th>
                <th className="px-3.5 py-2.5 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-slate-400">
                    Nenhum registo estratégico encontrado para os critérios seleccionados.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="px-3.5 py-2.5 font-medium text-slate-800">{item.province}</td>
                    <td className="px-3.5 py-2.5 text-slate-600 truncate max-w-xs">{item.category}</td>
                    <td className="px-3.5 py-2.5 font-semibold text-slate-700">{item.indicator || 'N/A'}</td>
                    <td className="px-3.5 py-2.5">
                      <PriorityBadge priority={item.priority || 'Média'} />
                    </td>
                    <td className="px-3.5 py-2.5">
                      <ValidationBadge status={item.status} />
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewDetail(item)}
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                          title="Ver Detalhes"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => onEditRecord('strategic', item)}
                          className="p-1 rounded hover:bg-blue-100 text-[#245B8F] cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        {item.status !== 'Validado' && (
                          <button
                            onClick={() => onUpdateStatus('strategic', item.id, 'Validado')}
                            className="p-1 rounded hover:bg-emerald-100 text-emerald-600 cursor-pointer"
                            title="Validar"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (window.confirm(`Tem a certeza que deseja eliminar o registo ${item.code}?`)) {
                              onDeleteRecord('strategic', item.id)
                            }
                          }}
                          className="p-1 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes de Registo Estratégico */}
      {viewDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="bg-[#163A5F] text-white p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                  Módulo 1 · Registo Estratégico
                </div>
                <h3 className="text-base font-bold">{viewDetail.code}</h3>
              </div>
              <button
                onClick={() => setViewDetail(null)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-slate-400">Província:</span>
                  <div className="font-bold text-slate-800 text-sm">{viewDetail.province}</div>
                </div>
                <div>
                  <span className="text-slate-400">Categoria:</span>
                  <div className="font-bold text-slate-800 text-sm">{viewDetail.category}</div>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-semibold">Descrição / Análise Estratégica:</span>
                <p className="mt-1 text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {viewDetail.description || 'Sem descrição detalhada registada.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 text-[10px]">Indicador:</span>
                  <div className="font-bold text-slate-800">{viewDetail.indicator || 'N/A'}</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 text-[10px]">Nível de Risco:</span>
                  <div className="font-bold text-slate-800">{viewDetail.priority || 'Média'}</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-400 text-[10px]">Estado:</span>
                  <div className="font-bold text-slate-800">{viewDetail.status}</div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setViewDetail(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Fechar
                </button>
                {viewDetail.status !== 'Validado' && (
                  <button
                    onClick={() => {
                      onUpdateStatus('strategic', viewDetail.id, 'Validado')
                      setViewDetail(null)
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 size={14} /> Validar Registo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}