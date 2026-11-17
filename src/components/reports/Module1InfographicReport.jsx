import React, { useMemo } from 'react'
import { Globe2, TrendingUp, AlertTriangle, CheckCircle2, MapPin, FileText, Download, Printer, FileSpreadsheet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useTheme } from '../../hooks/useTheme'
import { exportXLSX } from '../../services/exportService'

const COLORS = ['#1E60AA', '#D01B28', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316']

export default function Module1InfographicReport({ records = [] }) {
  const { isDark } = useTheme()

  const stats = useMemo(() => {
    if (!records.length) return null

    const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
    const themes = records.reduce((acc, r) => {
      const t = r.category || r.theme || 'Não especificado'
      acc[t] = (acc[t] || 0) + 1
      return acc
    }, {})
    const trends = records.reduce((acc, r) => {
      const t = r.trend || 'Não especificado'
      acc[t] = (acc[t] || 0) + 1
      return acc
    }, {})
    const priorities = records.reduce((acc, r) => {
      const p = r.priority || r.analyticalPriority || 'Não especificado'
      acc[p] = (acc[p] || 0) + 1
      return acc
    }, {})
    const impacts = records.reduce((acc, r) => {
      const i = r.impactPotential || 'Não especificado'
      acc[i] = (acc[i] || 0) + 1
      return acc
    }, {})

    return { provinces, themes, trends, priorities, impacts, total: records.length }
  }, [records])

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  if (!records.length) {
    return (
      <div className={`${bg} min-h-96 flex items-center justify-center rounded-2xl`}>
        <div className="text-center p-12">
          <Globe2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className={`text-lg font-bold ${text}`}>Sem dados do Módulo 1</h3>
          <p className={`text-sm ${sub} mt-2`}>Importe registos de Inteligência Estratégica para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  const themeChartData = Object.entries(stats.themes).map(([name, value]) => ({ name: name.length > 25 ? name.slice(0, 25) + '…' : name, value })).sort((a, b) => b.value - a.value).slice(0, 8)
  const priorityData = Object.entries(stats.priorities).map(([name, value]) => ({ name, value }))

  return (
    <div className={`${bg} p-6 rounded-2xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-[#0A2E5C] flex items-center justify-center">
            <Globe2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className={`text-xl font-black ${text}`}>Relatório Infográfico — Módulo 1</h2>
            <p className={`text-sm ${sub}`}>Inteligência Estratégica · {stats.total} registos · {stats.provinces.length} províncias</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportXLSX(records, `UTIP_Modulo1_Relatorio_Estrategico_${new Date().toISOString().slice(0, 10)}.xlsx`, 'Inteligência Estratégica')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total de Registos', value: stats.total, color: '#1E60AA' },
          { label: 'Províncias Cobertas', value: stats.provinces.length, color: '#10b981' },
          { label: 'Temas Distintos', value: Object.keys(stats.themes).length, color: '#f59e0b' },
          { label: 'Prioritários', value: Object.entries(stats.priorities).filter(([k]) => k.toLowerCase().includes('priorit') || k.toLowerCase().includes('alta')).reduce((a, [, v]) => a + v, 0), color: '#D01B28' },
        ].map(kpi => (
          <div key={kpi.label} className={`rounded-xl border p-4 ${card}`}>
            <p className={`text-xs font-bold uppercase tracking-wider ${sub} mb-1`}>{kpi.label}</p>
            <p className="text-3xl font-black" style={{ color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Themes bar chart */}
        <div className={`rounded-xl border p-5 ${card}`}>
          <h3 className={`text-sm font-bold ${text} mb-4`}>Distribuição por Tema Estratégico</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={themeChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis type="number" tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff', border: '1px solid #1a3454' }} />
              <Bar dataKey="value" name="Registos" fill="#1E60AA" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority pie chart */}
        <div className={`rounded-xl border p-5 ${card}`}>
          <h3 className={`text-sm font-bold ${text} mb-4`}>Distribuição por Prioridade Analítica</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Province table */}
      <div className={`rounded-xl border ${card} overflow-hidden mb-4`}>
        <div className="p-4 border-b border-slate-200 dark:border-[#1a3454]">
          <h3 className={`text-sm font-bold ${text}`}>Registos por Província</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={isDark ? 'bg-[#0a192c]' : 'bg-slate-50'}>
              <tr>
                {['Província', 'Registos', 'Tema Principal', 'Tendência Dominante'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wider ${sub}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.provinces.map((prov) => {
                const provRecords = records.filter(r => r.province === prov)
                const themeCount = provRecords.reduce((acc, r) => { const t = r.category || r.theme || '—'; acc[t] = (acc[t] || 0) + 1; return acc }, {})
                const topTheme = Object.entries(themeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
                const trendCount = provRecords.reduce((acc, r) => { const t = r.trend || '—'; acc[t] = (acc[t] || 0) + 1; return acc }, {})
                const topTrend = Object.entries(trendCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
                return (
                  <tr key={prov} className={`border-t ${isDark ? 'border-[#1a3454] hover:bg-[#0a192c]' : 'border-slate-100 hover:bg-slate-50'} transition-colors`}>
                    <td className={`px-4 py-3 font-medium ${text}`}>{prov}</td>
                    <td className="px-4 py-3"><span className="font-bold text-blue-500">{provRecords.length}</span></td>
                    <td className={`px-4 py-3 text-xs ${sub}`}>{topTheme.length > 35 ? topTheme.slice(0, 35) + '…' : topTheme}</td>
                    <td className={`px-4 py-3 text-xs ${sub}`}>{topTrend}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimer */}
      <p className={`text-xs ${sub} text-center mt-2`}>
        ⚠️ Este infográfico é gerado automaticamente a partir dos dados importados. Os resultados requerem revisão e aprovação humana antes de publicação oficial.
      </p>
    </div>
  )
}
