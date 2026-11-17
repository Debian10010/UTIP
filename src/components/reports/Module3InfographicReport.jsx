import React, { useMemo } from 'react'
import { ShieldCheck, Activity, TrendingUp, AlertTriangle, Printer, FileSpreadsheet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useTheme } from '../../hooks/useTheme'
import { exportXLSX } from '../../services/exportService'

export default function Module3InfographicReport({ records = [] }) {
  const { isDark } = useTheme()

  const stats = useMemo(() => {
    if (!records.length) return null

    const provinces = [...new Set(records.map(r => r.province).filter(Boolean))]
    const totalPlanned = records.reduce((a, r) => a + (Number(r.plannedActivities) || 0), 0)
    const totalRealized = records.reduce((a, r) => a + (Number(r.realizedActivities) || 0), 0)
    const globalExecRate = totalPlanned > 0 ? Math.round((totalRealized / totalPlanned) * 100) : 0
    const totalOcc = records.reduce((a, r) => a + (Number(r.occurrences) || 0), 0)

    const constraints = records.reduce((acc, r) => {
      const c = r.constraints || 'Não especificado'
      acc[c] = (acc[c] || 0) + 1
      return acc
    }, {})

    const provinceData = provinces.map(prov => {
      const provRec = records.filter(r => r.province === prov)
      const planned = provRec.reduce((a, r) => a + (Number(r.plannedActivities) || 0), 0)
      const realized = provRec.reduce((a, r) => a + (Number(r.realizedActivities) || 0), 0)
      const rate = planned > 0 ? Math.round((realized / planned) * 100) : 0
      const occ = provRec.reduce((a, r) => a + (Number(r.occurrences) || 0), 0)
      const topConstraint = provRec.reduce((acc, r) => { const c = r.constraints || '—'; acc[c] = (acc[c] || 0) + 1; return acc }, {})
      return { province: prov, planned, realized, rate, occ, topConstraint: Object.entries(topConstraint).sort((a, b) => b[1] - a[1])[0]?.[0] || '—' }
    }).sort((a, b) => b.realized - a.realized)

    return { provinces, totalPlanned, totalRealized, globalExecRate, totalOcc, constraints, provinceData }
  }, [records])

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  if (!records.length) {
    return (
      <div className={`${bg} min-h-96 flex items-center justify-center rounded-2xl`}>
        <div className="text-center p-12">
          <ShieldCheck className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className={`text-lg font-bold ${text}`}>Sem dados do Módulo 3</h3>
          <p className={`text-sm ${sub} mt-2`}>Importe registos de Inteligência Operacional para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  const execRateByProvince = stats.provinceData.map(p => ({
    name: p.province.replace('Província de ', '').replace('Cidade de ', ''),
    Planeadas: p.planned,
    Realizadas: p.realized,
  }))

  const constraintData = Object.entries(stats.constraints)
    .map(([name, value]) => ({ name: name.length > 30 ? name.slice(0, 30) + '…' : name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)

  const rateColor = stats.globalExecRate >= 80 ? '#10b981' : stats.globalExecRate >= 60 ? '#f59e0b' : '#D01B28'

  return (
    <div className={`${bg} p-6 rounded-2xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10b981] to-[#047857] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className={`text-xl font-black ${text}`}>Relatório Infográfico — Módulo 3</h2>
            <p className={`text-sm ${sub}`}>Inteligência Operacional e Territorial · {records.length} registos · {stats.provinces.length} províncias</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportXLSX(records, `UTIP_Modulo3_Relatorio_Operacional_${new Date().toISOString().slice(0, 10)}.xlsx`, 'Inteligência Operacional')}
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
          { label: 'Actividades Planeadas', value: stats.totalPlanned.toLocaleString('pt-MZ'), color: '#1E60AA' },
          { label: 'Actividades Realizadas', value: stats.totalRealized.toLocaleString('pt-MZ'), color: '#10b981' },
          { label: 'Taxa de Execução Global', value: `${stats.globalExecRate}%`, color: rateColor },
          { label: 'Ocorrências Registadas', value: stats.totalOcc.toLocaleString('pt-MZ'), color: '#D01B28' },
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
          <h3 className={`text-sm font-bold ${text} mb-4`}>Actividades Planeadas vs. Realizadas por Província</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={execRateByProvince}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: isDark ? '#94a3b8' : '#64748b' }} angle={-30} textAnchor="end" height={45} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff' }} />
              <Legend />
              <Bar dataKey="Planeadas" fill="#1E60AA" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Realizadas" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`rounded-xl border p-5 ${card}`}>
          <h3 className={`text-sm font-bold ${text} mb-4`}>Constrangimentos Identificados</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={constraintData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1a3454' : '#e2e8f0'} />
              <XAxis type="number" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 9, fill: isDark ? '#94a3b8' : '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: isDark ? '#0d1f36' : '#fff' }} />
              <Bar dataKey="value" name="Registos" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Provincial table */}
      <div className={`rounded-xl border ${card} overflow-hidden mb-4`}>
        <div className="p-4 border-b border-slate-200 dark:border-[#1a3454]">
          <h3 className={`text-sm font-bold ${text}`}>Tabela Provincial — Execução e Ocorrências</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={isDark ? 'bg-[#0a192c]' : 'bg-slate-50'}>
              <tr>
                {['#', 'Província', 'Planeadas', 'Realizadas', 'Taxa (%)', 'Ocorrências', 'Principal Constrangimento'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wider ${sub}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.provinceData.map((p, i) => (
                <tr key={p.province} className={`border-t ${isDark ? 'border-[#1a3454] hover:bg-[#0a192c]' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <td className={`px-4 py-3 font-bold text-xs ${sub}`}>{i + 1}</td>
                  <td className={`px-4 py-3 font-medium ${text}`}>{p.province}</td>
                  <td className={`px-4 py-3 ${sub}`}>{p.planned.toLocaleString('pt-MZ')}</td>
                  <td className="px-4 py-3 font-bold text-emerald-500">{p.realized.toLocaleString('pt-MZ')}</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold text-sm ${p.rate >= 80 ? 'text-emerald-500' : p.rate >= 60 ? 'text-amber-500' : 'text-red-500'}`}>{p.rate}%</span>
                  </td>
                  <td className="px-4 py-3 font-bold text-red-400">{p.occ.toLocaleString('pt-MZ')}</td>
                  <td className={`px-4 py-3 text-xs ${sub}`}>{p.topConstraint.length > 40 ? p.topConstraint.slice(0, 40) + '…' : p.topConstraint}</td>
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
