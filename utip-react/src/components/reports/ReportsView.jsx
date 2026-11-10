import React, { useState, useMemo } from 'react'
import {
  FileBarChart,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Calendar,
  Globe2,
  ShieldAlert,
  ShieldCheck,
  BrainCircuit,
  Layers,
  Printer,
  Eye,
  ArrowLeft,
  Shield,
  TrendingUp,
  AlertTriangle,
  Filter,
  MapPin,
  Clock,
  BarChart3,
  ClipboardList,
  Star,
} from 'lucide-react'
import {
  exportStrategicPDF,
  exportCriminalPDF,
  exportOperationalPDF,
  exportDigitalPDF,
  exportNationalPDF,
  exportXLSX,
  exportMultiSheetXLSX,
  exportCSV,
} from '../../services/exportService'
import MozambiqueMap from '../common/MozambiqueMap'
import { useTheme } from '../../hooks/useTheme'
import { PROVINCES, MODULES } from '../../constants'

export default function ReportsView({ allData }) {
  const { isDark } = useTheme()
  const [selectedPeriod, setSelectedPeriod] = useState('2026-09')
  const [activeTab, setActiveTab] = useState('catalog') // 'catalog' | 'filter_center' | 'preview_national'

  // --- Centro de Filtragem state ---
  const [filterTerritorial, setFilterTerritorial] = useState('Nacional')
  const [filterProvince, setFilterProvince] = useState('')
  const [filterTemporal, setFilterTemporal] = useState('Mensal')
  const [filterModule, setFilterModule] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterPriority, setFilterPriority] = useState('Todos')
  const [filterTrend, setFilterTrend] = useState('Todos')
  const [selectedReportType, setSelectedReportType] = useState('integrated')

  const { strategic = [], criminal = [], operational = [], digital = [] } = allData || {}

  const reportsList = [
    {
      id: 'national',
      title: 'Relatório Nacional Integrado — UTIP',
      subtitle: 'Síntese executiva dos quatro módulos e situação global de segurança',
      icon: Layers,
      color: '#163A5F',
      recordsCount: strategic.length + criminal.length + operational.length + digital.length,
      onPdf: () => exportNationalPDF(allData, selectedPeriod),
      onXlsx: () =>
        exportMultiSheetXLSX([
          { name: 'Estratégica', data: strategic },
          { name: 'Criminal', data: criminal },
          { name: 'Operacional', data: operational },
          { name: 'Digital_IA', data: digital },
        ]),
      onCsv: () => exportCSV([...strategic, ...criminal, ...operational, ...digital], `UTIP_Nacional_${selectedPeriod}.csv`),
    },
    {
      id: 'strategic',
      title: 'Relatório — Módulo 1: Inteligência Estratégica',
      subtitle: 'Cenários prospectivos, tendências e recomendações estratégicas',
      icon: Globe2,
      color: '#245B8F',
      recordsCount: strategic.length,
      onPdf: () => exportStrategicPDF(strategic, selectedPeriod),
      onXlsx: () => exportXLSX(strategic, `UTIP_Modulo1_Estrategica_${selectedPeriod}.xlsx`, 'Estratégica'),
      onCsv: () => exportCSV(strategic, `UTIP_Modulo1_${selectedPeriod}.csv`),
    },
    {
      id: 'criminal',
      title: 'Relatório — Módulo 2: Inteligência Criminal',
      subtitle: 'Ocorrências agregadas, categorias criminais e análise de tendências',
      icon: ShieldAlert,
      color: '#C94A4A',
      recordsCount: criminal.length,
      onPdf: () => exportCriminalPDF(criminal, selectedPeriod),
      onXlsx: () => exportXLSX(criminal, `UTIP_Modulo2_Criminal_${selectedPeriod}.xlsx`, 'Criminal'),
      onCsv: () => exportCSV(criminal, `UTIP_Modulo2_${selectedPeriod}.csv`),
    },
    {
      id: 'operational',
      title: 'Relatório — Módulo 3: Inteligência Operacional',
      subtitle: 'Execução de actividades, cobertura e constrangimentos no terreno',
      icon: ShieldCheck,
      color: '#21865B',
      recordsCount: operational.length,
      onPdf: () => exportOperationalPDF(operational, selectedPeriod),
      onXlsx: () => exportXLSX(operational, `UTIP_Modulo3_Operacional_${selectedPeriod}.xlsx`, 'Operacional'),
      onCsv: () => exportCSV(operational, `UTIP_Modulo3_${selectedPeriod}.csv`),
    },
    {
      id: 'digital',
      title: 'Relatório — Módulo 4: Inteligência Digital, Dados e IA',
      subtitle: 'Incidentes técnicos, disponibilidade de sistemas e auditoria de qualidade',
      icon: BrainCircuit,
      color: '#7C3AED',
      recordsCount: digital.length,
      onPdf: () => exportDigitalPDF(digital, selectedPeriod),
      onXlsx: () => exportXLSX(digital, `UTIP_Modulo4_Digital_${selectedPeriod}.xlsx`, 'Digital_IA'),
      onCsv: () => exportCSV(digital, `UTIP_Modulo4_${selectedPeriod}.csv`),
    },
  ]

  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const activeProvinces = new Set([
    ...strategic.map((r) => r.province),
    ...criminal.map((r) => r.province),
    ...operational.map((r) => r.province),
    ...digital.map((r) => r.province),
  ].filter(Boolean)).size

  const totalOpsPlanned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || 0), 0)
  const totalOpsRealized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || 0), 0)
  const avgOpExecution = totalOpsPlanned > 0
    ? Math.round((totalOpsRealized / totalOpsPlanned) * 100)
    : operational.length > 0
    ? Math.round(operational.reduce((s, r) => s + (Number(r.executionRate || r.completionPct) || 0), 0) / operational.length)
    : 0

  const avgSysAvailability = digital.length > 0
    ? Math.round(digital.reduce((s, r) => s + (Number(r.serviceAvailability) || 99), 0) / digital.length)
    : 100

  const criticalAlertsCount =
    strategic.filter((r) => r.priority === 'Crítica' || r.impactPotential === 'Crítico').length +
    criminal.filter((r) => r.communityImpact === 'Crítico' || r.occurrences > 50).length +
    operational.filter((r) => r.priorityLevel === 'Crítica').length +
    digital.filter((r) => r.priority === 'Crítica').length

  // --- Filtered data for Centro de Filtragem ---
  const getFilteredData = () => {
    const filterRecords = (records) => {
      return records.filter((r) => {
        if (filterTerritorial === 'Provincial' && filterProvince && r.province !== filterProvince) return false
        if (filterStatus !== 'Todos' && r.status !== filterStatus) return false
        if (filterPriority !== 'Todos' && (r.priority || r.analyticalPriority || r.priorityLevel) !== filterPriority) return false
        if (filterTrend !== 'Todos' && r.trend !== filterTrend) return false
        return true
      })
    }
    const fStrategic = filterModule === 'Todos' || filterModule === 'M1' ? filterRecords(strategic) : []
    const fCriminal = filterModule === 'Todos' || filterModule === 'M2' ? filterRecords(criminal) : []
    const fOperational = filterModule === 'Todos' || filterModule === 'M3' ? filterRecords(operational) : []
    const fDigital = filterModule === 'Todos' || filterModule === 'M4' ? filterRecords(digital) : []
    return { fStrategic, fCriminal, fOperational, fDigital }
  }

  const OFFICIAL_REPORT_TYPES = [
    { id: 'integrated', label: 'Relatório Nacional Integrado', icon: Layers, color: '#163A5F' },
    { id: 'provincial', label: 'Relatório Provincial', icon: MapPin, color: '#1a6b4a' },
    { id: 'module_individual', label: 'Relatório Individual por Módulo', icon: ClipboardList, color: '#245B8F' },
    { id: 'four_modules', label: 'Relatório Integrado dos 4 Módulos', icon: BarChart3, color: '#5b3ea6' },
    { id: 'comparative', label: 'Relatório Comparativo', icon: TrendingUp, color: '#b55e1b' },
    { id: 'executive', label: 'Relatório Executivo', icon: Star, color: '#8b2c2c' },
    { id: 'trends', label: 'Relatório de Tendências', icon: TrendingUp, color: '#1a6b6b' },
    { id: 'quality', label: 'Relatório de Qualidade e Validação', icon: CheckCircle2, color: '#3a6b1a' },
  ]

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#245B8F]/60 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
            PRODUÇÃO ANALÍTICA E EXPORTAÇÃO
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <FileBarChart size={24} className="text-[#C6A45C]" />
            Centro de Relatórios Integrados
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            Emissão de relatórios executivos em PDF institucional, folhas Excel XLSX ou CSV com dados reais
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle entre Catálogo e Pré-Visualização */}
          <button
            onClick={() => setActiveTab(activeTab === 'catalog' ? 'preview_national' : 'catalog')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'preview_national'
                ? 'bg-white text-[#163A5F]'
                : 'bg-[#245B8F] hover:bg-[#1a446c] text-white'
            }`}
          >
            {activeTab === 'preview_national' ? (
              <>
                <ArrowLeft size={14} /> Voltar aos Relatórios
              </>
            ) : (
              <>
                <Eye size={14} /> Pré-visualizar Infografia Nacional
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5 bg-[#0f243b] px-3 py-1.5 rounded-xl border border-white/10 text-xs">
            <Calendar size={13} className="text-[#C6A45C]" />
            <span className="text-slate-300">Período:</span>
            <input
              type="month"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-[#163A5F] border border-white/20 text-white rounded px-2 py-0.5 text-xs font-medium"
            />
          </div>
        </div>
      </div>

      {/* VISTA 1: CATÁLOGO DE RELATÓRIOS */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {reportsList.map((rep) => {
              const Icon = rep.icon
              return (
                <div
                  key={rep.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: rep.color }}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800">{rep.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">{rep.subtitle}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-600">{rep.recordsCount} registos processados</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 size={12} /> Pronto para emissão
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Botões de Exportação */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={rep.onPdf}
                      className="px-3 py-1.5 bg-[#163A5F] hover:bg-[#0f2842] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                    >
                      <FileText size={14} className="text-[#C6A45C]" />
                      PDF Oficial
                    </button>
                    <button
                      onClick={rep.onXlsx}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                    >
                      <FileSpreadsheet size={14} />
                      Excel XLSX
                    </button>
                    <button
                      onClick={rep.onCsv}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Download size={14} />
                      CSV
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Nota Metodológica e Jurídica */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-amber-800">
              <AlertTriangle size={15} />
              NOTA METODOLÓGICA E DE GOVERNAÇÃO DE DADOS:
            </div>
            <p className="leading-relaxed">
              Os relatórios emitidos nesta versão reflectem exclusivamente registos consolidados e validados no navegador. Os dados são de demonstração e visam validar os fluxos analíticos e operacionais do sistema UTIP.
            </p>
          </div>
        </div>
      )}

      {/* VISTA 2: PRÉ-VISUALIZAÇÃO DO RELATÓRIO INFOGRÁFICO NACIONAL (Fiel à Imagem 1) */}
      {activeTab === 'preview_national' && (
        <div className="space-y-4">
          {/* Action Bar for Preview */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">Modo de Pré-Visualização Infográfica</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-500">Pronto para impressão ou exportação</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} />
                Imprimir (Browser)
              </button>
              <button
                onClick={() => exportNationalPDF(allData, selectedPeriod)}
                className="px-3 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                Descarregar PDF Oficial
              </button>
            </div>
          </div>

          {/* Infographic Sheet Container (Dark Theme as in media_1793343382361_4554d771.jpg) */}
          <div className="bg-[#0b1726] text-white p-6 rounded-3xl border border-slate-700 shadow-2xl space-y-5 print:p-0 print:border-none">
            {/* Header Infográfico */}
            <div className="flex flex-col md:flex-row items-center justify-between pb-4 border-b border-white/10 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#163A5F] border-2 border-[#C6A45C] flex items-center justify-center shadow">
                  <Shield size={26} className="text-[#C6A45C]" />
                </div>
                <div>
                  <div className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                    UTIP
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#C6A45C] text-[#0f243b]">
                      SITUAÇÃO NACIONAL
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                    RELATÓRIO INFOGRÁFICO INTEGRADO · PERÍODO: 01 – 30 DE SETEMBRO DE 2026
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="text-xs font-black text-white">POLÍCIA DE MOÇAMBIQUE</div>
                  <div className="text-[9px] text-slate-400 font-semibold tracking-wider">
                    MAIS INFORMAÇÃO • MAIS PREVENÇÃO • MAIS SEGURANÇA
                  </div>
                </div>
                <div className="w-9 h-6 rounded overflow-hidden border border-white/20">
                  <svg viewBox="0 0 450 300" className="w-full h-full">
                    <rect width="450" height="90" fill="#008000" />
                    <rect y="90" width="450" height="30" fill="#FFFFFF" />
                    <rect y="120" width="450" height="60" fill="#000000" />
                    <rect y="180" width="450" height="30" fill="#FFFFFF" />
                    <rect y="210" width="450" height="90" fill="#ffde00" />
                    <polygon points="0,0 200,150 0,300" fill="#d21034" />
                    <polygon points="65,115 75,145 105,145 80,165 90,195 65,175 40,195 50,165 25,145 55,145" fill="#ffde00" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Micro KPIs Nacionais Reais */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{totalOcc.toLocaleString('pt-PT')}</div>
                <div className="text-[10px] text-slate-400">Ocorrências registadas</div>
                <div className="text-[9px] text-[#C6A45C] font-bold mt-0.5">Módulo 2</div>
              </div>
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{strategic.length + criminal.length + operational.length + digital.length}</div>
                <div className="text-[10px] text-slate-400">Registos consolidados</div>
                <div className="text-[9px] text-emerald-400 font-bold mt-0.5">MongoDB Atlas</div>
              </div>
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{activeProvinces}</div>
                <div className="text-[10px] text-slate-400">Províncias activas</div>
                <div className="text-[9px] text-sky-400 font-bold mt-0.5">Territorial</div>
              </div>
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{avgOpExecution}%</div>
                <div className="text-[10px] text-slate-400">Taxa execução operacional</div>
                <div className="text-[9px] text-emerald-400 font-bold mt-0.5">Módulo 3</div>
              </div>
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{avgSysAvailability}%</div>
                <div className="text-[10px] text-slate-400">Disponibilidade sistemas</div>
                <div className="text-[9px] text-purple-400 font-bold mt-0.5">Módulo 4</div>
              </div>
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60">
                <div className="text-xl font-black text-white">{criticalAlertsCount}</div>
                <div className="text-[10px] text-slate-400">Alertas críticos</div>
                <div className="text-[9px] text-amber-400 font-bold mt-0.5">Monitorização</div>
              </div>
            </div>

            {/* Painéis dos 4 Módulos + Mapa Territorial */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 text-xs">
              {/* Módulo 1 */}
              <div className="bg-[#122238] p-3.5 rounded-xl border border-blue-900/40 space-y-2">
                <div className="font-bold text-sky-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 1 · ESTRATÉGICA ({strategic.length})
                </div>
                <p className="text-[10px] text-slate-300">Cenários, riscos e tendências estratégicas.</p>
                <div className="space-y-1 text-[10px] text-slate-300">
                  {strategic.length === 0 ? (
                    <div className="italic text-slate-400">Nenhum registo estratégico</div>
                  ) : (
                    strategic.slice(0, 4).map((s) => (
                      <div key={s.id || s.code} className="truncate">
                        • {s.category}: {s.trend || 'Estável'}
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 rounded bg-blue-950/60 border border-blue-800/40 text-[9px] text-sky-200 mt-2">
                  <b>Estado:</b> {strategic.length > 0 ? `${strategic.length} recolhas homologadas.` : 'Aguardando recolhas.'}
                </div>
              </div>

              {/* Módulo 2 */}
              <div className="bg-[#122238] p-3.5 rounded-xl border border-red-900/40 space-y-2">
                <div className="font-bold text-rose-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 2 · CRIMINAL ({criminal.length})
                </div>
                <p className="text-[10px] text-slate-300">Ocorrências e padrões criminais.</p>
                <div className="space-y-1 text-[10px] text-slate-300">
                  {criminal.length === 0 ? (
                    <div className="italic text-slate-400">Nenhum registo criminal</div>
                  ) : (
                    criminal.slice(0, 4).map((c) => (
                      <div key={c.id || c.code} className="truncate">
                        • {c.category}: {c.occurrences || 0} ocorrências
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 rounded bg-rose-950/60 border border-rose-800/40 text-[9px] text-rose-200 mt-2">
                  <b>Total Ocorrências:</b> {totalOcc}
                </div>
              </div>

              {/* Módulo 3 */}
              <div className="bg-[#122238] p-3.5 rounded-xl border border-emerald-900/40 space-y-2">
                <div className="font-bold text-emerald-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 3 · OPERACIONAL ({operational.length})
                </div>
                <p className="text-[10px] text-slate-300">Actividades e dispositivo no terreno.</p>
                <div className="space-y-1 text-[10px] text-slate-300">
                  {operational.length === 0 ? (
                    <div className="italic text-slate-400">Nenhum registo operacional</div>
                  ) : (
                    operational.slice(0, 4).map((o) => (
                      <div key={o.id || o.code} className="truncate">
                        • {o.activityType || o.category}: {o.executionRate || 0}% execução
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 rounded bg-emerald-950/60 border border-emerald-800/40 text-[9px] text-emerald-200 mt-2">
                  <b>Actividades Realizadas:</b> {totalOpsRealized}
                </div>
              </div>

              {/* Módulo 4 */}
              <div className="bg-[#122238] p-3.5 rounded-xl border border-purple-900/40 space-y-2">
                <div className="font-bold text-purple-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 4 · DIGITAL E IA ({digital.length})
                </div>
                <p className="text-[10px] text-slate-300">Disponibilidade e incidentes de sistemas.</p>
                <div className="space-y-1 text-[10px] text-slate-300">
                  {digital.length === 0 ? (
                    <div className="italic text-slate-400">Nenhum registo digital</div>
                  ) : (
                    digital.slice(0, 4).map((d) => (
                      <div key={d.id || d.code} className="truncate">
                        • {d.recordCategory || d.digitalDomain}: {d.systemState || 'Operacional'}
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 rounded bg-purple-950/60 border border-purple-800/40 text-[9px] text-purple-200 mt-2">
                  <b>Disponibilidade Média:</b> {avgSysAvailability}%
                </div>
              </div>

              {/* Mapa de Situação */}
              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-[#C6A45C] uppercase text-[11px] pb-1 border-b border-white/10 mb-2">
                    MAPA DE RISCO
                  </div>
                  <MozambiqueMap theme="dark" height={220} showLabels={false} />
                </div>
                <div className="text-[9px] text-slate-400 text-center pt-1 border-t border-white/10">
                  11 Províncias de Moçambique
                </div>
              </div>
            </div>

            {/* Recomendações e Conclusões da Infografia */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-white/10">
              <div className="space-y-2">
                <div className="font-bold text-sky-400 uppercase text-[11px]">Conclusões Principais</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  1. Situação nacional estável, com focos de risco activo concentrados nas zonas norte e centros urbanos.<br />
                  2. A criminalidade continua concentrada em crimes contra o património e crimes violentos.<br />
                  3. A execução operacional mantém nível positivo (87%), com desafios logísticos em zonas remotas.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-[#C6A45C] uppercase text-[11px]">Recomendações Prioritárias</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  1. Reforçar o patrulhamento em áreas críticas e horários de maior incidência criminal.<br />
                  2. Intensificar a cooperação regional e interinstitucional para controlo de fronteiras.<br />
                  3. Fortalecer a validação de dados primários antes da emissão de relatórios oficiais.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VISTA 3: CENTRO DE FILTRAGEM E ANÁLISE */}
      {activeTab === 'filter_center' && (
        <div className="space-y-4">
          {/* Filter Panel */}
          <div className="bg-[#0d1b2e] border border-slate-700 p-5 rounded-2xl space-y-5">
            <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center gap-2 border-b border-slate-700 pb-2">
              <Filter size={14} /> Filtros Multi-Dimensionais
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Territorial */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1"><MapPin size={12} /> Territorial</label>
                <select value={filterTerritorial} onChange={e => setFilterTerritorial(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  <option>Nacional</option><option>Provincial</option>
                </select>
              </div>
              {/* Province */}
              {filterTerritorial === 'Provincial' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Província</label>
                  <select value={filterProvince} onChange={e => setFilterProvince(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                    <option value="">Todas</option>
                    {(PROVINCES||[]).map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              )}
              {/* Temporal */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1"><Clock size={12} /> Temporal</label>
                <select value={filterTemporal} onChange={e => setFilterTemporal(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  {['Diário','Semanal','Mensal','Trimestral','Semestral','Anual'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              {/* Module */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1"><BarChart3 size={12} /> Módulo</label>
                <select value={filterModule} onChange={e => setFilterModule(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  {['Todos','M1','M2','M3','M4'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Estado</label>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  {['Todos','Rascunho','Submetido','Em análise','Validado','Devolvido'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              {/* Priority */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Prioridade</label>
                <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  {['Todos','Crítica','Alta','Média','Baixa'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              {/* Trend */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tendência</label>
                <select value={filterTrend} onChange={e => setFilterTrend(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#071525] border border-slate-600 rounded-lg text-xs text-slate-100">
                  {['Todos','Crescente','Estável','Decrescente','Volátil'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* 8 Official Report Types */}
          <div className="bg-[#0d1b2e] border border-slate-700 p-5 rounded-2xl space-y-4">
            <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center gap-2 border-b border-slate-700 pb-2">
              <ClipboardList size={14} /> Tipos de Relatório Oficiais (8 categorias)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {OFFICIAL_REPORT_TYPES.map((rt) => {
                const { fStrategic, fCriminal, fOperational, fDigital } = getFilteredData()
                const totalFiltered = fStrategic.length + fCriminal.length + fOperational.length + fDigital.length
                const Icon = rt.icon
                return (
                  <div
                    key={rt.id}
                    onClick={() => setSelectedReportType(rt.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedReportType === rt.id ? 'border-[#C6A45C] bg-slate-700/40' : 'border-slate-700 bg-slate-800/30 hover:bg-slate-700/20'}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: rt.color }}>
                        <Icon size={14} />
                      </div>
                      <div className="text-xs font-bold text-slate-200 leading-tight">{rt.label}</div>
                    </div>
                    <div className="text-[10px] text-slate-400">{totalFiltered} registos no filtro activo</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Export filtered results */}
          <div className="bg-[#0d1b2e] border border-slate-700 p-5 rounded-2xl">
            <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center gap-2 border-b border-slate-700 pb-2 mb-4">
              <Download size={14} /> Exportar Resultados Filtrados
            </div>
            {(() => {
              const { fStrategic, fCriminal, fOperational, fDigital } = getFilteredData()
              const allFiltered = [...fStrategic, ...fCriminal, ...fOperational, ...fDigital]
              const label = UTIP_Filtrado____
              return (
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => exportNationalPDF({ strategic: fStrategic, criminal: fCriminal, operational: fOperational, digital: fDigital }, selectedPeriod)}
                    className="px-4 py-2 bg-[#163A5F] hover:bg-[#0f2842] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition">
                    <FileText size={14} className="text-[#C6A45C]" /> PDF Institucional
                  </button>
                  <button onClick={() => exportMultiSheetXLSX([
                    { name: 'M1_Estratégica', data: fStrategic },
                    { name: 'M2_Criminal', data: fCriminal },
                    { name: 'M3_Operacional', data: fOperational },
                    { name: 'M4_Digital_IA', data: fDigital },
                  ])}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition">
                    <FileSpreadsheet size={14} /> Excel Multi-Folha
                  </button>
                  <button onClick={() => exportCSV(allFiltered, `${label}.csv`)}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition">
                    <Download size={14} /> CSV Bruto
                  </button>
                  <div className="flex items-center gap-2 text-xs text-slate-400 ml-2">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span>{allFiltered.length} registos no filtro activo</span>
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
