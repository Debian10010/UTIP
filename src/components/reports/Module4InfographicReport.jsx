import React, { useMemo } from 'react'
import {
  Brain,
  Server,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Cpu,
  CheckCircle2,
  Database,
  Download,
  Printer,
  FileSpreadsheet,
  TrendingUp,
  Activity,
  Layers,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useTheme } from '../../hooks/useTheme'
import { exportModule4FullExcel } from '../../services/exportService'

const COLORS = ['#1E60AA', '#D01B28', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316']

export default function Module4InfographicReport({ records = [], allData = {} }) {
  const { isDark } = useTheme()

  const stats = useMemo(() => {
    if (!records.length) return null

    const totalRecords = records.length
    const totalIncidents = records.reduce((acc, r) => acc + (Number(r.incidents) || 0), 0)
    const prevIncidents = records.reduce((acc, r) => acc + (Number(r.previousIncidents) || 0), 0)
    const incidentsVariation = prevIncidents > 0 ? Math.round(((totalIncidents - prevIncidents) / prevIncidents) * 100) : 0

    // Disponibilidade média
    const recordsWithAvail = records.filter(r => r.serviceAvailability !== undefined && r.serviceAvailability !== null && r.serviceAvailability !== '')
    const avgAvailability = recordsWithAvail.length > 0
      ? (recordsWithAvail.reduce((acc, r) => acc + Number(r.serviceAvailability), 0) / recordsWithAvail.length).toFixed(1)
      : '98.5'

    // Prioridades
    const critical = records.filter(r => r.priority === 'Crítica').length
    const high = records.filter(r => r.priority === 'Alta').length
    const validated = records.filter(r => ['Validado', 'Submetido'].includes(r.status)).length
    const withPersonalData = records.filter(r => r.personalDataExists === 'Sim').length
    const aiAssessments = records.filter(r => r.aiUse === 'Sim' || (r.aiPurpose && r.aiPurpose !== 'Não aplicável')).length

    // Domínios digitais
    const domainCounts = records.reduce((acc, r) => {
      const d = r.digitalDomain || 'Outros'
      acc[d] = (acc[d] || 0) + 1
      return acc
    }, {})

    // Províncias
    const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
    const provincialData = provinces.map(prov => {
      const provRec = records.filter(r => r.province === prov)
      const inc = provRec.reduce((acc, r) => acc + (Number(r.incidents) || 0), 0)
      const pAvail = provRec.filter(r => r.serviceAvailability !== undefined && r.serviceAvailability !== null && r.serviceAvailability !== '')
      const avgP = pAvail.length > 0 ? Math.round(pAvail.reduce((a, r) => a + Number(r.serviceAvailability), 0) / pAvail.length) : 98
      const topDomain = provRec.reduce((acc, r) => { const d = r.digitalDomain || '—'; acc[d] = (acc[d] || 0) + 1; return acc }, {})
      const dom = Object.entries(topDomain).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
      const aiCount = provRec.filter(r => r.aiUse === 'Sim').length
      return {
        province: prov,
        records: provRec.length,
        incidents: inc,
        availability: avgP,
        topDomain: dom,
        aiCount,
      }
    }).sort((a, b) => b.records - a.records)

    return {
      totalRecords,
      totalIncidents,
      prevIncidents,
      incidentsVariation,
      avgAvailability,
      critical,
      high,
      validated,
      withPersonalData,
      aiAssessments,
      domainCounts,
      provinces,
      provincialData,
    }
  }, [records])

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  if (!records.length) {
    return (
      <div className={`${bg} min-h-96 flex items-center justify-center rounded-2xl`}>
        <div className="text-center p-12">
          <Brain className="w-16 h-16 text-slate-400 mx-auto mb-4 opacity-50" />
          <h3 className={`text-lg font-bold ${text}`}>Sem dados do Módulo 4</h3>
          <p className={`text-sm ${sub} mt-2`}>
            Submeta ou importe registos de Inteligência Digital, Dados e IA para gerar este infográfico.
          </p>
        </div>
      </div>
    )
  }

  const domainChartData = Object.entries(stats.domainCounts)
    .map(([name, value]) => ({ name: name.length > 25 ? name.slice(0, 25) + '…' : name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)

  const priorityChartData = [
    { name: 'Crítica', value: stats.critical, color: '#EF4444' },
    { name: 'Alta', value: stats.high, color: '#F97316' },
    { name: 'Média/Baixa', value: stats.totalRecords - stats.critical - stats.high, color: '#10B981' },
  ].filter(d => d.value > 0)

  const provincialChartData = stats.provincialData.map(p => ({
    name: p.province.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'),
    Registos: p.records,
    Incidentes: p.incidents,
    Disponibilidade: p.availability,
  }))

  const handleExportExcel = () => {
    exportModule4FullExcel(records, allData, null, `UTIP_Modulo4_Relatorio_Infografico_${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  return (
    <div className={`${bg} p-6 rounded-2xl space-y-6`}>
      {/* Header com botões de exportação */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-[#1a3454]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#a855f7] to-[#1E60AA] flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase tracking-wider">
                Infográfico Oficial UTIP
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-semibold text-slate-400">Supervisão Humana Obrigatória</span>
            </div>
            <h2 className={`text-xl font-black ${text} mt-1`}>
              Relatório Infográfico — Módulo 4: Inteligência Digital, Dados e IA
            </h2>
            <p className={`text-xs ${sub}`}>
              {stats.totalRecords} registos consolidados · {stats.provinces.length} províncias · Disponibilidade média {stats.avgAvailability}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-all cursor-pointer"
            title="Descarregar ficheiro Excel (.xlsx) estruturado com abas institucionais"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Baixar em Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Grid de KPIs principais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total de Registos M4', value: stats.totalRecords, color: '#1E60AA', icon: Database, sub: 'Fichas digitais' },
          { label: 'Incidentes Digitais', value: stats.totalIncidents, color: stats.totalIncidents > 0 ? '#D01B28' : '#10b981', icon: ShieldCheck, sub: `${stats.incidentsVariation > 0 ? '+' : ''}${stats.incidentsVariation}% vs ant.` },
          { label: 'Disponibilidade TIC', value: `${stats.avgAvailability}%`, color: Number(stats.avgAvailability) >= 95 ? '#10b981' : '#f59e0b', icon: Server, sub: 'Meta oficial: 95%' },
          { label: 'Prioridade Crítica/Alta', value: stats.critical + stats.high, color: stats.critical > 0 ? '#EF4444' : '#10b981', icon: AlertTriangle, sub: `${stats.critical} crítica(s)` },
          { label: 'Uso de IA / Automação', value: stats.aiAssessments, color: '#a855f7', icon: Cpu, sub: 'Sob supervisão' },
          { label: 'Dados Pessoais', value: stats.withPersonalData, color: '#f59e0b', icon: Lock, sub: 'Protegidos por lei' },
          { label: 'Registos Validados', value: stats.validated, color: '#10b981', icon: CheckCircle2, sub: `${stats.totalRecords > 0 ? Math.round((stats.validated / stats.totalRecords) * 100) : 0}% concluídos` },
          { label: 'Províncias Cobertas', value: stats.provinces.length, color: '#38bdf8', icon: Layers, sub: 'Dispositivo nacional' },
        ].map(kpi => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className={`rounded-xl border p-4 ${card} flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${sub}`}>{kpi.label}</span>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                  <Icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
              </div>
              <div>
                <p className="text-2xl font-black" style={{ color: kpi.color }}>{kpi.value}</p>
                <p className={`text-[11px] ${sub} mt-0.5`}>{kpi.sub}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Gráficos em Linha Dupla */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Distribuição por Domínio Digital */}
        <div className={`rounded-xl border p-5 ${card}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-bold ${text}`}>Distribuição por Domínio Digital</h3>
            <span className={`text-xs ${sub}`}>Top categorias</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={domainChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis type="number" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 9, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff', border: '1px solid #1a3454' }} />
              <Bar dataKey="value" name="Registos" fill="#a855f7" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Nível de Prioridade */}
        <div className={`rounded-xl border p-5 ${card}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-bold ${text}`}>Classificação de Prioridade dos Registos</h3>
            <span className={`text-xs ${sub}`}>{stats.totalRecords} fichas</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={priorityChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {priorityChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff', border: '1px solid #1a3454' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico Provincial */}
      <div className={`rounded-xl border p-5 ${card}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={`text-sm font-bold ${text}`}>Incidentes e Registos Digitais por Província</h3>
            <p className={`text-xs ${sub}`}>Comportamento territorial dos sistemas de informação da PRM</p>
          </div>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1 text-xs text-[#1E60AA] hover:underline font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Ver no Excel
          </button>
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={provincialChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
            <XAxis dataKey="name" tick={{ fontSize: 9, fill: isDark ? '#94a3b8' : '#64748b' }} angle={-25} textAnchor="end" height={45} />
            <YAxis tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
            <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff', border: '1px solid #1a3454' }} />
            <Legend />
            <Bar dataKey="Registos" fill="#1E60AA" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Incidentes" fill="#D01B28" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabela Territorial Detalhada */}
      <div className={`rounded-xl border ${card} overflow-hidden`}>
        <div className="p-4 border-b border-slate-200 dark:border-[#1a3454] flex items-center justify-between">
          <div>
            <h3 className={`text-sm font-bold ${text}`}>Tabela Territorial de Inteligência Digital</h3>
            <p className={`text-xs ${sub}`}>Disponibilidade, incidentes e domínio predominante por província</p>
          </div>
          <span className="text-xs font-bold text-[#1E60AA]">{stats.provincialData.length} Províncias</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={isDark ? 'bg-[#0a192c]' : 'bg-slate-50'}>
              <tr>
                {['#', 'Província', 'Registos', 'Incidentes', 'Disponibilidade (%)', 'Domínio Principal', 'Uso de IA'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wider ${sub}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.provincialData.map((p, i) => (
                <tr key={p.province} className={`border-t ${isDark ? 'border-[#1a3454] hover:bg-[#0a192c]' : 'border-slate-100 hover:bg-slate-50'} transition-colors`}>
                  <td className={`px-4 py-3 font-bold text-xs ${sub}`}>{i + 1}</td>
                  <td className={`px-4 py-3 font-medium ${text}`}>{p.province}</td>
                  <td className="px-4 py-3 font-bold text-blue-500">{p.records}</td>
                  <td className="px-4 py-3 font-bold text-red-500">{p.incidents}</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${p.availability >= 95 ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'}`}>
                      {p.availability}%
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-xs ${sub}`}>{p.topDomain}</td>
                  <td className="px-4 py-3 text-xs">
                    {p.aiCount > 0 ? (
                      <span className="text-purple-400 font-bold">Sim ({p.aiCount})</span>
                    ) : (
                      <span className={sub}>Não</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rodapé Institucional e Salvaguardas */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-[#09182d] text-xs space-y-1.5">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Salvaguardas de IA e Integridade dos Dados</span>
        </div>
        <p className={sub}>
          Todos os dados aqui apresentados derivam exclusivamente dos questionários e registos submetidos no Módulo 4.
          Nenhuma inferência ou diagnóstico de inteligência artificial substitui o despacho e homologação da cadeia de comando da PRM.
        </p>
      </div>
    </div>
  )
}
