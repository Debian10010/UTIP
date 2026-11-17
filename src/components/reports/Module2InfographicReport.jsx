import React, { useMemo } from 'react'
import { ShieldAlert, TrendingUp, TrendingDown, AlertTriangle, BarChart3, Printer, FileSpreadsheet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useTheme } from '../../hooks/useTheme'
import { exportXLSX } from '../../services/exportService'

export default function Module2InfographicReport({ records = [] }) {
  const { isDark } = useTheme()

  const stats = useMemo(() => {
    if (!records.length) return null

    const totalOcc = records.reduce((a, r) => a + (Number(r.occurrences) || 0), 0)
    const totalPrevOcc = records.reduce((a, r) => a + (Number(r.previousOccurrences) || 0), 0)
    const globalVariation = totalPrevOcc > 0 ? Math.round(((totalOcc - totalPrevOcc) / totalPrevOcc) * 100) : 0

    const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
    const categories = records.reduce((acc, r) => {
      const c = r.category || 'Não especificado'
      if (!acc[c]) acc[c] = { total: 0, prev: 0 }
      acc[c].total += Number(r.occurrences) || 0
      acc[c].prev += Number(r.previousOccurrences) || 0
      return acc
    }, {})
    const provinceOcc = provinces.map(prov => {
      const provRec = records.filter(r => r.province === prov)
      const total = provRec.reduce((a, r) => a + (Number(r.occurrences) || 0), 0)
      const prev = provRec.reduce((a, r) => a + (Number(r.previousOccurrences) || 0), 0)
      const pct = totalOcc > 0 ? Math.round((total / totalOcc) * 100) : 0
      const variation = prev > 0 ? Math.round(((total - prev) / prev) * 100) : 0
      return { province: prov, total, prev, pct, variation, topCat: provRec.reduce((acc, r) => { const c = r.category || '—'; acc[c] = (acc[c] || 0) + (Number(r.occurrences) || 0); return acc }, {}) }
    }).sort((a, b) => b.total - a.total)

    return { totalOcc, totalPrevOcc, globalVariation, provinces, categories, provinceOcc }
  }, [records])

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  if (!records.length) {
    return (
      <div className={`${bg} min-h-96 flex items-center justify-center rounded-2xl`}>
        <div className="text-center p-12">
          <ShieldAlert className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className={`text-lg font-bold ${text}`}>Sem dados do Módulo 2</h3>
          <p className={`text-sm ${sub} mt-2`}>Importe registos de Inteligência Criminal para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  const categoryChartData = Object.entries(stats.categories)
    .map(([name, v]) => ({ name: name.length > 30 ? name.slice(0, 30) + '…' : name, Actual: v.total, Anterior: v.prev, Peso: stats.totalOcc > 0 ? Math.round((v.total / stats.totalOcc) * 100) : 0 }))
    .sort((a, b) => b.Actual - a.Actual)
    .slice(0, 8)

  const provinceChartData = stats.provinceOcc.map(p => ({ name: p.province.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'), value: p.total, Peso: p.pct }))

  return (
    <div className={`${bg} p-6 rounded-2xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D01B28] to-[#8b0000] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className={`text-xl font-black ${text}`}>Relatório Infográfico — Módulo 2</h2>
            <p className={`text-sm ${sub}`}>Inteligência Criminal · {stats.totalOcc.toLocaleString('pt-MZ')} ocorrências · {stats.provinces.length} províncias</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportXLSX(records, `UTIP_Modulo2_Relatorio_Criminal_${new Date().toISOString().slice(0, 10)}.xlsx`, 'Inteligência Criminal')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total de Ocorrências', value: stats.totalOcc.toLocaleString('pt-MZ'), color: '#D01B28' },
          { label: 'Período Anterior', value: stats.totalPrevOcc.toLocaleString('pt-MZ'), color: '#94a3b8' },
          { label: 'Variação Global', value: `${stats.globalVariation > 0 ? '+' : ''}${stats.globalVariation}%`, color: stats.globalVariation > 0 ? '#D01B28' : '#10b981' },
          { label: 'Categorias Distintas', value: Object.keys(stats.categories).length, color: '#1E60AA' },
        ].map(kpi => (
          <div key={kpi.label} className={`rounded-xl border p-4 ${card}`}>
            <p className={`text-xs font-bold uppercase tracking-wider ${sub} mb-1`}>{kpi.label}</p>
            <p className="text-3xl font-black" style={{ color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className={`rounded-xl border p-5 ${card}`}>
          <h3 className={`text-sm font-bold ${text} mb-4`}>Ocorrências por Categoria (Actual vs. Anterior)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis type="number" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff', border: '1px solid #1a3454' }} />
              <Legend />
              <Bar dataKey="Actual" fill="#D01B28" radius={[0, 2, 2, 0]} />
              <Bar dataKey="Anterior" fill="#94a3b8" radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`rounded-xl border p-5 ${card}`}>
          <h3 className={`text-sm font-bold ${text} mb-4`}>Ocorrências por Província</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={provinceChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: isDark ? '#94a3b8' : '#64748b' }} angle={-30} textAnchor="end" height={45} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff' }} />
              <Bar dataKey="value" name="Ocorrências" fill="#1E60AA" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Provincial table with Peso % */}
      <div className={`rounded-xl border ${card} overflow-hidden mb-4`}>
        <div className="p-4 border-b border-slate-200 dark:border-[#1a3454]">
          <h3 className={`text-sm font-bold ${text}`}>Tabela Provincial — Peso (%) e Variação</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={isDark ? 'bg-[#0a192c]' : 'bg-slate-50'}>
              <tr>
                {['#', 'Província', 'Ocorrências', 'Anterior', 'Variação %', 'Peso (%)'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wider ${sub}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.provinceOcc.map((p, i) => (
                <tr key={p.province} className={`border-t ${isDark ? 'border-[#1a3454] hover:bg-[#0a192c]' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <td className={`px-4 py-3 font-bold text-xs ${sub}`}>{i + 1}</td>
                  <td className={`px-4 py-3 font-medium ${text}`}>{p.province}</td>
                  <td className="px-4 py-3 font-bold text-red-500">{p.total.toLocaleString('pt-MZ')}</td>
                  <td className={`px-4 py-3 ${sub}`}>{p.prev.toLocaleString('pt-MZ')}</td>
                  <td className={`px-4 py-3 font-bold text-xs ${p.variation > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                    {p.variation > 0 ? '+' : ''}{p.variation}%
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full bg-[#D01B28]" style={{ width: `${p.pct}%` }} />
                      </div>
                      <span className={`text-xs font-bold w-10 text-right ${text}`}>{p.pct}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className={`text-xs ${sub} text-center`}>
        ⚠️ Este infográfico é gerado automaticamente. Os resultados requerem revisão e aprovação humana antes de publicação oficial.
      </p>
    </div>
  )
}
