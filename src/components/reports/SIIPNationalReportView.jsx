import React, { useState } from 'react'
import {
  Shield,
  Download,
  Printer,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Info,
  MapPin,
  Clock,
  ChevronRight,
  Sparkles,
  BarChart3,
  Layers,
  ArrowRight,
  Lock,
  Cpu,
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
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { calculateProvincialSecurityStats } from '../../services/securityAnalytics'
import { exportXLSX } from '../../services/exportService'

export default function SIIPNationalReportView({
  allData = {},
  period = 'Mai 2026 – Out 2026',
  comparisonPeriod = 'Nov 2025 – Abr 2026',
  author = 'João Nhancume',
  approver = 'João Nhancume',
  onClose,
}) {
  const { totalOccurrences, stats, nationalRisk, nationalResponse, nationalConfidence } =
    calculateProvincialSecurityStats(allData)

  const [pdfLoading, setPdfLoading] = useState(false)

  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = async () => {
    setPdfLoading(true)
    try {
      const token = localStorage.getItem('utip_token') || localStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`

      const res = await fetch('/api/reports/siip-national', {
        method: 'POST',
        headers,
        body: JSON.stringify({ format: 'pdf', period }),
      })

      if (res.ok) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `SIIP-UTIP-${period || new Date().getFullYear()}.pdf`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        window.print()
      }
    } catch (err) {
      console.error('Erro ao exportar PDF:', err)
      window.print()
    } finally {
      setPdfLoading(false)
    }
  }

  const handleExportExcel = () => {
    const rows = stats.map((s) => ({
      'N.º de Ordem': s.index,
      'Província': s.province,
      'Total de Ocorrências': s.occurrences,
      'Variação Percentual (%)': s.variation,
      'Peso das Ocorrências (%)': `${s.peso}%`,
      'Pontuação de Pressão de Risco': s.risk,
      'Capacidade de Resposta': s.response,
      'Nível de Segurança': s.securityLevel,
      'Categoria Mais Frequente': s.dominantCrime,
    }))
    exportXLSX(rows, `SIIP_UTIP_Relatorio_Nacional_09_Anexos_${period.replace(/\s+/g, '_')}.xlsx`, '09 Anexos Estatísticos')
  }

  // 1. Dados para os gráficos
  const monthlyCrimeTrend = [
    { month: 'Mai 2026', Furto: 610, Roubo: 420, Homicídio: 260, Ofensas: 250, Outros: 1540 },
    { month: 'Jun 2026', Furto: 630, Roubo: 435, Homicídio: 275, Ofensas: 265, Outros: 1610 },
    { month: 'Jul 2026', Furto: 650, Roubo: 445, Homicídio: 280, Ofensas: 270, Outros: 1680 },
    { month: 'Ago 2026', Furto: 680, Roubo: 460, Homicídio: 295, Ofensas: 280, Outros: 1720 },
    { month: 'Set 2026', Furto: 640, Roubo: 430, Homicídio: 270, Ofensas: 260, Outros: 1650 },
    { month: 'Out 2026', Furto: 620, Roubo: 420, Homicídio: 265, Ofensas: 255, Outros: 1620 },
  ]

  const crimesRankHorizontal = [
    { name: 'Furto', count: 3554, fill: '#ef4444' },
    { name: 'Roubo', count: 2521, fill: '#f87171' },
    { name: 'Homicídio', count: 1577, fill: '#1e3a8a' },
    { name: 'Ofensas corporais', count: 1527, fill: '#1e40af' },
    { name: 'Raptos e sequestros', count: 1466, fill: '#1d4ed8' },
    { name: 'Violência doméstica', count: 1431, fill: '#2563eb' },
    { name: 'Caça furtiva e ambientais', count: 1303, fill: '#3b82f6' },
    { name: 'Crimes rodoviários', count: 1285, fill: '#60a5fa' },
    { name: 'Crimes económicos', count: 1215, fill: '#1d4ed8' },
    { name: 'Vandalismo', count: 1108, fill: '#059669' },
    { name: 'Tráfico de drogas', count: 1029, fill: '#10b981' },
    { name: 'Cibercrime', count: 749, fill: '#34d399' },
  ]

  const categoriesWeightTable = [
    { cat: 'Furto', actual: 3554, anterior: 2954, var: '+20,3%', peso: '18,9%' },
    { cat: 'Roubo', actual: 2521, anterior: 2042, var: '+23,5%', peso: '13,4%' },
    { cat: 'Homicídio', actual: 1577, anterior: 1092, var: '+44,4%', peso: '8,4%' },
    { cat: 'Ofensas corporais', actual: 1527, anterior: 1241, var: '+23,0%', peso: '8,1%' },
    { cat: 'Raptos e sequestros', actual: 1466, anterior: 1128, var: '+30,0%', peso: '7,8%' },
    { cat: 'Violência doméstica', actual: 1431, anterior: 1162, var: '+23,1%', peso: '7,6%' },
    { cat: 'Caça furtiva e ambientais', actual: 1303, anterior: 1046, var: '+24,6%', peso: '6,9%' },
    { cat: 'Crimes rodoviários', actual: 1285, anterior: 1023, var: '+25,6%', peso: '6,8%' },
    { cat: 'Crimes económicos', actual: 1215, anterior: 1041, var: '+16,7%', peso: '6,5%' },
    { cat: 'Vandalismo', actual: 1108, anterior: 866, var: '+27,9%', peso: '5,9%' },
    { cat: 'Tráfico de drogas', actual: 1029, anterior: 845, var: '+21,8%', peso: '5,5%' },
    { cat: 'Cibercrime', actual: 749, anterior: 642, var: '+16,7%', peso: '4,0%' },
  ]

  const verificationDonut = [
    { name: 'Verificada', value: 45, color: '#10b981' },
    { name: 'Encaminhada', value: 25, color: '#1e40af' },
    { name: 'Concluída', value: 18, color: '#f59e0b' },
    { name: 'Reportada', value: 12, color: '#ef4444' },
  ]

  const operationalConstraints = [
    { name: 'Formação', count: 32 },
    { name: 'Infra-estruturas', count: 28 },
    { name: 'Efectivo insuficiente', count: 27 },
    { name: 'Comunicações', count: 25 },
    { name: 'Combustível', count: 24 },
    { name: 'Coordenação inter-institucional', count: 24 },
    { name: 'Falta de viaturas', count: 23 },
  ]

  const radarData = stats.slice(0, 8).map((s) => ({
    province: s.province.replace('Província', 'Prov.').replace('Cidade', 'Cid.'),
    Risco: s.risk,
    Resposta: s.response,
    Confiança: s.confidence,
  }))

  return (
    <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-2xl overflow-hidden font-sans">
      {/* ── TOP ACTION BAR (Não imprimível) ─────────────────────────────────── */}
      <div className="no-print bg-slate-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#C6A45C] text-slate-950 flex items-center justify-center font-black text-sm">
            UTIP
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Relatório Nacional Integrado (SIIP-UTIP Oficial)
            </div>
            <div className="text-[11px] text-slate-400">
              Formato Executivo de 9 Secções & Anexos Estatísticos com Ponderação e Nível de Segurança
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <FileSpreadsheet size={15} /> Exportar Excel (.xlsx)
          </button>
          <button
            onClick={handleExportPDF}
            disabled={pdfLoading}
            className="px-3.5 py-1.5 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Download size={15} /> {pdfLoading ? 'A exportar…' : 'Exportar PDF'}
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Printer size={15} /> Imprimir / Salvar PDF
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Fechar
            </button>
          )}
        </div>
      </div>

      {/* ── CORPO PRINCIPAL DO RELATÓRIO OFICIAL ───────────────────────────── */}
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-10 bg-white">
        {/* ── CAPA / HEADER INSTITUCIONAL (Page 1) ─────────────────────────── */}
        <div className="border-b-2 border-slate-900 pb-6">
          <div className="bg-[#0B1E36] text-white p-6 md:p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border-2 border-[#C6A45C] p-1 flex items-center justify-center shrink-0">
                  <Shield className="w-7 h-7 text-[#C6A45C]" />
                </div>
                <div>
                  <div className="text-sm font-black tracking-widest text-[#C6A45C] uppercase">
                    SIIP-UTIP
                  </div>
                  <div className="text-[10px] text-slate-300 tracking-widest uppercase">
                    INTELIGÊNCIA POLICIAL
                  </div>
                </div>
              </div>

              <div className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-black tracking-widest rounded-md uppercase">
                RESTRITO
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[11px] font-bold text-sky-400 tracking-wider uppercase">
                PRODUTO DE INTELIGÊNCIA · NACIONAL
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white mt-1 tracking-tight">
                Relatório Nacional Integrado · {period}
              </h1>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Período</span>
                <span className="font-semibold text-white">{period}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Comparação</span>
                <span className="font-semibold text-white">{comparisonPeriod}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Autor</span>
                <span className="font-semibold text-white">{author}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Aprovador</span>
                <span className="font-semibold text-white">{approver}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">
                Aprovado
              </span>
              <span className="text-slate-300">
                Gerado pelo Sistema Integrado UTIP · Validado com supervisão humana oficial
              </span>
            </div>
          </div>

          {/* Banner de Aviso de Metodologia */}
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>AVISO:</strong> Este relatório resulta do processamento integrado dos quatro módulos de inteligência da UTIP. Destina-se exclusivamente a apoio à decisão superior da PRM e Ministério do Interior.
            </span>
          </div>
        </div>

        {/* ── 01 SUMÁRIO EXECUTIVO ─────────────────────────────────────────── */}
        <section className="space-y-6">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">01</span> Sumário Executivo
            </h2>
            <p className="text-xs text-slate-500">Mensagens principais e mudanças relevantes no período</p>
          </div>

          {/* 3 Medidores / Semicírculos (Gauges) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Medidor 1: Pressão de Risco */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center">
              <div className="relative w-32 h-20 flex items-end justify-center">
                <div className="w-28 h-14 border-t-8 border-l-8 border-r-8 border-orange-500 rounded-t-full flex items-center justify-center">
                  <span className="text-3xl font-black text-slate-900 mt-2">{nationalRisk}</span>
                </div>
              </div>
              <div className="font-bold text-sm text-slate-800 mt-2">Pressão de Risco</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold">maior = pior</div>
            </div>

            {/* Medidor 2: Capacidade de Resposta */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center">
              <div className="relative w-32 h-20 flex items-end justify-center">
                <div className="w-28 h-14 border-t-8 border-l-8 border-r-8 border-emerald-600 rounded-t-full flex items-center justify-center">
                  <span className="text-3xl font-black text-slate-900 mt-2">{nationalResponse}</span>
                </div>
              </div>
              <div className="font-bold text-sm text-slate-800 mt-2">Capacidade de Resposta</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold">maior = melhor</div>
            </div>

            {/* Medidor 3: Confiança dos Dados */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center">
              <div className="relative w-32 h-20 flex items-end justify-center">
                <div className="w-28 h-14 border-t-8 border-l-8 border-r-8 border-teal-600 rounded-t-full flex items-center justify-center">
                  <span className="text-3xl font-black text-slate-900 mt-2">{nationalConfidence}</span>
                </div>
              </div>
              <div className="font-bold text-sm text-slate-800 mt-2">Confiança dos Dados</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold">qualidade da base</div>
            </div>
          </div>

          {/* 4 Cards de Métricas Principais */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ocorrências</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{totalOccurrences.toLocaleString('pt-PT')}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Variação</div>
              <div className="text-2xl font-black text-red-600 mt-1">+24,4%</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registos Validados</div>
              <div className="text-2xl font-black text-slate-900 mt-1">264</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Províncias Reportando</div>
              <div className="text-2xl font-black text-slate-900 mt-1">11 / 11</div>
            </div>
          </div>

          {/* Texto de Enquadramento */}
          <p className="text-sm text-slate-700 leading-relaxed">
            Nos dados consolidados de {period}, foram registados <strong>{totalOccurrences.toLocaleString('pt-PT')} crimes</strong>, contra 15 082 entre Novembro de 2025 e Abril de 2026: subida de <strong>24,4%</strong>. As maiores pressões de risco indicadas são em <strong>Cabo Delgado (86,9/100)</strong>, <strong>Nampula (86,2/100)</strong> e <strong>Maputo Cidade (82,8/100)</strong>. A análise apoia medidas preventivas provinciais. Confiança geral: Média-Alta, devido à cobertura territorial integral das 11 províncias de Moçambique.
          </p>

          {/* Destaques Numerados (1 a 6) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">1</span>
              <p className="text-slate-700">A criminalidade nacional subiu 24,4%, de 15 082 para 18 765 crimes entre os dois semestres comparados.</p>
            </div>
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">2</span>
              <p className="text-slate-700">Furto foi a categoria mais comum, com 3 554 casos (18,9%); cibercrime foi a menos comum, com 749 (4,0%).</p>
            </div>
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">3</span>
              <p className="text-slate-700">Homicídio registou a maior subida percentual por categoria: 44,4%, de 1 092 para 1 577 casos.</p>
            </div>
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">4</span>
              <p className="text-slate-700">Cabo Delgado teve a maior subida provincial, 39,7% (de 1 636 para 2 285 crimes), e a maior pressão de risco (86,9/100).</p>
            </div>
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">5</span>
              <p className="text-slate-700">A execução operacional foi de 6 272 actividades em 7 294 planeadas (86%); há 828 encaminhamentos pendentes.</p>
            </div>
            <div className="p-4 bg-slate-50 border-l-4 border-slate-800 rounded-xl space-y-1">
              <span className="font-black text-slate-900 text-sm">6</span>
              <p className="text-slate-700">Os dados digitais indicam qualidade de 78,5/100 e 20 questões de privacidade pendentes, com 100% de supervisão humana.</p>
            </div>
          </div>
        </section>

        {/* ── 02 ZONAS DE RISCO E PRIORIDADES DE PREVENÇÃO ──────────────────── */}
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">02</span> Zonas de Risco e Prioridades de Prevenção
            </h2>
            <p className="text-xs text-slate-500">Onde reforçar a presença preventiva e a vigilância institucional</p>
          </div>

          {/* Cartografia e Classificações */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center">
              <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">Mapa de Pressão de Risco</h3>
              <MozambiqueMap theme="light" height={260} showLabels={true} />
              <div className="flex items-center gap-3 mt-3 text-xs">
                <span className="flex items-center gap-1 font-semibold text-red-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span> Crítico
                </span>
                <span className="flex items-center gap-1 font-semibold text-orange-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Elevado
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Moderado
                </span>
                <span className="flex items-center gap-1 font-semibold text-emerald-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Baixo
                </span>
              </div>
            </div>

            {/* Cards de Províncias com maior pressão */}
            <div className="lg:col-span-7 space-y-3">
              {stats.slice(0, 5).map((prov) => (
                <div key={prov.province} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-600" />
                      <span className="font-bold text-slate-900 text-sm">{prov.province}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${prov.levelBadgeColor}`}>
                        {prov.riskClassification}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1">
                      Registou {prov.occurrences.toLocaleString('pt-PT')} crimes ({prov.variation} vs período anterior); pressão de risco de {prov.risk}/100 e capacidade de resposta de {prov.response}/100. Crime dominante: <strong>{prov.dominantCrime}</strong>.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Peso Nacional</span>
                    <span className="font-mono text-sm font-black text-slate-900">{prov.peso}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Matriz de Decisão: Capacidade de Resposta vs Pressão de Risco */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
              <span>Matriz de Decisão — Prioridade de Reforço Policial</span>
              <span className="text-xs text-slate-500 font-normal">Capacidade de Resposta (X) vs Pressão de Risco (Y)</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="province" angle={-25} textAnchor="end" fontSize={10} stroke="#64748b" interval={0} />
                  <YAxis domain={[0, 100]} fontSize={10} stroke="#64748b" />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="risk" name="Pressão de Risco" fill="#ef4444" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="response" name="Capacidade de Resposta" fill="#1e3a8a" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* ── 03 INTELIGÊNCIA CRIMINAL ─────────────────────────────────────── */}
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">03</span> Inteligência Criminal
            </h2>
            <p className="text-xs text-slate-500">Ocorrências agregadas, categorias, evolução e verificação</p>
          </div>

          {/* Evolução Mensal */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-700 uppercase mb-3">Evolução Mensal das Principais Tipologias</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyCrimeTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" fontSize={10} stroke="#64748b" />
                  <YAxis fontSize={10} stroke="#64748b" />
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="Furto" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Roubo" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Homicídio" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Ofensas" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Outros" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico Horizontal: Crimes mais e menos comuns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-700 uppercase mb-3">Crimes Mais e Menos Comuns</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={crimesRankHorizontal} layout="vertical" margin={{ top: 5, right: 20, left: 70, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" fontSize={10} stroke="#64748b" />
                    <YAxis dataKey="name" type="category" fontSize={9} stroke="#64748b" width={90} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    <Bar dataKey="count" name="Casos Registados" fill="#dc2626" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Estado de Verificação */}
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">Estado de Verificação Policial</h3>
                <div className="h-48 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={verificationDonut} innerRadius={42} outerRadius={65} paddingAngle={4} dataKey="value">
                        {verificationDonut.map((e) => (
                          <Cell key={e.name} fill={e.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-slate-200">
                {verificationDonut.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                    <span className="text-slate-600">{item.name}:</span>
                    <span className="font-bold text-slate-900">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabela de Categorias Criminais com PESO (%) */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-3.5 bg-slate-100 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-800">
              Distribuição por Categoria, Evolução e Ponderação (Peso %)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Categoria</th>
                    <th className="py-2.5 px-4 text-right">Actual</th>
                    <th className="py-2.5 px-4 text-right">Anterior</th>
                    <th className="py-2.5 px-4 text-right">Variação</th>
                    <th className="py-2.5 px-4 text-right">Peso (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {categoriesWeightTable.map((row) => (
                    <tr key={row.cat} className="hover:bg-slate-50 transition">
                      <td className="py-2 px-4 font-semibold text-slate-900">{row.cat}</td>
                      <td className="py-2 px-4 text-right font-mono text-slate-800">{row.actual.toLocaleString('pt-PT')}</td>
                      <td className="py-2 px-4 text-right font-mono text-slate-500">{row.anterior.toLocaleString('pt-PT')}</td>
                      <td className="py-2 px-4 text-right font-bold text-red-600">{row.var}</td>
                      <td className="py-2 px-4 text-right font-mono font-bold text-slate-900 bg-slate-50/80">{row.peso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── 04 INTELIGÊNCIA ESTRATÉGICA ──────────────────────────────────── */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">04</span> Inteligência Estratégica
            </h2>
            <p className="text-xs text-slate-500">Riscos estruturais e factores de contexto prospectivo</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {[
              { title: 'Instabilidade armada e deslocados internos', code: 'CD · Mai 2026', dots: 5, desc: 'Persistência de incidentes armados em distritos do norte e movimentos populacionais.' },
              { title: 'Crescimento urbano e economia informal', code: 'NP · Mai 2026', dots: 4, desc: 'Expansão urbana acelerada com aumento de crimes patrimoniais.' },
              { title: 'Criminalidade urbana organizada', code: 'MC · Jul 2026', dots: 4, desc: 'Roubos em zonas comerciais e corredores de transporte.' },
              { title: 'Corredor da Beira e logística', code: 'SF · Set 2026', dots: 4, desc: 'Pressão sobre infra-estruturas portuárias e furtos de carga.' },
              { title: 'Exploração ilegal de recursos naturais', code: 'NS · Mai 2026', dots: 3, desc: 'Caça furtiva e mineração artesanal ilegal em áreas de conservação.' },
              { title: 'Raptos com motivação económica', code: 'MP · Mai 2026', dots: 3, desc: 'Casos de raptos e extorsão com impacto no sector empresarial.' },
            ].map((card) => (
              <div key={card.title} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{card.title}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((d) => (
                      <span key={d} className={`w-2 h-2 rounded-full ${d <= card.dots ? 'bg-red-500' : 'bg-slate-300'}`} />
                    ))}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">{card.code} · tendência subida · horizonte 6 meses</div>
                <p className="text-slate-600 mt-1">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 05 & 06 OPERACIONAL, DIGITAL E IA ────────────────────────────── */}
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 05 Operacional */}
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span className="text-[#1E60AA]">05</span> Inteligência Operacional
              </h2>
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Planeadas</div>
                  <div className="text-xl font-black text-slate-900">7 294</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Realizadas</div>
                  <div className="text-xl font-black text-slate-900">6 272</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Taxa Execução</div>
                  <div className="text-xl font-black text-emerald-700">86,0%</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Recursos Médios</div>
                  <div className="text-xl font-black text-slate-900">56,8%</div>
                </div>
              </div>
            </div>

            {/* 06 Digital e IA */}
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span className="text-[#1E60AA]">06</span> Inteligência Digital e IA
              </h2>
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Disponibilidade</div>
                  <div className="text-xl font-black text-blue-700">94,9%</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Incidentes</div>
                  <div className="text-xl font-black text-slate-900">273</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Qualidade Dados</div>
                  <div className="text-xl font-black text-emerald-700">78,5%</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Privacidade Pend.</div>
                  <div className="text-xl font-black text-amber-700">20</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 07 ANÁLISE TRANSVERSAL E RADAR ───────────────────────────────── */}
        <section className="space-y-6 pt-6 border-t border-slate-200">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">07</span> Análise Transversal e Achados
            </h2>
            <p className="text-xs text-slate-500">Relações entre módulos (hipóteses, não causalidade)</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">Comparação dos Índices por Província</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="province" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={8} />
                    <Radar name="Pressão de Risco" dataKey="Risco" stroke="#ef4444" fill="#ef4444" fillOpacity={0.4} />
                    <Radar name="Capacidade Resposta" dataKey="Resposta" stroke="#1e40af" fill="#1e40af" fillOpacity={0.4} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="md:col-span-6 space-y-3 text-xs text-slate-700 leading-relaxed">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="font-bold text-slate-900 block">Análise Transversal de Correlação</span>
                <p>
                  Facto observado: Cabo Delgado combina 2 285 crimes (+39,7%), pressão de risco de 86,9/100 e avaliações estratégicas de instabilidade armada. Em Maputo Cidade, os 3 086 crimes (+25,5%) coexistem com um risco estratégico urbano de saturação em nós de transporte comercial.
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="font-bold text-slate-900 block">Perspectiva e Cenários Prospectivos</span>
                <p>
                  Se as condições de registo se mantiverem, a subida semestral nacional de 24,4% e as subidas de 39,7% em Cabo Delgado e 32,5% em Nampula justificam acompanhamento preventivo nos próximos 60 dias.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 08 RECOMENDAÇÕES INSTITUCIONAIS ──────────────────────────────── */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span className="text-[#1E60AA]">08</span> Recomendações Prioritárias
            </h2>
            <p className="text-xs text-slate-500">Acções institucionais sujeitas a validação humana</p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Acção</th>
                  <th className="py-2.5 px-3">Fundamento</th>
                  <th className="py-2.5 px-3">Responsável</th>
                  <th className="py-2.5 px-3">Prazo</th>
                  <th className="py-2.5 px-3">Prioridade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="py-2 px-3 font-bold text-slate-900">Reforçar policiamento comunitário e visibilidade em Cabo Delgado</td>
                  <td className="py-2 px-3 text-slate-600">2 285 crimes, subida de 39,7%, risco de 86,9/100</td>
                  <td className="py-2 px-3 text-slate-800">Comando Provincial</td>
                  <td className="py-2 px-3 text-slate-600">30 dias</td>
                  <td className="py-2 px-3"><span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">Alta</span></td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold text-slate-900">Ampliar sensibilização e presença preventiva em Nampula</td>
                  <td className="py-2 px-3 text-slate-600">3 030 crimes (+32,5%); furto é o mais comum</td>
                  <td className="py-2 px-3 text-slate-800">Comando Provincial</td>
                  <td className="py-2 px-3 text-slate-600">30 dias</td>
                  <td className="py-2 px-3"><span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">Alta</span></td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold text-slate-900">Prevenção comunitária de roubos em Maputo Cidade e Província</td>
                  <td className="py-2 px-3 text-slate-600">3 086 e 2 426 crimes com roubo dominante</td>
                  <td className="py-2 px-3 text-slate-800">Comandos de Maputo</td>
                  <td className="py-2 px-3 text-slate-600">30 dias</td>
                  <td className="py-2 px-3"><span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">Alta</span></td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold text-slate-900">Articular apoio a vítimas de violência doméstica na Zambézia</td>
                  <td className="py-2 px-3 text-slate-600">1 772 crimes com violência doméstica dominante</td>
                  <td className="py-2 px-3 text-slate-800">Comando e Serviços Sociais</td>
                  <td className="py-2 px-3 text-slate-600">60 dias</td>
                  <td className="py-2 px-3"><span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 font-bold text-[10px]">Média</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 09 ANEXOS — COM PESO (%) E NÍVEL DE SEGURANÇA (EXIGÊNCIA PRINCIPAL) ── */}
        <section className="space-y-4 pt-6 border-t-2 border-slate-900">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="text-[#1E60AA]">09</span> Anexos — Ranking Provincial de Segurança e Pesos
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                11 Unidades Territoriais
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Ranking consolidado com cálculo de peso relativo das ocorrências e resultado do nível de segurança por província
            </p>
          </div>

          {/* TABELA OFICIAL EXIGIDA: OCORRÊNCIAS, PESO (%), RISCO, RESPOSTA, NÍVEL DE SEGURANÇA */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#0B1E36] text-white font-bold uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-2 text-center w-8">#</th>
                    <th className="py-3 px-3">Província</th>
                    <th className="py-3 px-3 text-right">Total Ocorrências</th>
                    <th className="py-3 px-2 text-right">Variação (%)</th>
                    <th className="py-3 px-3 text-right bg-[#163A5F] text-[#C6A45C]">Peso (%)</th>
                    <th className="py-3 px-2 text-right">Pontuação Risco</th>
                    <th className="py-3 px-2 text-right">Capacidade Resposta</th>
                    <th className="py-3 px-3 text-center bg-[#163A5F] text-white">Nível de Segurança</th>
                    <th className="py-3 px-3">Categoria Mais Frequente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium">
                  {stats.map((row) => (
                    <tr key={row.province} className="hover:bg-slate-50 transition">
                      <td className="py-2.5 px-2 text-center font-bold text-slate-500">{row.index}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{row.province}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {row.occurrences.toLocaleString('pt-PT')}
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-red-600">{row.variation}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 bg-amber-50/80 border-l border-r border-slate-200">
                        {row.peso}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-slate-800">{row.risk}</td>
                      <td className="py-2.5 px-2 text-right font-mono text-slate-800">{row.response}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border ${row.levelBadgeColor}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${row.levelDot}`}></span>
                          {row.securityLevel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 font-semibold">{row.dominantCrime}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900">
                  <tr>
                    <td colSpan={2} className="py-3 px-3 uppercase tracking-wider">
                      Total Nacional
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-black text-sm text-red-700">
                      {totalOccurrences.toLocaleString('pt-PT')}
                    </td>
                    <td className="py-3 px-2 text-right font-black text-red-600">+24,4%</td>
                    <td className="py-3 px-3 text-right font-mono font-black text-[#163A5F] bg-amber-100/90 text-sm">
                      100,0%
                    </td>
                    <td className="py-3 px-2 text-right font-mono">{nationalRisk}</td>
                    <td className="py-3 px-2 text-right font-mono">{nationalResponse}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-mono text-[10px]">
                        Nacional Ponderado
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 italic">Furto / Roubo (Nac.)</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Metodologia de Cálculo dos Índices e Pesos */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-700">
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-[#1E60AA]" />
              Metodologia de Cálculo do Peso e Nível de Segurança:
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px] leading-relaxed">
              <li>
                <strong>Coluna Peso (%):</strong> Calculada dividindo o volume total das ocorrências de cada província pelo total nacional de ocorrências: <code className="bg-white px-1 py-0.5 rounded border border-slate-200 font-mono">Peso = (Ocorrências_Província / Total_Nacional) × 100</code>.
              </li>
              <li>
                <strong>Nível de Segurança:</strong> Determinado matematicamente pelo rácio entre a Capacidade de Resposta Policial (50%), a Pressão de Risco ponderada pelo Peso (40%) e a Confiança dos Dados (10%). Províncias com peso elevado e risco crítico (&gt;70) exigem desdobramento prioritário.
              </li>
              <li>
                <strong>Pressão de Risco:</strong> Volume relativo de ocorrências (até 50) + crescimento face ao período anterior (até 30) + risco estratégico médio (até 20).
              </li>
              <li>
                <strong>Capacidade de Resposta:</strong> 50% taxa de execução + 30% nível de recursos + 20% estado da resposta institucional.
              </li>
            </ul>
          </div>

          {/* Limitações e Uso Responsável */}
          <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-xl text-[11px] text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 block">Limitações e Uso Responsável de Dados:</span>
            <p>
              Os dados representam ocorrências agregadas validadas nos quatro módulos da UTIP. A ausência de registos em qualquer circunscrição não deve ser representada como ausência de risco. Todas as decisões operacionais requerem apreciação prévia de comando.
            </p>
          </div>

          {/* Controlo de Documento (Footer da Página 17) */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 gap-2">
            <div>
              Controlo do documento · Revisto por: <strong>{author}</strong> · Aprovado por: <strong>{approver}</strong>
            </div>
            <div className="font-mono">
              Classificação: <strong>RESTRITO / OFICIAL</strong> · SISTEMA UTIP 2026
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
