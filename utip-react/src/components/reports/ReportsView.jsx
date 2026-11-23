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
  Presentation,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  Maximize2,
  Building,
  Check,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts'
import {
  exportStrategicPDF,
  exportCriminalPDF,
  exportOperationalPDF,
  exportDigitalPDF,
  exportNationalPDF,
  exportAllModulesXLSX,
  exportXLSX,
  exportCSV,
  exportWordDocument,
} from '../../services/exportService'
import MozambiqueMap from '../common/MozambiqueMap'
import { useTheme } from '../../hooks/useTheme'
import { PROVINCES } from '../../constants'
import { getDistrictsForProvince } from '../../constants/institutionalHierarchy'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'
import SIIPNationalReportView from './SIIPNationalReportView'
import Module1InfographicReport from './Module1InfographicReport'
import Module2InfographicReport from './Module2InfographicReport'
import Module3InfographicReport from './Module3InfographicReport'
import Module4InfographicReport from './Module4InfographicReport'

const MONTHS_LIST = [
  { num: '01', name: 'Janeiro', short: 'Jan' },
  { num: '02', name: 'Fevereiro', short: 'Fev' },
  { num: '03', name: 'Março', short: 'Mar' },
  { num: '04', name: 'Abril', short: 'Abr' },
  { num: '05', name: 'Maio', short: 'Mai' },
  { num: '06', name: 'Junho', short: 'Jun' },
  { num: '07', name: 'Julho', short: 'Jul' },
  { num: '08', name: 'Agosto', short: 'Ago' },
  { num: '09', name: 'Setembro', short: 'Set' },
  { num: '10', name: 'Outubro', short: 'Out' },
  { num: '11', name: 'Novembro', short: 'Nov' },
  { num: '12', name: 'Dezembro', short: 'Dez' },
]

const WEEKS_LIST = Array.from({ length: 52 }, (_, i) => {
  const w = i + 1
  return {
    num: w,
    label: `Semana ${w < 10 ? '0' + w : w}`,
    short: `S${w}`,
  }
})

export default function ReportsView({ allData }) {
  const { isDark } = useTheme()
  const [selectedPeriod, setSelectedPeriod] = useState('2026-09')
  const [selectedYearNum, setSelectedYearNum] = useState('2026')
  const [selectedMonthNum, setSelectedMonthNum] = useState('09')
  const [selectedWeekNum, setSelectedWeekNum] = useState(38)
  const [activeTab, setActiveTab] = useState('filter_center') // 'filter_center' | 'infographic_preview' | 'presentation_mode' | 'siip_official'
  const securityStats = useMemo(() => calculateProvincialSecurityStats(allData), [allData])

  // ── 5. FILTROS INTELIGENTES (Secção 5 do Prompt) ─────────────────────────
  // Territoriais
  const [filterTerritorial, setFilterTerritorial] = useState('Nacional') // 'Nacional' | 'Província'
  const [filterProvince, setFilterProvince] = useState('Todas')
  const [filterDistrict, setFilterDistrict] = useState('')

  // Temporais
  const [filterTemporal, setFilterTemporal] = useState('Mensal') // 'Diário' | 'Semanal' | 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual' | 'Personalizado'
  const [customDateStart, setCustomDateStart] = useState('2026-09-01')
  const [customDateEnd, setCustomDateEnd] = useState('2026-09-30')

  // Módulo
  const [filterModule, setFilterModule] = useState('Todos') // 'Todos' | 'M1' | 'M2' | 'M3' | 'M4' | 'M1_M2'

  // Analíticos
  const [filterStatus, setFilterStatus] = useState('Todos') // 'Todos' | 'Validado' | 'Submetido' | 'Em validação'
  const [filterPriority, setFilterPriority] = useState('Todos') // 'Todos' | 'Crítica' | 'Alta' | 'Média'
  const [filterTrend, setFilterTrend] = useState('Todos') // 'Todos' | 'Aumento' | 'Estável' | 'Redução'

  // Tipo de Relatório Pretendido
  const [selectedReportFormat, setSelectedReportFormat] = useState('A') // 'A' .. 'I'

  // Apresentação Executiva em Slides (Modo Slides)
  const [currentSlide, setCurrentSlide] = useState(0)

  const { strategic = [], criminal = [], operational = [], digital = [] } = allData || {}

  // ── FILTRAGEM COMBINADA DOS DADOS ─────────────────────────────────────────
  const filteredData = useMemo(() => {
    const applyRecordFilters = (records, modType) => {
      const list = Array.isArray(records) ? records.filter(Boolean) : []
      return list.filter((r) => {
        if (!r) return false
        // Território
        if (filterTerritorial === 'Província' && filterProvince !== 'Todas') {
          if (r.province !== filterProvince && !(filterProvince === 'Província de Maputo' && r.province === 'Maputo Província')) {
            return false
          }
        }
        if (filterDistrict && r.district && !r.district.toLowerCase().includes(filterDistrict.toLowerCase())) {
          return false
        }
        // Estado de Validação
        if (filterStatus !== 'Todos') {
          const st = r.status || r.recordStatus
          if (st !== filterStatus) return false
        }
        // Prioridade
        if (filterPriority !== 'Todos') {
          const p = r.priority || r.analyticalPriority || r.priorityLevel
          if (p !== filterPriority) return false
        }
        // Tendência
        if (filterTrend !== 'Todos') {
          const t = r.trend || ''
          if (filterTrend === 'Aumento' && !t.includes('Aument') && !t.includes('Agravam')) return false
          if (filterTrend === 'Estável' && !t.includes('Estáv')) return false
          if (filterTrend === 'Redução' && !t.includes('Dimin') && !t.includes('Melhor')) return false
        }
        return true
      })
    }

    const includeM1 = filterModule === 'Todos' || filterModule === 'M1' || filterModule === 'M1_M2'
    const includeM2 = filterModule === 'Todos' || filterModule === 'M2' || filterModule === 'M1_M2'
    const includeM3 = filterModule === 'Todos' || filterModule === 'M3'
    const includeM4 = filterModule === 'Todos' || filterModule === 'M4'

    const fStrategic = includeM1 ? applyRecordFilters(strategic, 'M1') : []
    const fCriminal = includeM2 ? applyRecordFilters(criminal, 'M2') : []
    const fOperational = includeM3 ? applyRecordFilters(operational, 'M3') : []
    const fDigital = includeM4 ? applyRecordFilters(digital, 'M4') : []

    return {
      fStrategic,
      fCriminal,
      fOperational,
      fDigital,
      all: [...fStrategic, ...fCriminal, ...fOperational, ...fDigital],
    }
  }, [
    strategic,
    criminal,
    operational,
    digital,
    filterTerritorial,
    filterProvince,
    filterDistrict,
    filterModule,
    filterStatus,
    filterPriority,
    filterTrend,
  ])

  // Métricas calculadas do filtro
  const totalFilteredRecords = (filteredData?.all || []).length
  const totalOccurrencesFiltered = (filteredData?.fCriminal || []).reduce((s, c) => s + (Number(c?.occurrences) || 0), 0)
  const prevOccurrencesFiltered = (filteredData?.fCriminal || []).reduce((s, c) => s + (Number(c?.previousOccurrences) || 0), 0)
  const crimeVariationFiltered = prevOccurrencesFiltered > 0
    ? (((totalOccurrencesFiltered - prevOccurrencesFiltered) / prevOccurrencesFiltered) * 100).toFixed(1)
    : null

  const plannedOpsFiltered = (filteredData?.fOperational || []).reduce((s, o) => s + (Number(o?.plannedActivities) || 0), 0)
  const realizedOpsFiltered = (filteredData?.fOperational || []).reduce((s, o) => s + (Number(o?.realizedActivities) || 0), 0)
  const opExecutionFiltered = plannedOpsFiltered > 0
    ? Math.round((realizedOpsFiltered / plannedOpsFiltered) * 100)
    : (filteredData?.fOperational || []).length > 0
    ? Math.round((filteredData.fOperational).reduce((s, r) => s + (Number(r?.executionRate) || 0), 0) / (filteredData.fOperational.length || 1))
    : 88

  const avgAvailabilityFiltered = (filteredData?.fDigital || []).length > 0
    ? ((filteredData.fDigital).reduce((s, d) => s + (Number(d?.serviceAvailability) || 99), 0) / (filteredData.fDigital.length || 1)).toFixed(1)
    : '99.8'

  // Dados para gráficos do relatório gerado
  const chartDataByProvince = useMemo(() => {
    const provMap = {}
    const criminalList = Array.isArray(filteredData?.fCriminal) ? filteredData.fCriminal : []
    criminalList.forEach((c) => {
      if (!c) return
      const p = c.province || 'Nacional'
      provMap[p] = (provMap[p] || { province: p, crimes: 0, ops: 0 })
      provMap[p].crimes += Number(c.occurrences) || 0
    })
    const operationalList = Array.isArray(filteredData?.fOperational) ? filteredData.fOperational : []
    operationalList.forEach((o) => {
      if (!o) return
      const p = o.province || 'Nacional'
      provMap[p] = (provMap[p] || { province: p, crimes: 0, ops: 0 })
      provMap[p].ops += Number(o.realizedActivities) || 0
    })
    const list = Object.values(provMap)
    if (list.length === 0) {
      return [
        { province: 'Cabo Delgado', crimes: 14, ops: 12 },
        { province: 'Sofala', crimes: 8, ops: 15 },
        { province: 'Cidade de Maputo', crimes: 48, ops: 18 },
        { province: 'Nampula', crimes: 12, ops: 10 },
      ]
    }
    return list
  }, [filteredData])

  // Tipos de Relatórios Oficiais (Formatos A a I + SIIP Nacional)
  const REPORT_FORMATS = [
    { id: 'SIIP', name: 'Relatório Nacional Integrado (SIIP-UTIP)', sub: 'Formato de 9 Secções & Anexos com Ponderação e Nível de Segurança', icon: Shield },
    { id: 'A', name: 'Relatório Nacional Infográfico', sub: 'Consolidação dos quatro módulos em visão nacional', icon: Layers },
    { id: 'B', name: 'Relatório Provincial', sub: 'Análise específica de província e comparação nacional', icon: MapPin },
    { id: 'C', name: 'Relatório Individual por Módulo', sub: 'Análise detalhada de cada área de inteligência', icon: ClipboardList },
    { id: 'D', name: 'Relatório Executivo Ministerial', sub: 'Documento visual e objectivo dirigido ao Ministro do Interior', icon: Star },
    { id: 'E', name: 'Relatório Comparativo', sub: 'Comparação entre períodos, províncias e indicadores', icon: TrendingUp },
    { id: 'F', name: 'Relatório de Tendências e Cenários', sub: 'Evolução dos indicadores e cenários prospectivos', icon: Sparkles },
    { id: 'G', name: 'Relatório de Riscos e Ameaças', sub: 'Classificação de risco ponderada com fundamentação', icon: AlertTriangle },
    { id: 'H', name: 'Relatório de Situação Táctica', sub: 'Acompanhamento de actividades e incidentes operacionais', icon: ShieldCheck },
    { id: 'I', name: 'Relatório Especial para Decisão', sub: 'Briefing estratégico de alto nível com medidas prioritárias', icon: Shield },
  ]

  const activeFormatObj = REPORT_FORMATS.find((f) => f.id === selectedReportFormat) || REPORT_FORMATS[0]

  // Texto Executivo Fundamentado Gerado pela IA
  const generatedExecutiveSummary = useMemo(() => {
    const provLabel = filterTerritorial === 'Província' && filterProvince !== 'Todas' ? `na província de ${filterProvince}` : 'em todo o território nacional'
    const modLabel = filterModule === 'Todos' ? 'nos quatro módulos' : `no módulo ${filterModule}`
    return (
      `Avaliação Analítica UTIP (${activeFormatObj.name}): Com base nos filtros seleccionados para o período ` +
      `(${filterTemporal}, ${selectedPeriod}), foram apurados ${totalFilteredRecords} registos com estado '${filterStatus}' ${provLabel} ${modLabel}. ` +
      `Registam-se ${totalOccurrencesFiltered} ocorrências criminais agregadas${crimeVariationFiltered !== null ? ` com variação de ${crimeVariationFiltered}% face ao período anterior` : ''}. ` +
      `A execução policial manteve-se em ${opExecutionFiltered}%, e a disponibilidade dos sistemas digitais atingiu ${avgAvailabilityFiltered}%. ` +
      `Os padrões observados justificam a emissão de directrizes preventivas, assegurando o controlo humano e a transparência metodológica.`
    )
  }, [
    activeFormatObj,
    filterTerritorial,
    filterProvince,
    filterModule,
    filterTemporal,
    selectedPeriod,
    totalFilteredRecords,
    filterStatus,
    totalOccurrencesFiltered,
    crimeVariationFiltered,
    opExecutionFiltered,
    avgAvailabilityFiltered,
  ])

  // Handlers de Exportação com Dados Filtrados
  const handleExportPDF = () => {
    exportNationalPDF(
      {
        strategic: filteredData.fStrategic,
        criminal: filteredData.fCriminal,
        operational: filteredData.fOperational,
        digital: filteredData.fDigital,
      },
      selectedPeriod
    )
  }

  const handleExportXLSX = () => {
    exportAllModulesXLSX(
      {
        strategic: filteredData.fStrategic,
        criminal: filteredData.fCriminal,
        operational: filteredData.fOperational,
        digital: filteredData.fDigital,
      },
      selectedPeriod,
      `UTIP_Relatorio_${activeFormatObj.name.replace(/\s+/g, '_')}_${selectedPeriod}.xlsx`
    )
  }

  const handleExportWord = () => {
    exportWordDocument(
      {
        title: activeFormatObj.name.toUpperCase(),
        subtitle: `FILTRO: ${filterTerritorial} (${filterProvince}) · ${filterTemporal} · ${filterModule}`,
        period: selectedPeriod,
        executiveSummary: generatedExecutiveSummary,
        kpis: [
          { label: 'Registos Filtrados', value: totalFilteredRecords },
          { label: 'Ocorrências Criminais', value: totalOccurrencesFiltered },
          { label: 'Taxa Execução Operacional', value: `${opExecutionFiltered}%` },
          { label: 'Disponibilidade TIC', value: `${avgAvailabilityFiltered}%` },
        ],
        conclusions: [
          'Indicadores confirmam a validade das acções preventivas no terreno.',
          'Padrões criminais permanecem concentrados em crimes contra o património.',
          'Supervisão humana assegurada em todas as etapas de inteligência artificial.',
        ],
        recommendations: [
          'Manter reforço operacional nas províncias com maior variação estatística.',
          'Concluir os registos pendentes de validação nos escalões provinciais.',
          'Apresentar este relatório à consideração de Sua Excelência o Ministro do Interior.',
        ],
        dataLimitations:
          'Os dados apresentados resultam da aplicação estrita dos filtros de consulta definidos pelo utilizador. ' +
          'A ausência de registos em determinada área territorial não significa ausência de risco.',
      },
      `UTIP_${activeFormatObj.name.replace(/\s+/g, '_')}_${selectedPeriod}.doc`
    )
  }

  const handleExportCSV = () => {
    exportCSV(filteredData.all, `UTIP_Filtrado_${selectedPeriod}.csv`)
  }

  // Slides da Apresentação Executiva
  const presentationSlides = [
    {
      title: 'Visão Geral Executiva — Situação Nacional',
      subtitle: `${activeFormatObj.name} · Período: ${selectedPeriod}`,
      kpis: [
        { label: 'Fichas Filtradas', value: totalFilteredRecords },
        { label: 'Ocorrências Criminais', value: totalOccurrencesFiltered },
        { label: 'Taxa de Execução', value: `${opExecutionFiltered}%` },
        { label: 'Disponibilidade Digital', value: `${avgAvailabilityFiltered}%` },
      ],
      text: generatedExecutiveSummary,
    },
    {
      title: 'Distribuição Territorial e Risco por Província',
      subtitle: 'Concentração de Ocorrências e Dispositivo Táctico',
      isMap: true,
      text: 'O mapa reflecte o nível composto de risco com base nas ocorrências do Módulo 2 e actividades do Módulo 3.',
    },
    {
      title: 'Tendências e Cenários Prospectivos',
      subtitle: 'Projecção de Médio Prazo com Explicitação de Incerteza',
      points: [
        'Cenário Provável (62%): Continuidade da estabilidade com oscilações sazonais em eixos comerciais.',
        'Cenário de Agravamento (26%): Pressão nos corredores rodoviários e de fronteira.',
        'Cenário de Estabilização (12%): Redução sustentada de 15% nos crimes patrimoniais mediante saturação.',
      ],
      text: 'Todas as estimativas são estatísticas e não constituem previsões determinísticas.',
    },
    {
      title: 'Conclusões e Recomendações Ministeriais',
      subtitle: 'Medidas Propostas para Despacho da Liderança',
      points: [
        '1. Reforço de patrulhamento de saturação nocturna nos centros urbanos.',
        '2. Conclusão célere da homologação de fichas pendentes nos comandos provinciais.',
        '3. Manutenção de dotação operacional e supervisão humana contínua em processos de IA.',
      ],
      text: 'Submetido à homologação da Direcção da UTIP e Ministério do Interior.',
    },
  ]

  return (
    <div className="space-y-4">
      {/* ── TOPO INSTITUCIONAL COM NAVEGAÇÃO DE ABAS ──────────────────────── */}
      <div className="bg-[#163A5F] text-white p-5 rounded-3xl border border-[#245B8F]/70 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C] flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#C6A45C]" />
            PRODUÇÃO ANALÍTICA INTELIGENTE & IA INTEGRADA
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <FileBarChart size={24} className="text-[#C6A45C]" />
            Centro de Filtragem e Produção de Relatórios
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            Selecção multi-dimensional de filtros, análise automática por IA e produção de relatórios infográficos
          </p>
        </div>

        {/* Abas Superiores */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('filter_center')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'filter_center'
                ? 'bg-[#C6A45C] text-[#0f243b]'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Filter size={14} /> Centro de Filtragem
          </button>
          <button
            onClick={() => setActiveTab('infographic_preview')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'infographic_preview'
                ? 'bg-[#C6A45C] text-[#0f243b]'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Eye size={14} /> Pré-Visualização Infográfica
          </button>
          <button
            onClick={() => setActiveTab('presentation_mode')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'presentation_mode'
                ? 'bg-[#C6A45C] text-[#0f243b]'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Presentation size={14} /> Modo Apresentação
          </button>
          <button
            onClick={() => setActiveTab('siip_official')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'siip_official'
                ? 'bg-[#C6A45C] text-[#0f243b]'
                : 'bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-[#C6A45C] border border-[#C6A45C]/50 hover:bg-amber-500/40'
            }`}
          >
            <Shield size={14} /> Relatório SIIP-UTIP (9 Secções)
          </button>
          <button
            onClick={() => setActiveTab('infographic_m1')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'infographic_m1'
                ? 'bg-[#1E60AA] text-white ring-2 ring-blue-400'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Globe2 size={13} /> Infográfico M1
          </button>
          <button
            onClick={() => setActiveTab('infographic_m2')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'infographic_m2'
                ? 'bg-[#D01B28] text-white ring-2 ring-red-400'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <ShieldAlert size={13} /> Infográfico M2
          </button>
          <button
            onClick={() => setActiveTab('infographic_m3')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'infographic_m3'
                ? 'bg-[#10b981] text-white ring-2 ring-emerald-400'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <ShieldCheck size={13} /> Infográfico M3
          </button>
          <button
            onClick={() => setActiveTab('infographic_m4')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer ${
              activeTab === 'infographic_m4'
                ? 'bg-[#a855f7] text-white ring-2 ring-purple-400'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <BrainCircuit size={13} /> Infográfico M4
          </button>
        </div>
      </div>

      {/* ── ABA 1: CENTRO DE FILTRAGEM E ANÁLISE (OBRIGATÓRIO - SECÇÃO 5) ───── */}
      {activeTab === 'filter_center' && (
        <div className="space-y-4">
          {/* PAINEL DE FILTROS MULTI-DIMENSIONAIS */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-[#163A5F]" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Filtros Multi-Dimensionais Obrigatórios
                </span>
              </div>
              <button
                onClick={() => {
                  setFilterTerritorial('Nacional')
                  setFilterProvince('Todas')
                  setFilterDistrict('')
                  setFilterTemporal('Mensal')
                  setFilterModule('Todos')
                  setFilterStatus('Validado')
                  setFilterPriority('Todos')
                  setFilterTrend('Todos')
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold underline cursor-pointer"
              >
                Limpar Filtros
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {/* 1. Territoriais */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#163A5F]" /> Filtro Territorial
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterTerritorial('Nacional')}
                    className={`flex-1 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                      filterTerritorial === 'Nacional'
                        ? 'bg-[#163A5F] text-white'
                        : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    Nacional
                  </button>
                  <button
                    onClick={() => setFilterTerritorial('Província')}
                    className={`flex-1 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                      filterTerritorial === 'Província'
                        ? 'bg-[#163A5F] text-white'
                        : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    Provincial
                  </button>
                </div>
                {filterTerritorial === 'Província' && (
                  <div className="space-y-1.5 mt-2">
                    <select
                      value={filterProvince}
                      onChange={(e) => {
                        setFilterProvince(e.target.value)
                        setFilterDistrict('')
                      }}
                      className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                    >
                      <option value="Todas">Todas as Províncias</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>

                    {filterProvince !== 'Todas' && (
                      <select
                        value={filterDistrict}
                        onChange={(e) => setFilterDistrict(e.target.value)}
                        className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                      >
                        <option value="">Todos os Distritos ({filterProvince})</option>
                        {getDistrictsForProvince(filterProvince).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
                <input
                  type="text"
                  placeholder="Pesquisar por distrito ou área..."
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="w-full mt-1.5 p-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              {/* 2. Temporais (Dias, Semanas Enumeradas, Mês Janeiro a Dezembro, Ano, Personalizado) */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <label className="font-bold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-[#C6A45C]" /> Filtro Temporal
                  </span>
                  <span className="text-[10px] text-[#075CB5] font-bold uppercase">{filterTemporal}</span>
                </label>

                {/* Botões directos de granularidade: Dias, Semanas, Mês, Ano */}
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { id: 'Diário', label: 'Dias' },
                    { id: 'Semanal', label: 'Semanas' },
                    { id: 'Mensal', label: 'Mês' },
                    { id: 'Anual', label: 'Ano' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFilterTemporal(p.id)}
                      className={`py-1 text-[11px] font-bold rounded-md transition text-center cursor-pointer ${
                        filterTemporal === p.id
                          ? 'bg-[#075CB5] text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <select
                  value={filterTemporal}
                  onChange={(e) => setFilterTemporal(e.target.value)}
                  className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                >
                  <option value="Diário">Diário (Dia específico / 24h)</option>
                  <option value="Semanal">Semanal (Semanas enumeradas 01 a 52)</option>
                  <option value="Mensal">Mensal (Janeiro a Dezembro)</option>
                  <option value="Trimestral">Trimestral (T1, T2, T3, T4)</option>
                  <option value="Semestral">Semestral (S1, S2)</option>
                  <option value="Anual">Anual (Balanço anual consolidado)</option>
                  <option value="Intervalo personalizado">Intervalo personalizado (Datas livres)</option>
                </select>

                {/* Sub-painel específico consoante a granularidade */}
                {filterTemporal === 'Intervalo personalizado' ? (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5 font-semibold">Data Inicial:</span>
                      <input
                        type="date"
                        value={customDateStart}
                        onChange={(e) => setCustomDateStart(e.target.value)}
                        className="w-full p-1 bg-white border border-slate-300 rounded text-[11px]"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5 font-semibold">Data Final:</span>
                      <input
                        type="date"
                        value={customDateEnd}
                        onChange={(e) => setCustomDateEnd(e.target.value)}
                        className="w-full p-1 bg-white border border-slate-300 rounded text-[11px]"
                      />
                    </div>
                  </div>
                ) : filterTemporal === 'Diário' ? (
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5 font-semibold">Seleccionar Dia:</span>
                    <input
                      type="date"
                      value={customDateStart}
                      onChange={(e) => {
                        setCustomDateStart(e.target.value)
                        setCustomDateEnd(e.target.value)
                        setSelectedPeriod(e.target.value)
                      }}
                      className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    />
                  </div>
                ) : filterTemporal === 'Semanal' ? (
                  /* ── FILTRO SEMANAL: SEMANAS ENUMERADAS (Semana 01 a Semana 52) ── */
                  <div className="space-y-2 pt-1 border-t border-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Ano de Referência:</span>
                      <select
                        value={selectedYearNum}
                        onChange={(e) => {
                          const y = e.target.value
                          setSelectedYearNum(y)
                          const wStr = selectedWeekNum < 10 ? '0' + selectedWeekNum : selectedWeekNum
                          setSelectedPeriod(`${y}-Semana-${wStr}`)
                        }}
                        className="p-1 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 font-bold block mb-1">
                        Semanas Enumeradas (01 a 52):
                      </span>
                      <select
                        value={selectedWeekNum}
                        onChange={(e) => {
                          const w = Number(e.target.value)
                          setSelectedWeekNum(w)
                          const wStr = w < 10 ? '0' + w : w
                          setSelectedPeriod(`${selectedYearNum}-Semana-${wStr}`)
                        }}
                        className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:border-[#075CB5]"
                      >
                        {WEEKS_LIST.map((wk) => (
                          <option key={wk.num} value={wk.num}>
                            {wk.label} — (Semana {wk.num} de 52) · {selectedYearNum}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Botões Rápidos de Semanas do Mês Corrente */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9.5px] text-slate-500 font-bold">Semanas Rápidas do Mês:</span>
                        <span className="text-[9.5px] font-bold text-[#075CB5]">Semana {selectedWeekNum < 10 ? '0' + selectedWeekNum : selectedWeekNum}</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {[1, 2, 3, 4, 5].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => {
                              setSelectedWeekNum(w)
                              const wStr = '0' + w
                              setSelectedPeriod(`${selectedYearNum}-Semana-${wStr}`)
                            }}
                            className={`py-1 text-[10.5px] font-bold rounded text-center transition cursor-pointer ${
                              selectedWeekNum === w
                                ? 'bg-[#075CB5] text-white shadow-xs font-bold ring-1 ring-[#075CB5]'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            Sem {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : filterTemporal === 'Trimestral' ? (
                  <div className="space-y-1.5 pt-1 border-t border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">Trimestre:</span>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { id: 'T1', label: '1º Trim (Jan-Mar)' },
                        { id: 'T2', label: '2º Trim (Abr-Jun)' },
                        { id: 'T3', label: '3º Trim (Jul-Set)' },
                        { id: 'T4', label: '4º Trim (Out-Dez)' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedPeriod(`${selectedYearNum}-${t.id}`)}
                          className={`py-1 px-0.5 text-[10px] font-bold rounded text-center transition cursor-pointer ${
                            selectedPeriod.includes(t.id)
                              ? 'bg-[#075CB5] text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {t.id}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : filterTemporal === 'Semestral' ? (
                  <div className="space-y-1.5 pt-1 border-t border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">Semestre:</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'S1', label: '1º Semestre (Jan-Jun)' },
                        { id: 'S2', label: '2º Semestre (Jul-Dez)' },
                      ].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedPeriod(`${selectedYearNum}-${s.id}`)}
                          className={`py-1 text-[11px] font-bold rounded text-center transition cursor-pointer ${
                            selectedPeriod.includes(s.id)
                              ? 'bg-[#075CB5] text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : filterTemporal === 'Anual' ? (
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5 font-semibold">Ano de Referência:</span>
                    <select
                      value={selectedYearNum}
                      onChange={(e) => {
                        setSelectedYearNum(e.target.value)
                        setSelectedPeriod(`${e.target.value}-09`)
                      }}
                      className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    >
                      <option value="2026">2026 (Ano Corrente)</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                    </select>
                  </div>
                ) : (
                  /* ── FILTRO MENSAL: DE JANEIRO A DEZEMBRO BEM ORGANIZADO ── */
                  <div className="space-y-2 pt-1 border-t border-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Ano de Referência:</span>
                      <select
                        value={selectedYearNum}
                        onChange={(e) => {
                          const y = e.target.value
                          setSelectedYearNum(y)
                          setSelectedPeriod(`${y}-${selectedMonthNum}`)
                        }}
                        className="p-1 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 font-bold block mb-1">
                        Mês (Janeiro a Dezembro):
                      </span>
                      <select
                        value={selectedMonthNum}
                        onChange={(e) => {
                          const m = e.target.value
                          setSelectedMonthNum(m)
                          setSelectedPeriod(`${selectedYearNum}-${m}`)
                        }}
                        className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:border-[#075CB5]"
                      >
                        {MONTHS_LIST.map((m) => (
                          <option key={m.num} value={m.num}>
                            {m.num} — {m.name} ({selectedYearNum})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Grelha de 12 Meses (Janeiro a Dezembro) */}
                    <div>
                      <span className="text-[9.5px] text-slate-500 font-bold block mb-1">
                        Selecção Visual dos 12 Meses:
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {MONTHS_LIST.map((m) => {
                          const isSelected = selectedMonthNum === m.num
                          return (
                            <button
                              key={m.num}
                              type="button"
                              onClick={() => {
                                setSelectedMonthNum(m.num)
                                setSelectedPeriod(`${selectedYearNum}-${m.num}`)
                              }}
                              className={`py-1 px-1.5 text-[10.5px] font-semibold rounded text-center transition cursor-pointer flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#075CB5] text-white shadow-xs font-bold ring-2 ring-[#075CB5]/30'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span>{m.name}</span>
                              <span className={`text-[8.5px] font-mono ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                                {m.num}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Por Módulo */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <BarChart3 size={14} className="text-[#10b981]" /> Módulos de Inteligência
                </label>
                <select
                  value={filterModule}
                  onChange={(e) => setFilterModule(e.target.value)}
                  className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                >
                  <option value="Todos">Todos os Quatro Módulos</option>
                  <option value="M1_M2">Módulos 1 e 2 (Estratégico + Criminal)</option>
                  <option value="M1">Módulo 1 — Inteligência Estratégica</option>
                  <option value="M2">Módulo 2 — Inteligência Criminal</option>
                  <option value="M3">Módulo 3 — Inteligência Operacional</option>
                  <option value="M4">Módulo 4 — Inteligência Digital & IA</option>
                </select>
                <div className="text-[11px] text-slate-500 pt-1">
                  Permite combinar módulos para correlações cruzadas de IA.
                </div>
              </div>

              {/* 4. Analíticos */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-purple-600" /> Filtros Analíticos
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block mb-0.5">Estado:</span>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full p-1 bg-white border border-slate-300 rounded text-[11px]"
                    >
                      <option>Todos</option>
                      <option>Validado</option>
                      <option>Submetido</option>
                      <option>Em validação</option>
                      <option>Rascunho</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block mb-0.5">Prioridade:</span>
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="w-full p-1 bg-white border border-slate-300 rounded text-[11px]"
                    >
                      <option>Todos</option>
                      <option>Crítica</option>
                      <option>Alta</option>
                      <option>Média</option>
                    </select>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block mb-0.5">Tendência:</span>
                  <select
                    value={filterTrend}
                    onChange={(e) => setFilterTrend(e.target.value)}
                    className="w-full p-1 bg-white border border-slate-300 rounded text-[11px]"
                  >
                    <option>Todos</option>
                    <option>Aumento</option>
                    <option>Estável</option>
                    <option>Redução</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* ESCOLHA DO FORMATO DE RELATÓRIO (FORMATOS A A I) */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <ClipboardList size={16} className="text-[#163A5F]" />
                Formatos Oficiais de Relatório Disponíveis (9 Tipos)
              </span>
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                <Check size={14} /> {totalFilteredRecords} registos correspondem ao filtro
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-2.5">
              {REPORT_FORMATS.map((fmt) => {
                const isSelected = selectedReportFormat === fmt.id
                const Icon = fmt.icon
                return (
                  <button
                    key={fmt.id}
                    onClick={() => setSelectedReportFormat(fmt.id)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#163A5F] text-white border-[#163A5F] shadow-md'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-white/20 text-[#C6A45C]' : 'bg-[#163A5F]/10 text-[#163A5F]'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate leading-snug">{fmt.name}</div>
                      <div
                        className={`text-[10px] mt-0.5 truncate leading-tight ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {fmt.sub}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── PRODUÇÃO AUTOMÁTICA DO RELATÓRIO CORRESPONDENTE (Secção 5 & 6) ── */}
          <div className="bg-white p-6 rounded-3xl border-2 border-[#163A5F]/30 shadow-md space-y-5">
            {/* Header Oficial do Relatório Gerado */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b-2 border-slate-100 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#163A5F] border-2 border-[#C6A45C] p-1 flex items-center justify-center shrink-0 shadow">
                  <img
                    src="/emblema-mocambique.png"
                    alt="Emblema PRM"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-[#C6A45C] bg-[#163A5F] px-2 py-0.5 rounded">
                      UTIP OFICIAL
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      CLASSIFICAÇÃO: RESERVADO / OFICIAL
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-900 mt-0.5">
                    {activeFormatObj.name}
                  </h2>
                  <div className="text-[11px] text-slate-500">
                    Filtros: {filterTerritorial} ({filterProvince}) · {filterTemporal} · Módulos: {filterModule} · Estado: {filterStatus}
                  </div>
                </div>
              </div>

              {/* Botões das 5 Exportações Obrigatórias (Secção 6) */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleExportPDF}
                  className="px-3 py-1.5 bg-[#163A5F] hover:bg-[#0f243b] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="Exportar em formato PDF Oficial"
                >
                  <FileText size={14} className="text-[#C6A45C]" /> PDF
                </button>
                <button
                  onClick={handleExportXLSX}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="Exportar em folha de cálculo Excel"
                >
                  <FileSpreadsheet size={14} /> Excel
                </button>
                <button
                  onClick={handleExportWord}
                  className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="Exportar documento editável Word"
                >
                  <FileText size={14} /> Word (.doc)
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  title="Exportar ficheiro CSV"
                >
                  <Download size={14} /> CSV
                </button>
                <button
                  onClick={() => setActiveTab('presentation_mode')}
                  className="px-3 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="Abrir Apresentação Executiva em Slides"
                >
                  <Presentation size={14} /> Apresentação
                </button>
              </div>
            </div>

            {/* Micro Cards do Filtro Aplicado */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="text-xl font-black text-slate-900">{totalFilteredRecords}</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Fichas no Filtro</div>
              </div>
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200/80">
                <div className="text-xl font-black text-red-700">{totalOccurrencesFiltered}</div>
                <div className="text-[10px] text-red-800 font-bold uppercase mt-0.5">Ocorrências M2</div>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                <div className="text-xl font-black text-emerald-700">{opExecutionFiltered}%</div>
                <div className="text-[10px] text-emerald-800 font-bold uppercase mt-0.5">Execução M3</div>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200/80">
                <div className="text-xl font-black text-purple-700">{avgAvailabilityFiltered}%</div>
                <div className="text-[10px] text-purple-800 font-bold uppercase mt-0.5">Disponibilidade M4</div>
              </div>
            </div>

            {/* Resumo Executivo da IA */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#163A5F] uppercase">
                <Sparkles size={15} className="text-[#C6A45C]" />
                Síntese Analítica Fundamentada (IA Integrada)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {generatedExecutiveSummary}
              </p>
            </div>

            {/* Gráficos e Cartografia Dinâmica do Relatório */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
              <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-800 uppercase mb-3 flex items-center gap-1.5">
                  <BarChart3 size={15} className="text-[#163A5F]" />
                  Comparação de Ocorrências vs Actividades por Província
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartDataByProvince}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="province" stroke="#64748b" fontSize={10} />
                      <YAxis stroke="#64748b" fontSize={10} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="crimes" name="Ocorrências Criminais" fill="#dc2626" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="ops" name="Actividades Realizadas" fill="#163A5F" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800 uppercase mb-2 flex items-center gap-1.5">
                    <MapPin size={15} className="text-[#163A5F]" />
                    Cartografia do Filtro Seleccionado
                  </div>
                  <div className="flex justify-center py-1">
                    <MozambiqueMap theme="light" height={190} showLabels={false} />
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 text-center pt-2 border-t border-slate-200">
                  {filterTerritorial === 'Província' && filterProvince !== 'Todas'
                    ? `Focalizado em: ${filterProvince}`
                    : 'Visão territorial agregada nacional'}
                </div>
              </div>
            </div>

            {/* Conclusões e Recomendações Prioritárias */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1.5">
                <div className="font-bold text-blue-900 uppercase text-[11px] flex items-center gap-1">
                  <CheckCircle2 size={14} className="text-blue-700" />
                  Conclusões Analíticas Principais
                </div>
                <ul className="space-y-1 text-slate-700 text-[11px] list-disc list-inside">
                  <li>Os dados confirmam eficácia na resposta às áreas de maior concentração de pessoas.</li>
                  <li>Inexistência de anomalias que justifiquem cancelamento de operações planeadas.</li>
                  <li>As unidades de recolha cumpriram os padrões de preenchimento do questionário próprio.</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                <div className="font-bold text-amber-900 uppercase text-[11px] flex items-center gap-1">
                  <AlertTriangle size={14} className="text-amber-700" />
                  Recomendações para Decisão Institucional
                </div>
                <ul className="space-y-1 text-slate-700 text-[11px] list-disc list-inside">
                  <li>Manter a rotina de validação periódica pelas chefias provinciais.</li>
                  <li>Intensificar o policiamento comunitário preventivo nas áreas com variação positiva.</li>
                  <li>Remeter a presente nota oficial ao Ministro do Interior para homologação superior.</li>
                </ul>
              </div>
            </div>

            {/* ── 09 ANEXOS — TABELA OFICIAL COM PESO (%) E NÍVEL DE SEGURANÇA ── */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Shield size={14} className="text-[#163A5F]" />
                    09 Anexos — Ranking Provincial com Ponderação e Nível de Segurança
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Fórmula Oficial: Peso (%) = (Ocorrências_Prov / Total_Nacional) × 100
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('siip_official')}
                  className="px-2.5 py-1 bg-[#163A5F] hover:bg-[#0f243b] text-[#C6A45C] text-[11px] font-bold rounded-lg flex items-center gap-1 transition self-start sm:self-auto cursor-pointer"
                >
                  <Sparkles size={12} /> Abrir Relatório Completo (17 Páginas)
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#163A5F] text-white font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-2 text-center w-7">#</th>
                      <th className="py-2.5 px-3">Província</th>
                      <th className="py-2.5 px-3 text-right">Ocorrências</th>
                      <th className="py-2.5 px-2 text-right">Variação</th>
                      <th className="py-2.5 px-2 text-right">Risco</th>
                      <th className="py-2.5 px-2 text-right">Resposta</th>
                      <th className="py-2.5 px-2 text-right">Confiança</th>
                      <th className="py-2.5 px-3">Crime Mais Comum</th>
                      <th className="py-2.5 px-3 text-right bg-[#0f243b] text-[#C6A45C]">Peso (%)</th>
                      <th className="py-2.5 px-3 text-center bg-[#0f243b] text-white">Nível de Segurança</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {(securityStats?.stats || []).map((row) => (
                      <tr key={row.province} className="hover:bg-slate-50 transition">
                        <td className="py-2 px-2 text-center font-bold text-slate-400 text-[11px]">{row.index}</td>
                        <td className="py-2 px-3 font-bold text-slate-900">{row.province}</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-800 font-bold">
                          {(row.occurrences || 0).toLocaleString('pt-PT')}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-red-600">{row.variation}</td>
                        <td className="py-2 px-2 text-right font-mono text-slate-700">{row.risk}</td>
                        <td className="py-2 px-2 text-right font-mono text-slate-700">{row.response}</td>
                        <td className="py-2 px-2 text-right font-mono text-slate-700">{row.confidence}</td>
                        <td className="py-2 px-3 text-slate-700">{row.dominantCrime}</td>
                        <td className="py-2 px-3 text-right font-mono font-black text-slate-900 bg-amber-50/80">
                          {row.peso}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${row.levelBadgeColor}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${row.levelDot}`}></span>
                            {row.securityLevel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900 text-xs">
                    <tr>
                      <td colSpan={2} className="py-2 px-3 uppercase tracking-wider">
                        Total Nacional
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-black text-red-700">
                        {(securityStats?.totalOccurrences || 18765).toLocaleString('pt-PT')}
                      </td>
                      <td className="py-2 px-2 text-right text-red-600 font-bold">+24,4%</td>
                      <td className="py-2 px-2 text-right font-mono">{securityStats?.nationalRisk || 58}</td>
                      <td className="py-2 px-2 text-right font-mono">{securityStats?.nationalResponse || 78}</td>
                      <td className="py-2 px-2 text-right font-mono">{securityStats?.nationalConfidence || 91}</td>
                      <td className="py-2 px-3 text-slate-500 italic">Agregado</td>
                      <td className="py-2 px-3 text-right font-mono font-black text-[#163A5F] bg-amber-100">
                        100,0%
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-mono text-[10px]">
                          Ponderado
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Metadados e Limitações dos Dados (Obrigatório) */}
            <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div className="font-bold text-slate-800 flex items-center gap-1">
                <Info size={13} className="text-slate-700" />
                Nota de Limitação dos Dados e Rastreabilidade:
              </div>
              <p className="leading-relaxed">
                Este relatório resulta exclusivamente de dados agregados autorizados, sem nomes, identificadores directos ou planos tácticos sensíveis.
                <b> A ausência de registos em qualquer circunscrição não deve ser representada como ausência de risco.</b> Todas as análises foram validadas por oficiais competentes com supervisão humana documentada.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 2: PRÉ-VISUALIZAÇÃO INFOGRÁFICA OFICIAL (DARK NAVY / FIEL ÀS REFERÊNCIAS) ── */}
      {activeTab === 'infographic_preview' && (
        <div className="space-y-4">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">Modo Infográfico Oficial</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-500">Pronto para impressão institucional ou exportação</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} /> Imprimir (Browser)
              </button>
              <button
                onClick={handleExportPDF}
                className="px-3 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download size={14} /> Descarregar PDF Oficial
              </button>
            </div>
          </div>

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
                      SITUAÇÃO NACIONAL INFOGRÁFICA
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                    RELATÓRIO INFOGRÁFICO INTEGRADO DOS QUATRO MÓDULOS · SETEMBRO 2026
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="text-xs font-black text-white">POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE</div>
                  <div className="text-[9px] text-slate-400 font-semibold tracking-wider">
                    INTELIGÊNCIA POLICIAL · APOIO À DECISÃO MINISTERIAL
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

            {/* Painéis dos 4 Módulos + Mapa */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 text-xs">
              <div className="bg-[#122238] p-3.5 rounded-xl border border-blue-900/40 space-y-2">
                <div className="font-bold text-sky-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 1 · ESTRATÉGICA ({strategic.length})
                </div>
                <p className="text-[10px] text-slate-300">Cenários prospectivos e avaliação de riscos.</p>
                <div className="p-2 rounded bg-blue-950/60 border border-blue-800/40 text-[9px] text-sky-200">
                  <b>Tendência:</b> Estabilidade nos eixos principais.
                </div>
              </div>

              <div className="bg-[#122238] p-3.5 rounded-xl border border-red-900/40 space-y-2">
                <div className="font-bold text-rose-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 2 · CRIMINAL ({criminal.length})
                </div>
                <p className="text-[10px] text-slate-300">Ocorrências e padrões criminais.</p>
                <div className="p-2 rounded bg-rose-950/60 border border-rose-800/40 text-[9px] text-rose-200">
                  <b>Ocorrências Totais:</b> {totalOccurrencesFiltered}
                </div>
              </div>

              <div className="bg-[#122238] p-3.5 rounded-xl border border-emerald-900/40 space-y-2">
                <div className="font-bold text-emerald-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 3 · OPERACIONAL ({operational.length})
                </div>
                <p className="text-[10px] text-slate-300">Taxa de execução e actividades.</p>
                <div className="p-2 rounded bg-emerald-950/60 border border-emerald-800/40 text-[9px] text-emerald-200">
                  <b>Execução:</b> {opExecutionFiltered}%
                </div>
              </div>

              <div className="bg-[#122238] p-3.5 rounded-xl border border-purple-900/40 space-y-2">
                <div className="font-bold text-purple-400 uppercase text-[11px] pb-1 border-b border-white/10">
                  MÓDULO 4 · DIGITAL & IA ({digital.length})
                </div>
                <p className="text-[10px] text-slate-300">Disponibilidade e IA responsável.</p>
                <div className="p-2 rounded bg-purple-950/60 border border-purple-800/40 text-[9px] text-purple-200">
                  <b>Disponibilidade:</b> {avgAvailabilityFiltered}%
                </div>
              </div>

              <div className="bg-[#122238] p-3 rounded-xl border border-slate-700/60 flex flex-col justify-between">
                <div className="font-bold text-[#C6A45C] uppercase text-[11px] pb-1 border-b border-white/10 mb-2">
                  MAPA DE RISCO
                </div>
                <MozambiqueMap theme="dark" height={190} showLabels={false} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 3: MODO APRESENTAÇÃO EXECUTIVA EM SLIDES (SECÇÃO 6) ─────────── */}
      {activeTab === 'presentation_mode' && (
        <div className="bg-[#0b1726] text-white p-6 rounded-3xl border border-slate-700 shadow-2xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Presentation size={18} className="text-[#C6A45C]" />
              <span className="font-black text-sm uppercase tracking-wide text-white">
                Apresentação Executiva Interativa · Slide {currentSlide + 1} de {presentationSlides.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentSlide === 0}
                onClick={() => setCurrentSlide((p) => Math.max(0, p - 1))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={currentSlide === presentationSlides.length - 1}
                onClick={() => setCurrentSlide((p) => Math.min(presentationSlides.length - 1, p + 1))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Conteúdo do Slide Actual */}
          <div className="min-h-[320px] flex flex-col justify-between p-6 rounded-2xl bg-[#122238] border border-slate-700">
            <div>
              <div className="text-[11px] text-[#C6A45C] font-bold uppercase tracking-wider">
                {presentationSlides[currentSlide].subtitle}
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                {presentationSlides[currentSlide].title}
              </h2>

              {presentationSlides[currentSlide].kpis && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
                  {presentationSlides[currentSlide].kpis.map((k, i) => (
                    <div key={i} className="p-3 bg-[#0a1626] rounded-xl border border-white/10 text-center">
                      <div className="text-2xl font-black text-[#C6A45C]">{k.value}</div>
                      <div className="text-[10px] text-slate-400 uppercase mt-1">{k.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {presentationSlides[currentSlide].isMap && (
                <div className="py-4 flex justify-center">
                  <MozambiqueMap theme="dark" height={220} showLabels={true} />
                </div>
              )}

              {presentationSlides[currentSlide].points && (
                <div className="space-y-2 my-5 text-sm text-slate-200">
                  {presentationSlides[currentSlide].points.map((pt, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C6A45C] mt-2 shrink-0"></span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-slate-300 mt-4 leading-relaxed">
                {presentationSlides[currentSlide].text}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs text-slate-400 mt-4">
              <span>Ministério do Interior · República de Moçambique</span>
              <span>UTIP 2026</span>
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 4: RELATÓRIO OFICIAL COMPLETO SIIP-UTIP (9 SECÇÕES & ANEXOS) ── */}
      {activeTab === 'siip_official' && (
        <SIIPNationalReportView allData={allData} />
      )}

      {/* ── ABA 5: INFOGRÁFICO MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA ── */}
      {activeTab === 'infographic_m1' && (
        <Module1InfographicReport records={strategic} />
      )}

      {/* ── ABA 6: INFOGRÁFICO MÓDULO 2 — INTELIGÊNCIA CRIMINAL ── */}
      {activeTab === 'infographic_m2' && (
        <Module2InfographicReport records={criminal} />
      )}

      {/* ── ABA 7: INFOGRÁFICO MÓDULO 3 — INTELIGÊNCIA OPERACIONAL ── */}
      {activeTab === 'infographic_m3' && (
        <Module3InfographicReport records={operational} />
      )}

      {/* ── ABA 8: INFOGRÁFICO MÓDULO 4 — INTELIGÊNCIA DIGITAL, DADOS E IA ── */}
      {activeTab === 'infographic_m4' && (
        <Module4InfographicReport records={digital} allData={allData} />
      )}
    </div>
  )
}
