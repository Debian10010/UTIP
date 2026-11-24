import React, { useState, useMemo } from 'react'
import {
  Globe2,
  Plus,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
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
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  Info,
  CheckSquare,
  Lock,
  Building2,
  Flame,
  Radio,
  Share2,
  Printer,
  X,
  FileCheck,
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
import {
  PROVINCES,
  STRATEGIC_CATEGORIES,
  STRATEGIC_PERIODICITIES,
  STRATEGIC_TRENDS,
  STRATEGIC_IMPACTS,
  STRATEGIC_TIME_HORIZONS,
  STRATEGIC_PRIORITIES,
  STRATEGIC_VERIFICATION_STATES,
  STRATEGIC_RECORD_STATES,
  STRATEGIC_CONFIDENCE_LEVELS,
  STRATEGIC_PRODUCTS,
} from '../../constants'
import {
  getDistrictsForProvince,
  getAllDistrictsGrouped,
  getProvinceForDistrict,
} from '../../constants/institutionalHierarchy'
import { exportStrategicPDF, exportModule1XLSX, exportXLSX, exportCSV } from '../../services/exportService'
import Module1InfographicReport from '../reports/Module1InfographicReport'
import StrategicInlineForm from './StrategicInlineForm'
import { useData } from '../../hooks/useData'

export default function Module1Strategic({
  records = [],
  onOpenModal = () => {},
  onEditRecord = () => {},
  onDeleteRecord = () => {},
  onUpdateStatus = () => {},
}) {
  const { save } = useData()
  // Navegação interna do Módulo 1 (Dashboard, Nova Recolha, Recolha Provincial, Instruções, Relatórios, Configurações)
  const [activeTab, setActiveTab] = useState('dashboard') // 'dashboard' | 'nova_recolha' | 'recolha' | 'instrucoes' | 'relatorios' | 'infografico' | 'configuracoes'

  // Filtros Globais do Dashboard Executivo
  const [selectedPeriod, setSelectedPeriod] = useState('Outubro 2026')
  const [selectedProvince, setSelectedProvince] = useState('Todas')
  const [selectedDistrict, setSelectedDistrict] = useState('Todos')
  const [selectedStatus, setSelectedStatus] = useState('Todos')

  // Filtros adicionais da Tabela de Recolha Provincial
  const [recolhaSearch, setRecolhaSearch] = useState('')
  const [recolhaProv, setRecolhaProv] = useState('')
  const [recolhaDist, setRecolhaDist] = useState('')
  const [recolhaCat, setRecolhaCat] = useState('')
  const [recolhaStatus, setRecolhaStatus] = useState('')
  const [recolhaVerification, setRecolhaVerification] = useState('')

  // Modal de inspecção detalhada dos 29 campos
  const [detailRecord, setDetailRecord] = useState(null)

  // Períodos de referência oficiais (12 Meses de Janeiro a Dezembro + Ano Completo)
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

  // Filtragem dinâmica para o Dashboard (suporta period e referencePeriod)
  const filteredDashboardRecords = useMemo(() => {
    return records.filter((r) => {
      const recPeriod = (r.period || r.referencePeriod || '').toLowerCase()
      const sel = (selectedPeriod || '').toLowerCase()
      let matchPeriod = true
      if (sel === 'todos' || !sel) {
        matchPeriod = true
      } else if (sel.includes('ano completo')) {
        matchPeriod = recPeriod.includes('2026') || !recPeriod
      } else {
        const monthWord = sel.split(' ')[0]
        matchPeriod = recPeriod.includes(monthWord) || recPeriod === sel
      }
      const matchProv =
        selectedProvince === 'Todas' || !selectedProvince
          ? true
          : r.province === selectedProvince
      const matchDist =
        selectedDistrict === 'Todos' || !selectedDistrict
          ? true
          : (r.district && r.district.toLowerCase().includes(selectedDistrict.toLowerCase()))
      const matchStatus =
        selectedStatus === 'Todos' || !selectedStatus
          ? true
          : r.status === selectedStatus
      return matchPeriod && matchProv && matchDist && matchStatus
    })
  }, [records, selectedPeriod, selectedProvince, selectedDistrict, selectedStatus])

  // Registos do período anterior (para comparação temporal dinâmica; suporta period e referencePeriod)
  const previousPeriodRecords = useMemo(() => {
    if (selectedPeriod === 'Outubro 2026') {
      return records.filter((r) => (r.period || r.referencePeriod || '').toLowerCase() === 'setembro 2026')
    }
    if (selectedPeriod === 'Setembro 2026') {
      return records.filter((r) => (r.period || r.referencePeriod || '').toLowerCase() === 'agosto 2026')
    }
    return []
  }, [records, selectedPeriod])

  // ── INDICADORES DINÂMICOS DA BARRA SUPERIOR E SECÇÃO 1 ──────────────────────
  const kpiTotal = filteredDashboardRecords.length
  const kpiHighRisk = filteredDashboardRecords.filter(
    (r) => r.impactPotential === 'Alto' || r.impactPotential === 'Crítico'
  ).length
  const kpiUrgent = filteredDashboardRecords.filter(
    (r) => r.priority === 'Urgente' || r.priority === 'Crítica'
  ).length
  const kpiValidated = filteredDashboardRecords.filter(
    (r) => r.status === 'Validado'
  ).length
  const kpiInAnalysis = filteredDashboardRecords.filter(
    (r) => r.status === 'Em análise' || r.status === 'Em validação'
  ).length
  const kpiAlerts = filteredDashboardRecords.filter(
    (r) => (r.priority === 'Urgente' || r.impactPotential === 'Crítico') && r.status !== 'Rejeitado'
  ).length

  // Contagem de províncias cobertas no filtro
  const coveredProvincesCount = useMemo(() => {
    return new Set(filteredDashboardRecords.map((r) => r.province)).size
  }, [filteredDashboardRecords])

  // ── 2. TENDÊNCIA GERAL DA SITUAÇÃO (DONUT CHART DINÂMICO) ─────────────────
  const trendData = useMemo(() => {
    const counts = {
      Melhoria: 0,
      Estável: 0,
      Agravamento: 0,
      'Situação mista': 0,
      'Sem dados': 0,
    }
    filteredDashboardRecords.forEach((r) => {
      const t = r.trend || 'Estável'
      if (counts[t] !== undefined) counts[t]++
      else counts['Estável']++
    })
    return [
      { name: 'Melhoria', value: counts['Melhoria'], color: '#10b981' },
      { name: 'Estável', value: counts['Estável'], color: '#1d4ed8' },
      { name: 'Agravamento', value: counts['Agravamento'], color: '#f59e0b' },
      { name: 'Situação mista', value: counts['Situação mista'], color: '#ef4444' },
      { name: 'Sem dados', value: counts['Sem dados'], color: '#94a3b8' },
    ]
  }, [filteredDashboardRecords])

  // ── 3. NÍVEL DE RISCO ESTRATÉGICO POR PROVÍNCIA (11 UNIDADES) ─────────────
  const provincialRiskData = useMemo(() => {
    return PROVINCES.map((prov) => {
      const provRecs = filteredDashboardRecords.filter((r) => r.province === prov)
      const total = provRecs.length
      if (total === 0) {
        return {
          name: prov,
          baixo: 0,
          moderado: 0,
          alto: 0,
          critico: 0,
          naoAvaliado: 100,
          predominant: 'Não avaliado',
          count: 0,
        }
      }
      let b = 0, m = 0, a = 0, c = 0, na = 0
      provRecs.forEach((r) => {
        const imp = r.impactPotential
        if (imp === 'Baixo') b++
        else if (imp === 'Moderado') m++
        else if (imp === 'Alto') a++
        else if (imp === 'Crítico') c++
        else na++
      })
      // Percentagens normalizadas
      const pctB = Math.round((b / total) * 100)
      const pctM = Math.round((m / total) * 100)
      const pctA = Math.round((a / total) * 100)
      const pctC = Math.round((c / total) * 100)
      const pctNA = 100 - (pctB + pctM + pctA + pctC)

      // Predominante
      let pred = 'Moderado'
      if (c > 0) pred = 'Crítico'
      else if (a > 0) pred = 'Alto'
      else if (m > 0) pred = 'Moderado'
      else if (b > 0) pred = 'Baixo'
      else pred = 'Não avaliado'

      return {
        name: prov,
        baixo: pctB,
        moderado: pctM,
        alto: pctA,
        critico: pctC,
        naoAvaliado: Math.max(0, pctNA),
        predominant: pred,
        count: total,
      }
    })
  }, [filteredDashboardRecords])

  // ── 4. PRINCIPAIS TEMAS ESTRATÉGICOS (BARRAS HORIZONTAIS) ─────────────────
  const strategicThemesData = useMemo(() => {
    const themeCounts = {}
    filteredDashboardRecords.forEach((r) => {
      const theme = r.category || 'Outros'
      themeCounts[theme] = (themeCounts[theme] || 0) + 1
    })

    const categoriesList = [
      { name: 'Infra-estruturas críticas', icon: Building2 },
      { name: 'Segurança pública', icon: Shield },
      { name: 'Economia e meios de subsistência', icon: TrendingUp },
      { name: 'Riscos ambientais', icon: Flame },
      { name: 'Fronteiras e dinâmica regional', icon: Radio },
      { name: 'Outros temas', icon: Layers },
    ]

    return categoriesList.map((cat) => {
      let count = themeCounts[cat.name] || 0
      if (cat.name === 'Outros temas') {
        count = Object.entries(themeCounts).reduce((acc, [k, v]) => {
          if (!categoriesList.some((c) => c.name === k)) return acc + v
          return acc
        }, 0)
      }
      return {
        ...cat,
        count,
      }
    })
  }, [filteredDashboardRecords])

  const maxThemeCount = useMemo(() => {
    const counts = strategicThemesData.map((t) => t.count)
    return Math.max(...counts, 1)
  }, [strategicThemesData])

  // ── 5. IMPACTO POTENCIAL (DONUT CHART) ────────────────────────────────────
  const impactData = useMemo(() => {
    const counts = {
      Crítico: 0,
      Alto: 0,
      Moderado: 0,
      Baixo: 0,
      'Não avaliado': 0,
    }
    filteredDashboardRecords.forEach((r) => {
      const imp = r.impactPotential || 'Moderado'
      if (counts[imp] !== undefined) counts[imp]++
      else counts['Não avaliado']++
    })
    return [
      { name: 'Crítico', value: counts['Crítico'], color: '#ef4444' },
      { name: 'Alto', value: counts['Alto'], color: '#f97316' },
      { name: 'Curto prazo', value: counts['Moderado'], color: '#eab308' },
      { name: 'Imediato', value: counts['Baixo'], color: '#10b981' },
      { name: 'Não avaliado', value: counts['Não avaliado'], color: '#94a3b8' },
    ]
  }, [filteredDashboardRecords])

  // ── 6. PRINCIPAIS RISCOS E AMEAÇAS (BARRAS HORIZONTAIS) ───────────────────
  const risksAndThreatsData = useMemo(() => {
    const counts = {
      'Instabilidade social': 0,
      'Conflitos e violência armada': 0,
      'Criminalidade organizada': 0,
      'Riscos de infra-estruturas críticas': 0,
      'Riscos ambientais e desastres': 0,
      'Outros riscos': 0,
    }

    filteredDashboardRecords.forEach((r) => {
      const text = ((r.worseningFactors || '') + ' ' + (r.description || '') + ' ' + (r.category || '')).toLowerCase()
      if (text.includes('social') || text.includes('urbana') || text.includes('tensão')) counts['Instabilidade social']++
      if (text.includes('armado') || text.includes('instabilidade') || text.includes('conflito')) counts['Conflitos e violência armada']++
      if (text.includes('crime') || text.includes('tráfico') || text.includes('transnacional')) counts['Criminalidade organizada']++
      if (text.includes('infra') || text.includes('serviços') || text.includes('pontes') || text.includes('mobilidade')) counts['Riscos de infra-estruturas críticas']++
      if (text.includes('clima') || text.includes('cheia') || text.includes('ambiental') || text.includes('sazonal')) counts['Riscos ambientais e desastres']++
      if (text.includes('logística') || text.includes('digital') || text.includes('outros')) counts['Outros riscos']++
    })

    return Object.entries(counts).map(([name, count]) => ({ name, count }))
  }, [filteredDashboardRecords])

  const maxThreatCount = useMemo(() => {
    return Math.max(...risksAndThreatsData.map((d) => d.count), 1)
  }, [risksAndThreatsData])

  // ── 7. CENÁRIOS PROSPECTIVOS DINÂMICOS ────────────────────────────────────
  const scenariosSummary = useMemo(() => {
    const likely = filteredDashboardRecords
      .map((r) => r.likelyScenario)
      .filter(Boolean)
    const alternative = filteredDashboardRecords
      .map((r) => r.alternativeScenario)
      .filter(Boolean)
    const uncertainties = filteredDashboardRecords
      .map((r) => r.informationGaps || r.worseningFactors)
      .filter(Boolean)

    return {
      likely:
        likely[0] ||
        'Estabilidade relativa, com persistência de focos de insegurança e pressão sobre serviços em áreas específicas.',
      alternative:
        alternative[0] ||
        'Agravamento da situação em zonas de conflito e aumento da criminalidade transnacional nas áreas fronteiriças.',
      uncertainties:
        uncertainties[0] ||
        'Evolução da situação regional, impacto de eventos climáticos e capacidade de resposta institucional integrada.',
    }
  }, [filteredDashboardRecords])

  // ── 8. RECOMENDAÇÕES ESTRATÉGICAS PRIORITÁRIAS ─────────────────────────────
  const prioritizedRecommendations = useMemo(() => {
    const list = filteredDashboardRecords
      .filter((r) => r.recommendation && r.recommendation.trim().length > 0)
      .sort((a, b) => {
        const pOrder = { Urgente: 3, Prioritária: 2, Normal: 1 }
        return (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0)
      })
      .slice(0, 5)

    if (list.length === 0) {
      return [
        'Reforçar o monitoramento e acompanhamento das províncias com risco elevado ou crítico.',
        'Integrar e validar informação de múltiplas fontes para apoio à decisão.',
        'Fortalecer a coordenação interinstitucional com forças e serviços no terreno.',
        'Melhorar a capacidade de antecipação e gestão de riscos emergentes.',
        'Promover o uso de tecnologia e análise de dados para produção de inteligência estratégica.',
      ]
    }
    return list.map((r) => r.recommendation)
  }, [filteredDashboardRecords])

  // ── FILTRAGEM PARA A ÁREA A (RECOLHA PROVINCIAL) ──────────────────────────
  const recolhaFiltered = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !recolhaSearch ||
        `${r.code} ${r.province} ${r.category} ${r.description} ${r.recommendation} ${r.reportingUnit}`
          .toLowerCase()
          .includes(recolhaSearch.toLowerCase())
      const matchProv = !recolhaProv || r.province === recolhaProv
      const matchDist = !recolhaDist || (r.district && r.district.toLowerCase().includes(recolhaDist.toLowerCase()))
      const matchCat = !recolhaCat || r.category === recolhaCat
      const matchStatus = !recolhaStatus || r.status === recolhaStatus
      const matchVerif = !recolhaVerification || r.verificationStatus === recolhaVerification
      return matchSearch && matchProv && matchDist && matchCat && matchStatus && matchVerif
    })
  }, [records, recolhaSearch, recolhaProv, recolhaDist, recolhaCat, recolhaStatus, recolhaVerification])

  // Data e hora de actualização dinâmica
  const currentFormattedTime = useMemo(() => {
    const d = new Date()
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${d.getFullYear()} às ${d.getHours().toString().padStart(2, '0')}:${d
      .getMinutes()
      .toString()
      .padStart(2, '0')}`
  }, [])

  return (
    <div className="space-y-4">
      {/* ── 1. CABEÇALHO INSTITUCIONAL OFICIAL UTIP (MÓDULO 1) ────────────────── */}
      <div className="bg-gradient-to-r from-[#07172b] via-[#0b213f] to-[#123157] text-white p-5 rounded-2xl border border-[#1b395b] shadow-2xl relative overflow-hidden">
        {/* Marca d'água de Moçambique e linhas elegantes */}
        <div className="absolute right-0 top-0 bottom-0 w-96 opacity-10 pointer-events-none flex items-center justify-end pr-6">
          <Globe2 size={240} className="text-sky-300" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10 border-b border-white/10 pb-4">
          {/* Lado Esquerdo: Identidade UTIP & Módulo 1 */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0f2747] border-2 border-[#C6A45C] flex items-center justify-center shadow-xl shrink-0">
              <Globe2 size={32} className="text-[#C6A45C]" />
            </div>
            <div className="border-l border-white/20 pl-4">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[11px] font-black uppercase tracking-widest text-[#C6A45C]">
                  MÓDULO 1
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#245B8F]/50 text-blue-200 border border-[#245B8F]/80">
                  Comandos Distrital, Provincial e Nacional
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                Inteligência Estratégica
              </h1>
            </div>
          </div>

          {/* Lado Direito: Lema Institucional de Moçambique */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block pr-3 border-r border-white/15">
              <div className="text-[11px] font-bold text-white tracking-wide">
                Informação Estratégica para uma Moçambique
              </div>
              <div className="text-[10px] text-[#C6A45C] font-semibold">
                mais Segura e Resiliente
              </div>
            </div>

            {/* Bandeira e Identidade de Moçambique */}
            <div className="w-12 h-8 rounded-lg overflow-hidden border border-white/20 shadow-md shrink-0 flex items-center justify-center bg-black/40">
              <span className="text-lg">🇲🇿</span>
            </div>
          </div>
        </div>

        {/* Barra Secundária de Navegação Interna do Módulo 1 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 relative z-10">
          <div className="flex items-center gap-1.5 bg-black/30 p-1.5 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'dashboard'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 size={14} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('nova_recolha')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'nova_recolha'
                  ? 'bg-[#C6A45C] text-[#07172b] shadow-md'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              <Plus size={14} /> Nova Recolha
            </button>
            <button
              onClick={() => setActiveTab('recolha')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'recolha'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ClipboardList size={14} /> Recolha Provincial
            </button>
            <button
              onClick={() => setActiveTab('instrucoes')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'instrucoes'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Info size={14} /> Instruções
            </button>
            <button
              onClick={() => setActiveTab('relatorios')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'relatorios'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText size={14} /> Relatórios
            </button>
            <button
              onClick={() => setActiveTab('infografico')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'infografico'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 size={14} /> Infográfico
            </button>
            <button
              onClick={() => setActiveTab('configuracoes')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                activeTab === 'configuracoes'
                  ? 'bg-[#245B8F] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal size={14} /> Configurações
            </button>
          </div>

          {/* Acções Rápidas */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportStrategicPDF(records, selectedPeriod)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
              title="Exportar Relatório PDF"
            >
              <Download size={14} /> PDF
            </button>
            <button
              onClick={() => exportModule1XLSX(records, 'Outubro 2026', 'UTIP_Modulo1_Inteligencia_Estrategica.xlsx')}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
              title="Exportar Base de Dados Excel"
            >
              <FileSpreadsheet size={14} /> Excel
            </button>
          </div>
        </div>
      </div>

      {/* ── BARRA DE FILTROS SUPERIORES E KPIS DINÂMICOS (EXACTA À IMAGEM) ─────── */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* 3 Filtros Dropdown Funcionais */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Período de Referência */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Calendar size={15} className="text-[#245B8F]" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">
                Período de Referência
              </span>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="bg-transparent font-bold text-slate-800 text-xs focus:outline-none cursor-pointer mt-0.5"
              >
                {availablePeriods.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                <option value="Todos">Todos os Períodos</option>
              </select>
            </div>
          </div>

          {/* Província */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <MapPin size={15} className="text-[#245B8F]" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">
                Província
              </span>
              <select
                value={selectedProvince}
                onChange={(e) => {
                  setSelectedProvince(e.target.value)
                  setSelectedDistrict('Todos')
                }}
                className="bg-transparent font-bold text-slate-800 text-xs focus:outline-none cursor-pointer mt-0.5"
              >
                <option value="Todas">Todas as Províncias</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Distrito (Ao lado de Província) */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Building2 size={15} className="text-[#245B8F]" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">
                Distrito
              </span>
              <select
                value={selectedDistrict}
                onChange={(e) => {
                  const d = e.target.value
                  setSelectedDistrict(d)
                  if (d !== 'Todos' && selectedProvince === 'Todas') {
                    const p = getProvinceForDistrict(d)
                    if (p) setSelectedProvince(p)
                  }
                }}
                className="bg-transparent font-bold text-slate-800 text-xs focus:outline-none cursor-pointer mt-0.5 min-w-[160px]"
              >
                <option value="Todos">
                  {selectedProvince === 'Todas' ? 'Todos os Distritos (Nacional)' : `Todos os Distritos (${selectedProvince})`}
                </option>
                {selectedProvince !== 'Todas' ? (
                  getDistrictsForProvince(selectedProvince).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))
                ) : (
                  Object.entries(getAllDistrictsGrouped()).map(([prov, dists]) => (
                    <optgroup key={prov} label={prov}>
                      {dists.map((d) => (
                        <option key={`${prov}-${d}`} value={d}>{d} ({prov})</option>
                      ))}
                    </optgroup>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Estado do Registo */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Shield size={15} className="text-[#245B8F]" />
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">
                Estado do Registo
              </span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent font-bold text-slate-800 text-xs focus:outline-none cursor-pointer mt-0.5"
              >
                <option value="Todos">Todos os Estados</option>
                {STRATEGIC_RECORD_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Botão Limpar Filtros */}
          {(selectedProvince !== 'Todas' || selectedDistrict !== 'Todos' || selectedStatus !== 'Todos' || selectedPeriod !== 'Outubro 2026') && (
            <button
              onClick={() => {
                setSelectedPeriod('Outubro 2026')
                setSelectedProvince('Todas')
                setSelectedDistrict('Todos')
                setSelectedStatus('Todos')
              }}
              className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-bold transition cursor-pointer"
            >
              Limpar Filtros
            </button>
          )}
        </div>

        {/* 4 Cards de Resumo Executivo (Calculados Dinamicamente da Imagem) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* N Registos */}
          <div className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl flex items-center gap-2.5 min-w-[110px]">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#163A5F] flex items-center justify-center shrink-0">
              <FileText size={16} />
            </div>
            <div>
              <div className="text-base font-black text-slate-900 leading-none">{kpiTotal}</div>
              <div className="text-[10px] text-slate-500 font-semibold uppercase mt-0.5">Registos</div>
            </div>
          </div>

          {/* Risco Alto */}
          <div className="bg-amber-50/70 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-2.5 min-w-[110px]">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={16} />
            </div>
            <div>
              <div className="text-base font-black text-amber-900 leading-none">{kpiHighRisk}</div>
              <div className="text-[10px] text-amber-800 font-semibold uppercase mt-0.5">Risco Alto</div>
            </div>
          </div>

          {/* Urgente */}
          <div className="bg-rose-50/70 border border-rose-200 px-3 py-2 rounded-xl flex items-center gap-2.5 min-w-[110px]">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <AlertCircle size={16} />
            </div>
            <div>
              <div className="text-base font-black text-rose-900 leading-none">{kpiUrgent}</div>
              <div className="text-[10px] text-rose-800 font-semibold uppercase mt-0.5">Urgente</div>
            </div>
          </div>

          {/* Validados */}
          <div className="bg-emerald-50/70 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-2.5 min-w-[110px]">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <div className="text-base font-black text-emerald-900 leading-none">{kpiValidated}</div>
              <div className="text-[10px] text-emerald-800 font-semibold uppercase mt-0.5">Validados</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTEÚDO PRINCIPAL DE ACORDO COM A ABA SELECCIONADA ─────────────────── */}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA: NOVA RECOLHA (FORMULÁRIO EMBUTIDO NO PRÓPRIO MÓDULO SEM POPUP)
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'nova_recolha' && (
        <div className="space-y-4">
          <StrategicInlineForm
            onSave={async (newRecord) => {
              await save('strategic', newRecord)
            }}
            onCancel={() => setActiveTab('recolha')}
          />
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA 1: DASHBOARD EXECUTIVO DE INTELIGÊNCIA ESTRATÉGICA (AS 9 SECÇÕES)
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'dashboard' && (
        <div className="space-y-4">
          {/* ── LINHA 1: SECÇÕES 1, 2, 3 ────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 1. VISÃO GERAL (5 cols) */}
            <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase flex items-center justify-between">
                    <span>1. Visão Geral</span>
                    <span className="text-[10px] font-bold text-[#C6A45C]">REPÚBLICA DE MOÇAMBIQUE</span>
                  </div>
                  <p className="text-[10.5px] text-slate-500">Síntese da situação estratégica nacional.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  {/* Mapa Oficial Interactivo */}
                  <div className="sm:col-span-7 flex justify-center">
                    <MozambiqueMap
                      selectedProvince={selectedProvince === 'Todas' ? null : selectedProvince}
                      onSelectProvince={(prov) => setSelectedProvince(prov || 'Todas')}
                      theme="light"
                      height={260}
                    />
                  </div>

                  {/* 5 Badges de Estado Territorial da Imagem de Referência */}
                  <div className="sm:col-span-5 space-y-2">
                    <div className="p-2.5 rounded-xl bg-[#0b213f] text-white flex items-center gap-2.5 shadow-sm">
                      <span className="text-base">🏴</span>
                      <div>
                        <div className="text-base font-black leading-none">{coveredProvincesCount}</div>
                        <div className="text-[9.5px] text-slate-300 font-semibold mt-0.5">Províncias analisadas</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#C6A45C]/15 border border-[#C6A45C]/40 text-[#6d5117] flex items-center gap-2.5">
                      <FileText size={18} className="text-[#C6A45C]" />
                      <div>
                        <div className="text-base font-black leading-none text-[#5c4412]">{records.length}</div>
                        <div className="text-[9.5px] font-bold mt-0.5">Registos recebidos</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#163A5F] flex items-center gap-2.5">
                      <CheckSquare size={18} className="text-[#1d64c2]" />
                      <div>
                        <div className="text-base font-black leading-none text-[#1d64c2]">{kpiValidated}</div>
                        <div className="text-[9.5px] text-slate-700 font-semibold mt-0.5">Registos validados</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 flex items-center gap-2.5">
                      <Clock size={18} className="text-slate-600" />
                      <div>
                        <div className="text-base font-black leading-none text-slate-800">{kpiInAnalysis}</div>
                        <div className="text-[9.5px] text-slate-600 font-semibold mt-0.5">Em análise</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-red-600 text-white flex items-center gap-2.5 shadow-xs">
                      <AlertCircle size={18} className="text-white shrink-0" />
                      <div>
                        <div className="text-base font-black leading-none">{kpiAlerts}</div>
                        <div className="text-[9.5px] font-bold uppercase tracking-wider mt-0.5">Alertas estratégicos</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 flex items-center justify-between mt-1">
                <span>Clique numa província no mapa para filtrar</span>
                <span className="text-[#163A5F] font-bold">{filteredDashboardRecords.length} registos no filtro</span>
              </div>
            </div>

            {/* 2. TENDÊNCIA GERAL DA SITUAÇÃO (3 cols) */}
            <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">2. Tendência Geral da Situação</div>
                  <p className="text-[10px] text-slate-500">Comparação com o período anterior.</p>
                </div>

                {/* Donut Chart com Total de Registos ao Centro */}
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
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Total de</span>
                    <span className="text-lg font-black text-slate-900 leading-none">{kpiTotal}</span>
                    <span className="text-[9px] text-slate-500 font-medium">Registos</span>
                  </div>
                </div>

                {/* Legenda com Cores e Contagens Exactas */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  {trendData.map((t) => (
                    <div key={t.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.color }}></span>
                        <span className="text-slate-600 text-[11px] font-medium">{t.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 text-xs">{t.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2 flex items-center justify-between">
                <span>Variação analítica temporal</span>
                {previousPeriodRecords.length > 0 && (
                  <span className="text-emerald-600 font-bold text-[10px]">Dados históricos activos</span>
                )}
              </div>
            </div>

            {/* 3. NÍVEL DE RISCO ESTRATÉGICO (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">3. Nível de Risco Estratégico</div>
                  <p className="text-[10px] text-slate-500">Classificação do risco predominante por província.</p>
                </div>

                {/* Barras Horizontais Empilhadas das 11 Províncias */}
                <div className="space-y-1.5 text-xs">
                  {provincialRiskData.map((p) => (
                    <div key={p.name} className="flex items-center justify-between gap-2">
                      <div className="w-36 shrink-0">
                        <span
                          onClick={() => setSelectedProvince(p.name)}
                          className="text-[10.5px] font-semibold text-slate-700 block truncate hover:text-[#163A5F] hover:underline cursor-pointer"
                          title={`Ver detalhes de ${p.name} (Risco: ${p.predominant})`}
                        >
                          {p.name}
                        </span>
                        <span
                          className="text-[8.5px] text-slate-400 block truncate"
                          title={`Distritos de ${p.name}: ${getDistrictsForProvince(p.name).join(', ')}`}
                        >
                          {getDistrictsForProvince(p.name).slice(0, 3).join(', ')}...
                        </span>
                      </div>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden flex">
                        {p.baixo > 0 && <div style={{ width: `${p.baixo}%` }} className="bg-emerald-500 h-full" title={`Baixo: ${p.baixo}%`}></div>}
                        {p.moderado > 0 && <div style={{ width: `${p.moderado}%` }} className="bg-amber-400 h-full" title={`Moderado: ${p.moderado}%`}></div>}
                        {p.alto > 0 && <div style={{ width: `${p.alto}%` }} className="bg-orange-500 h-full" title={`Alto: ${p.alto}%`}></div>}
                        {p.critico > 0 && <div style={{ width: `${p.critico}%` }} className="bg-red-600 h-full" title={`Crítico: ${p.critico}%`}></div>}
                        {p.naoAvaliado > 0 && <div style={{ width: `${p.naoAvaliado}%` }} className="bg-slate-300 h-full" title={`Não avaliado: ${p.naoAvaliado}%`}></div>}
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

          {/* ── LINHA 2: SECÇÕES 4, 5, 6 ────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 4. PRINCIPAIS TEMAS ESTRATÉGICOS (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">4. Principais Temas Estratégicos</div>
                  <p className="text-[10px] text-slate-500">Número de registos por tema.</p>
                </div>

                <div className="space-y-2">
                  {strategicThemesData.map((th) => {
                    const IconComponent = th.icon || Layers
                    return (
                      <div key={th.name} className="flex items-center justify-between text-xs gap-2">
                        <div className="flex items-center gap-1.5 w-48 truncate">
                          <IconComponent size={13} className="text-[#163A5F] shrink-0" />
                          <span className="text-slate-700 font-medium text-[10.5px] truncate">{th.name}</span>
                        </div>
                        <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                          <div
                            className="h-full bg-[#163A5F] rounded transition-all duration-500"
                            style={{ width: `${(th.count / maxThemeCount) * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-slate-800 text-xs w-5 text-right">{th.count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Temas prioritários identificados nas províncias
              </div>
            </div>

            {/* 5. IMPACTO POTENCIAL (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-2">
                  <div className="text-xs font-black text-[#163A5F] uppercase">5. Impacto Potencial</div>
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
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Total de</span>
                    <span className="text-lg font-black text-slate-900 leading-none">{kpiTotal}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                  {impactData.map((imp) => (
                    <div key={imp.name} className="flex items-center justify-between p-1 bg-slate-50 rounded">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: imp.color }}></span>
                        <span className="text-[10.5px] text-slate-700 truncate">{imp.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 text-xs">{imp.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Escala de severidade analítica agregada
              </div>
            </div>

            {/* 6. PRINCIPAIS RISCOS E AMEAÇAS (4 cols) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">6. Principais Riscos e Ameaças</div>
                  <p className="text-[10px] text-slate-500">Categorias mais referidas pelos respondentes.</p>
                </div>

                <div className="space-y-2">
                  {risksAndThreatsData.map((rt) => (
                    <div key={rt.name} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-700 font-medium text-[10.5px] truncate w-48">{rt.name}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-[#1d64c2] rounded transition-all duration-500"
                          style={{ width: `${(rt.count / maxThreatCount) * 100}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-slate-800 text-xs w-4 text-right">{rt.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Ameaças prioritárias de segurança e vulnerabilidade
              </div>
            </div>
          </div>

          {/* ── LINHA 3: SECÇÕES 7, 8 ───────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 7. CENÁRIOS PROSPECTIVOS (6 cols) */}
            <div className="lg:col-span-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">7. Cenários Prospectivos</div>
                  <p className="text-[10px] text-slate-500">Síntese dos cenários para o próximo período.</p>
                </div>

                <div className="space-y-2.5">
                  {/* Cenário Mais Provável */}
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs">
                    <div className="font-black text-emerald-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <TrendingUp size={14} className="text-emerald-700" /> CENÁRIO MAIS PROVÁVEL
                    </div>
                    <p className="text-[11px] text-emerald-950 mt-1 leading-relaxed">
                      {scenariosSummary.likely}
                    </p>
                  </div>

                  {/* Cenário Alternativo */}
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                    <div className="font-black text-amber-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <Radio size={14} className="text-amber-700" /> CENÁRIO ALTERNATIVO
                    </div>
                    <p className="text-[11px] text-amber-950 mt-1 leading-relaxed">
                      {scenariosSummary.alternative}
                    </p>
                  </div>

                  {/* Principais Incertezas */}
                  <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs">
                    <div className="font-black text-rose-800 flex items-center gap-1.5 uppercase text-[10.5px]">
                      <AlertTriangle size={14} className="text-rose-700" /> PRINCIPAIS INCERTEZAS
                    </div>
                    <p className="text-[11px] text-rose-950 mt-1 leading-relaxed">
                      {scenariosSummary.uncertainties}
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Projecção prospectiva para tomada de decisão fundamentada
              </div>
            </div>

            {/* 8. RECOMENDAÇÕES ESTRATÉGICAS (6 cols) */}
            <div className="lg:col-span-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-2 mb-3">
                  <div className="text-xs font-black text-[#163A5F] uppercase">8. Recomendações Estratégicas</div>
                  <p className="text-[10px] text-slate-500">Medidas propostas com base na análise dos dados.</p>
                </div>

                <div className="space-y-2 text-xs">
                  {prioritizedRecommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition border border-slate-100">
                      <span className="w-5 h-5 rounded-full bg-[#163A5F] text-white flex items-center justify-center font-black text-[11px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-800 leading-snug font-medium">
                        {rec}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9.5px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                Directrizes de apoio à decisão do Comando Geral da PRM / UTIP
              </div>
            </div>
          </div>

          {/* ── LINHA 4: SECÇÃO 9 (PRODUTOS ESPERADOS DO MÓDULO 1) ───────────────── */}
          <div className="bg-gradient-to-r from-[#07172b] to-[#123157] text-white p-4 rounded-2xl border border-[#1b395b] shadow-md">
            <div className="text-xs font-black text-[#C6A45C] uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>9. Produtos Esperados do Módulo 1</span>
              <span className="text-[10px] text-slate-300 font-normal">Clique para gerar ou aceder</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <button
                onClick={() => exportStrategicPDF(records, selectedPeriod)}
                className="bg-[#102d54] p-3 rounded-xl border border-white/10 flex items-center gap-3 hover:bg-[#184175] transition text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Relatório Estratégico</div>
                  <div className="text-[9.5px] text-slate-300">Documento Oficial PDF</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setSelectedStatus('Todos')
                  setActiveTab('recolha')
                  setRecolhaSearch('Urgente')
                }}
                className="bg-[#102d54] p-3 rounded-xl border border-white/10 flex items-center gap-3 hover:bg-[#184175] transition text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Bell size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Alerta Estratégico</div>
                  <div className="text-[9.5px] text-slate-300">Registo de Alertas</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('dashboard')
                  setSelectedProvince('Todas')
                }}
                className="bg-[#102d54] p-3 rounded-xl border border-white/10 flex items-center gap-3 hover:bg-[#184175] transition text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <TrendingUp size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Mapa de Tendências</div>
                  <div className="text-[9.5px] text-slate-300">Análise Espacial</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('dashboard')
                  window.scrollTo({ top: 600, behavior: 'smooth' })
                }}
                className="bg-[#102d54] p-3 rounded-xl border border-white/10 flex items-center gap-3 hover:bg-[#184175] transition text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Network size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Análise de Cenários</div>
                  <div className="text-[9.5px] text-slate-300">Matriz Prospectiva</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab('dashboard')
                  window.scrollTo({ top: 700, behavior: 'smooth' })
                }}
                className="bg-[#102d54] p-3 rounded-xl border border-white/10 flex items-center gap-3 hover:bg-[#184175] transition text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#C6A45C]/20 text-[#C6A45C] flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Recomendações</div>
                  <div className="text-[9.5px] text-slate-300">Apoio à Decisão</div>
                </div>
              </button>
            </div>
          </div>

          {/* Infográfico embutido no separador de Relatórios */}
          <div className="mt-6">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3 pb-2 border-b border-slate-200">
              Painel Infográfico — Visualização dos Dados do Módulo 1
            </div>
            <Module1InfographicReport records={records.length ? records : []} />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA 2: RECOLHA PROVINCIAL (ÁREA A — 29 CAMPOS BASEADOS NO EXCEL)
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'recolha' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-0">
          {/* Header da Área de Recolha */}
          <div className="p-4 bg-gradient-to-r from-[#07172b] to-[#163A5F] text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                Área A — Recolha de Informação Estratégica Provincial
              </div>
              <h2 className="text-base md:text-lg font-black text-white">
                Questionário Oficial Padronizado (29 Campos — Grupos A a F)
              </h2>
              <p className="text-xs text-slate-300">
                Cobertura das 11 províncias de Moçambique: Niassa a Cidade de Maputo.
              </p>
            </div>

            <button
              onClick={() => onOpenModal('strategic')}
              className="px-4 py-2 bg-[#C6A45C] hover:bg-[#b08f47] text-[#07172b] font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto"
            >
              <Plus size={16} /> Preencher Novo Questionário
            </button>
          </div>

          {/* Barra de Filtros da Recolha */}
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex-1 max-w-sm relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar por código, província, tema, recomendação..."
                value={recolhaSearch}
                onChange={(e) => setRecolhaSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={recolhaProv}
                onChange={(e) => {
                  setRecolhaProv(e.target.value)
                  setRecolhaDist('')
                }}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              >
                <option value="">Todas as Províncias</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              {/* Distrito (Ao lado de Província) */}
              <select
                value={recolhaDist}
                onChange={(e) => setRecolhaDist(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              >
                <option value="">Todos os Distritos</option>
                {getDistrictsForProvince(recolhaProv).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={recolhaCat}
                onChange={(e) => setRecolhaCat(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              >
                <option value="">Todos os Temas</option>
                {STRATEGIC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                value={recolhaVerification}
                onChange={(e) => setRecolhaVerification(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              >
                <option value="">Verificação (Todas)</option>
                {STRATEGIC_VERIFICATION_STATES.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>

              <select
                value={recolhaStatus}
                onChange={(e) => setRecolhaStatus(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#245B8F]"
              >
                <option value="">Estado (Todos)</option>
                {STRATEGIC_RECORD_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              {(recolhaSearch || recolhaProv || recolhaDist || recolhaCat || recolhaStatus || recolhaVerification) && (
                <button
                  onClick={() => {
                    setRecolhaSearch('')
                    setRecolhaProv('')
                    setRecolhaDist('')
                    setRecolhaCat('')
                    setRecolhaStatus('')
                    setRecolhaVerification('')
                  }}
                  className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg font-bold cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Tabela dos 29 Campos de Recolha */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0b213f] text-white uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-3 py-2.5">Código / ID</th>
                  <th className="px-3 py-2.5">Província / Distrito</th>
                  <th className="px-3 py-2.5">Período</th>
                  <th className="px-3 py-2.5">Tema Estratégico</th>
                  <th className="px-3 py-2.5">Tendência</th>
                  <th className="px-3 py-2.5">Impacto</th>
                  <th className="px-3 py-2.5">Prioridade</th>
                  <th className="px-3 py-2.5">Verificação</th>
                  <th className="px-3 py-2.5">Estado</th>
                  <th className="px-3 py-2.5 text-right">Acções</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recolhaFiltered.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-4 py-10 text-center text-slate-400">
                      Nenhum questionário provincial encontrado para os critérios seleccionados.
                    </td>
                  </tr>
                ) : (
                  recolhaFiltered.map((item) => (
                    <tr key={item.id || item.code} className="hover:bg-slate-50 transition">
                      <td className="px-3 py-2.5 font-mono font-bold text-slate-800">
                        {item.code}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#163A5F]">{item.province}</div>
                        {item.district && (
                          <div className="text-[10px] text-slate-500 font-medium">{item.district}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 font-medium whitespace-nowrap">
                        {item.period || 'Outubro 2026'}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 truncate max-w-[200px]" title={item.category}>
                        {item.category}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.trend === 'Melhoria'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.trend === 'Agravamento'
                            ? 'bg-amber-100 text-amber-800'
                            : item.trend === 'Situação mista'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {item.trend}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-semibold">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.impactPotential === 'Crítico'
                            ? 'bg-red-100 text-red-800'
                            : item.impactPotential === 'Alto'
                            ? 'bg-orange-100 text-orange-800'
                            : item.impactPotential === 'Moderado'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {item.impactPotential}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <PriorityBadge priority={item.priority || 'Normal'} />
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.verificationStatus === 'Verificado'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {item.verificationStatus || 'Em análise'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <ValidationBadge status={item.status} />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setDetailRecord(item)}
                            className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                            title="Ver Todos os 29 Campos"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => onEditRecord('strategic', item)}
                            className="p-1 rounded hover:bg-blue-100 text-[#245B8F] cursor-pointer"
                            title="Editar Questionário"
                          >
                            <Edit2 size={14} />
                          </button>
                          {item.status !== 'Validado' && (
                            <button
                              onClick={() => onUpdateStatus('strategic', item.id, 'Validado')}
                              className="p-1 rounded hover:bg-emerald-100 text-emerald-600 cursor-pointer"
                              title="Validar Institucionalmente"
                            >
                              <CheckCircle2 size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (window.confirm(`Eliminar o questionário ${item.code}?`)) {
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
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA 3: INSTRUÇÕES (ÁREA B — FIEL AO EXCEL ORIGINAL)
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'instrucoes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider">
              Área B — Normas Institucionais Oficiais
            </div>
            <h2 className="text-xl font-black text-[#163A5F]">
              UTIP — MÓDULO 1: INTELIGÊNCIA ESTRATÉGICA • Instruções de Preenchimento
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Directrizes técnicas para os responsáveis provinciais e analistas da Polícia da República de Moçambique.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Objectivo */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <Globe2 size={16} className="text-[#C6A45C]" /> 1. Objectivo da Recolha
              </div>
              <p className="text-slate-600 leading-relaxed">
                Recolher dados estratégicos provinciais padronizados para análise de tendências, identificação de riscos, projecção de cenários prospectivos e suporte fundamentado à tomada de decisão policial e governamental.
              </p>
            </div>

            {/* Cobertura Territorial */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <MapPin size={16} className="text-[#245B8F]" /> 2. Cobertura Territorial (11 Unidades)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Abrange obrigatoriamente as 11 unidades territoriais da República de Moçambique: Niassa, Cabo Delgado, Nampula, Zambézia, Tete, Manica, Sofala, Inhambane, Gaza, Província de Maputo e Cidade de Maputo. Cada registo mantém identificação de origem territorial.
              </p>
            </div>

            {/* Periodicidade */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <Calendar size={16} className="text-[#245B8F]" /> 3. Periodicidade de Consolidação
              </div>
              <p className="text-slate-600 leading-relaxed">
                Preencher conforme a frequência seleccionada: <strong>Diário</strong>, <strong>Semanal</strong>, <strong>Mensal</strong> ou <strong>Trimestral</strong>. Recomenda-se consolidação mensal regular e actualização extraordinária imediata em situações de emergência ou alerta.
              </p>
            </div>

            {/* Fontes Autorizadas */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <Shield size={16} className="text-[#245B8F]" /> 4. Fontes de Informação e Evidências
              </div>
              <p className="text-slate-600 leading-relaxed">
                Registar exclusivamente fontes autorizadas e referências documentais institucionais. É estritamente obrigatório distinguir entre informação comunicada / preliminar e informação formalmente verificada.
              </p>
            </div>

            {/* Critérios de Classificação */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <SlidersHorizontal size={16} className="text-[#245B8F]" /> 5. Critérios de Classificação e Risco
              </div>
              <p className="text-slate-600 leading-relaxed">
                A classificação do impacto (Baixo, Moderado, Alto, Crítico) e da tendência (Melhoria, Estável, Agravamento, Situação mista) deve seguir critérios objectivos aprovados. O impacto potencial não deve ser confundido com o horizonte temporal.
              </p>
            </div>

            {/* Confiança Analítica */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <CheckSquare size={16} className="text-[#245B8F]" /> 6. Avaliação da Confiança Analítica
              </div>
              <p className="text-slate-600 leading-relaxed">
                A confiança analítica (Baixa, Média, Alta, Muito Alta) deve reflectir a qualidade das evidências recolhidas, a credibilidade das fontes e a consistência metodológica da análise, e não a mera impressão subjectiva do analista.
              </p>
            </div>

            {/* Protecção da Informação */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <Lock size={16} className="text-rose-600" /> 7. Protecção de Dados e Sigilo
              </div>
              <p className="text-slate-600 leading-relaxed">
                Não introduzir nomes civis particulares, contactos telefónicos individuais ou itinerários tácticos operacionais confidenciais. O sistema destina-se a dados estratégicos agregados com controlo de acesso baseado em perfis (RBAC).
              </p>
            </div>

            {/* Fluxo de Validação */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#163A5F] flex items-center gap-1.5 text-sm">
                <FileCheck size={16} className="text-emerald-600" /> 8. Processo de Verificação e Validação
              </div>
              <p className="text-slate-600 leading-relaxed">
                <strong>Pendente:</strong> registo inserido mas não revisto; <strong>Em análise:</strong> sob apreciação técnica; <strong>Validado:</strong> formalmente aprovado pelo responsável institucional ou Comandante UTIP; <strong>Rejeitado:</strong> devolvido com ressalvas.
              </p>
            </div>
          </div>

          {/* Aviso Oficial Sobre Dados Simulados */}
          <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs space-y-1.5">
            <div className="font-black text-amber-950 uppercase flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-700" /> AVISO INSTITUCIONAL OFICIAL — DADOS SIMULADOS DIDÁCTICOS
            </div>
            <p className="leading-relaxed">
              Os registos pré-carregados na folha <em>Recolha Provincial</em> são exemplos didácticos e simulados para demonstração funcional do sistema. Não representam ocorrências reais nem estatísticas oficiais da República de Moçambique. A substituição por dados reais deverá ocorrer exclusivamente após recolha provincial autorizada, conferência de evidências e validação pelo Comando UTIP.
            </p>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA 4: RELATÓRIOS E PRODUTOS DO MÓDULO 1
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'relatorios' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-[#C6A45C] uppercase">
                Produtos Estratégicos Oficiais
              </div>
              <h2 className="text-lg font-black text-[#163A5F]">
                Emissão e Exportação de Produtos de Inteligência (Módulo 1)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <FileText size={24} className="text-[#245B8F] mb-2" />
                <h3 className="font-bold text-slate-800 text-sm">Relatório de Inteligência Estratégica</h3>
                <p className="text-slate-500 mt-1">
                  Relatório executivo consolidado com síntese de tendências, distribuição por província e recomendações.
                </p>
              </div>
              <button
                onClick={() => exportStrategicPDF(records, selectedPeriod)}
                className="mt-4 px-3 py-2 bg-[#245B8F] hover:bg-[#1a446c] text-white font-bold rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download size={14} /> Descarregar PDF Oficial
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <FileSpreadsheet size={24} className="text-emerald-600 mb-2" />
                <h3 className="font-bold text-slate-800 text-sm">Base de Dados Completa (Excel)</h3>
                <p className="text-slate-500 mt-1">
                  Exportação integral de todos os 29 campos de recolha provincial para auditoria e arquivo.
                </p>
              </div>
              <button
                onClick={() => exportModule1XLSX(records, 'Outubro 2026', 'UTIP_Modulo1_Inteligencia_Estrategica.xlsx')}
                className="mt-4 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download size={14} /> Exportar Ficheiro Excel
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <Bell size={24} className="text-amber-600 mb-2" />
                <h3 className="font-bold text-slate-800 text-sm">Ficha de Alertas Estratégicos</h3>
                <p className="text-slate-500 mt-1">
                  Listagem prioritária de províncias com risco elevado ou classificação urgente.
                </p>
              </div>
              <button
                onClick={() => exportCSV(records.filter((r) => r.priority === 'Urgente' || r.impactPotential === 'Crítico'), 'Alertas_Estrategicos.csv')}
                className="mt-4 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download size={14} /> Exportar Alertas (CSV)
              </button>
            </div>
          </div>

          {/* Infográfico embutido no separador de Relatórios */}
          <div className="mt-6">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3 pb-2 border-b border-slate-200">
              Painel Infográfico — Visualização dos Dados do Módulo 1
            </div>
            <Module1InfographicReport records={records.length ? records : []} />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA INFOGRÁFICO — Painel Visual Institucional M1
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'infografico' && (
        <div className="space-y-4">
          <Module1InfographicReport records={records.length ? records : []} />
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          ABA 5: CONFIGURAÇÕES E PARÂMETROS
      ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'configuracoes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4 text-xs">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-lg font-black text-[#163A5F]">
              Parâmetros e Governação do Módulo 1
            </h2>
            <p className="text-slate-500">
              Configurações de integridade analítica e taxonomia institucional UTIP.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800">11 Províncias Monitorizadas:</span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {PROVINCES.join(' • ')}
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800">Regras de Validação:</span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Registos rejeitados não são contabilizados como validados. Todo o cálculo é dinâmico a partir dos registos guardados.
              </p>
            </div>
          </div>

          {/* Infográfico embutido no separador de Relatórios */}
          <div className="mt-6">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3 pb-2 border-b border-slate-200">
              Painel Infográfico — Visualização dos Dados do Módulo 1
            </div>
            <Module1InfographicReport records={records.length ? records : []} />
          </div>
        </div>
      )}

      {/* ── MODAL DE INSPECÇÃO DETALHADA DOS 29 CAMPOS DE UM REGISTO ───────────── */}
      {detailRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 my-8">
            <div className="bg-[#0b213f] text-white p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C6A45C]">
                  Questionário Oficial de Inteligência Estratégica • 29 Campos
                </div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <span>{detailRecord.code}</span>
                  <span className="text-slate-400 font-normal">| {detailRecord.province}</span>
                </h3>
              </div>
              <button
                onClick={() => setDetailRecord(null)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Grupo A */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo A — Identificação e Localização
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[11px]">
                  <div><span className="text-slate-400">1. ID/Código:</span> <div className="font-mono font-bold text-slate-800">{detailRecord.code}</div></div>
                  <div><span className="text-slate-400">2. Periodicidade:</span> <div className="font-bold text-slate-800">{detailRecord.periodicity || 'Mensal'}</div></div>
                  <div><span className="text-slate-400">2b. Período:</span> <div className="font-bold text-slate-800">{detailRecord.period}</div></div>
                  <div><span className="text-slate-400">3. Província:</span> <div className="font-bold text-[#163A5F]">{detailRecord.province}</div></div>
                  <div><span className="text-slate-400">4. Distrito / Área:</span> <div className="font-medium text-slate-700">{detailRecord.district || 'Área agregada'}</div></div>
                  <div><span className="text-slate-400">5. Data Recolha:</span> <div className="font-medium text-slate-700">{detailRecord.collectionDate}</div></div>
                  <div className="col-span-2 md:col-span-3"><span className="text-slate-400">6. Unidade Responsável:</span> <div className="font-medium text-slate-700">{detailRecord.reportingUnit}</div></div>
                </div>
              </div>

              {/* Grupo B */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo B — Situação Estratégica
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                  <div><span className="text-slate-400">7. Tema:</span> <div className="font-bold text-slate-800">{detailRecord.category}</div></div>
                  <div><span className="text-slate-400">9. Tendência:</span> <div className="font-bold text-slate-800">{detailRecord.trend}</div></div>
                  <div><span className="text-slate-400">10. Horizonte:</span> <div className="font-bold text-slate-800">{detailRecord.timeHorizon}</div></div>
                  <div><span className="text-slate-400">11. Impacto:</span> <div className="font-bold text-slate-800">{detailRecord.impactPotential}</div></div>
                </div>
                <div className="pt-1">
                  <span className="text-slate-400 text-[11px]">8. Descrição da Situação:</span>
                  <p className="mt-0.5 p-2 bg-white rounded border border-slate-200 text-slate-800 leading-relaxed">
                    {detailRecord.description}
                  </p>
                </div>
              </div>

              {/* Grupo C */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo C — Análise de Riscos e Factores
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  <div><span className="text-slate-400">12. Riscos Identificados:</span> <div className="font-medium text-slate-800">{detailRecord.strategicRisks || '1'}</div></div>
                  <div><span className="text-slate-400">16. Mudanças Período Anterior:</span> <div className="font-medium text-slate-800">{detailRecord.changesFromPreviousPeriod || 'Sem alteração significativa'}</div></div>
                  <div><span className="text-slate-400">13. Factores de Agravamento:</span> <div className="font-medium text-slate-800">{detailRecord.worseningFactors || 'N/A'}</div></div>
                  <div><span className="text-slate-400">14. Factores de Mitigação:</span> <div className="font-medium text-slate-800">{detailRecord.mitigationFactors || 'N/A'}</div></div>
                  <div className="col-span-1 md:col-span-2"><span className="text-slate-400">15. Sectores Afectados:</span> <div className="font-medium text-slate-800">{detailRecord.affectedSectors || 'N/A'}</div></div>
                </div>
              </div>

              {/* Grupo D */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo D — Evidências e Credibilidade
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                  <div className="md:col-span-2"><span className="text-slate-400">17. Evidências / Fontes:</span> <div className="font-medium text-slate-800">{detailRecord.evidenceSources || 'Relatórios administrativos'}</div></div>
                  <div><span className="text-slate-400">18. Estado Verificação:</span> <div className="font-bold text-slate-800">{detailRecord.verificationStatus || 'Em análise'}</div></div>
                  <div><span className="text-slate-400">19. Confiança:</span> <div className="font-bold text-slate-800">{detailRecord.confidence || 'Média'}</div></div>
                </div>
              </div>

              {/* Grupo E */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo E — Planeamento Prospectivo e Decisão
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  <div><span className="text-slate-400">20. Prioridade:</span> <div className="font-bold text-slate-800">{detailRecord.priority || 'Prioritária'}</div></div>
                  <div><span className="text-slate-400">25. Produto Requerido:</span> <div className="font-medium text-slate-800">{detailRecord.requiredProduct || 'Relatório estratégico'}</div></div>
                  <div><span className="text-slate-400">21. Cenário Provável:</span> <div className="font-medium text-slate-800">{detailRecord.likelyScenario || 'Continuidade'}</div></div>
                  <div><span className="text-slate-400">22. Cenário Alternativo:</span> <div className="font-medium text-slate-800">{detailRecord.alternativeScenario || 'N/A'}</div></div>
                  <div><span className="text-slate-400">23. Lacunas de Informação:</span> <div className="font-medium text-slate-800">{detailRecord.informationGaps || 'N/A'}</div></div>
                  <div><span className="text-slate-400">24. Recomendação Estratégica:</span> <div className="font-bold text-slate-800">{detailRecord.recommendation || 'N/A'}</div></div>
                </div>
              </div>

              {/* Grupo F */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#163A5F] text-[11px] uppercase border-b border-slate-200 pb-1">
                  Grupo F — Controlo, Validação e Auditoria
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                  <div><span className="text-slate-400">26. Estado do Registo:</span> <div className="font-bold text-slate-800">{detailRecord.status}</div></div>
                  <div><span className="text-slate-400">27. Validador:</span> <div className="font-medium text-slate-800">{detailRecord.validatedBy || 'Comandante UTIP'}</div></div>
                  <div><span className="text-slate-400">28. Próxima Revisão:</span> <div className="font-medium text-slate-800">{detailRecord.nextReviewDate || 'N/A'}</div></div>
                  <div className="col-span-1 md:col-span-3"><span className="text-slate-400">29. Observações:</span> <div className="font-medium text-slate-700">{detailRecord.notes || 'N/A'}</div></div>
                </div>
              </div>

              {/* Acções do Modal */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div className="text-[10px] text-slate-400">
                  Questionário Institucional UTIP • República de Moçambique
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDetailRecord(null)}
                    className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                  {detailRecord.status !== 'Validado' && (
                    <button
                      onClick={() => {
                        onUpdateStatus('strategic', detailRecord.id, 'Validado')
                        setDetailRecord({ ...detailRecord, status: 'Validado' })
                      }}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 size={14} /> Validar Registo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Infográfico embutido no separador de Relatórios */}
          <div className="mt-6">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3 pb-2 border-b border-slate-200">
              Painel Infográfico — Visualização dos Dados do Módulo 1
            </div>
            <Module1InfographicReport records={records.length ? records : []} />
          </div>
        </div>
      )}

      {/* ── RODAPÉ INSTITUCIONAL OFICIAL ───────────────────────────────────────── */}
      <div className="bg-[#0b213f] text-white p-3.5 rounded-2xl border border-[#1b395b] text-xs flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-slate-200">
          <Shield size={16} className="text-[#C6A45C]" />
          <span>UTIP — Inteligência para um País mais Seguro</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-300">
          <RefreshCw size={13} className="text-sky-400" />
          <span>Última actualização: {currentFormattedTime}</span>
        </div>
        <div className="text-[10px] text-[#C6A45C] font-semibold">
          Módulo 1 | Versão 1.0
        </div>
      </div>
    </div>
  )
}
