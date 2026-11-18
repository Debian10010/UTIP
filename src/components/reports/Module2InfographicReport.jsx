import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  ShieldAlert, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Printer, Info, FileText, Database, MapPin, Scale, BellRing,
} from 'lucide-react'
import { exportModule2XLSX, exportInfographicPDF } from '../../services/exportService'

// ─── Paleta institucional ──────────────────────────────────────────────────
const BLUE_DARK  = '#0A2E5C'
const BLUE_MID   = '#1E60AA'
const BLUE_LIGHT = '#E8F0FB'
const RED        = '#D01B28'
const GREEN      = '#10B981'
const ORANGE     = '#F59E0B'
const GREY_LINE  = '#E2E8F0'

export default function Module2InfographicReport({ records = [] }) {
  const printRef = useRef(null)

  const stats = useMemo(() => {
    if (!records.length) return null

    const totalOcc = records.reduce((a, r) => a + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
    const totalPrevOcc = records.reduce((a, r) => a + (Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0), 0)
    const globalVariation = totalPrevOcc > 0 ? Math.round(((totalOcc - totalPrevOcc) / totalPrevOcc) * 100) : 0

    // Por província
    const provMap = {}
    records.forEach(r => {
      const p = r.province || r.provincia || 'Não identificada'
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      const prev = Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0
      if (!provMap[p]) provMap[p] = { occ: 0, prev: 0, records: 0 }
      provMap[p].occ += occ
      provMap[p].prev += prev
      provMap[p].records += 1
    })

    const provList = Object.entries(provMap).map(([province, v]) => ({
      name: province.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'),
      fullName: province,
      value: v.occ,
      prev: v.prev,
      weight: totalOcc > 0 ? Math.round((v.occ / totalOcc) * 100) : 0,
      variation: v.prev > 0 ? Math.round(((v.occ - v.prev) / v.prev) * 100) : 0,
    })).sort((a, b) => b.value - a.value)

    // Por Categoria Criminal
    const catMap = {}
    records.forEach(r => {
      const c = r.category || r.categoria || r.criminalCategory || 'Outros Crimes'
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      const prev = Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0
      if (!catMap[c]) catMap[c] = { occ: 0, prev: 0, count: 0 }
      catMap[c].occ += occ
      catMap[c].prev += prev
      catMap[c].count += 1
    })

    const catList = Object.entries(catMap).map(([category, v]) => ({
      name: category,
      actual: v.occ,
      anterior: v.prev,
      weight: totalOcc > 0 ? Math.round((v.occ / totalOcc) * 100) : 0,
    })).sort((a, b) => b.actual - a.actual)

    // Tendência (Donut)
    const trendCounts = { 'Aumento': 0, 'Diminuição': 0, 'Estável': 0 }
    records.forEach(r => {
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      const prev = Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0
      const t = (r.trend || r.tendencia || '').toLowerCase()
      if (t.includes('aument') || t.includes('agrav') || (occ > prev && prev > 0)) {
        trendCounts['Aumento'] += 1
      } else if (t.includes('dimin') || t.includes('reduc') || (occ < prev && prev > 0)) {
        trendCounts['Diminuição'] += 1
      } else {
        trendCounts['Estável'] += 1
      }
    })

    // Totais adicionais de inteligência
    const casesForwarded = records.reduce((a, r) => a + (Number(r.casesForwarded) || Number(r.casosEncaminhados) || 0), 0)
    const casesResolved = records.reduce((a, r) => a + (Number(r.casesResolved) || Number(r.casosConcluidos) || 0), 0)
    const alertsIssued = records.reduce((a, r) => a + (Number(r.alertsIssued) || Number(r.alertasEmitidos) || 0), 0)

    // Qualidade
    const pendingVerif = records.filter(r =>
      !r.verificationStatus || r.verificationStatus === 'Pendente' || r.verificationStatus === 'pending'
    ).length
    const draftCount = records.filter(r =>
      !r.status || r.status === 'draft' || r.status === 'Rascunho'
    ).length

    // Leitura analítica criminal
    const topCat = catList[0]
    const topProv = provList[0]
    const reading = []
    if (topProv) {
      reading.push(`A província com maior incidência é <strong>${topProv.fullName}</strong> com <strong>${topProv.value.toLocaleString('pt-MZ')} ocorrências</strong> (${topProv.weight}% do total nacional).`)
    }
    if (topCat) {
      reading.push(`Categoria com maior volume: <strong>${topCat.name}</strong> com <strong>${topCat.actual.toLocaleString('pt-MZ')} casos</strong> (${topCat.weight}% da criminalidade).`)
    }
    reading.push(`Variação criminal global: <strong>${globalVariation > 0 ? '+' : ''}${globalVariation}%</strong> face ao período anterior (${totalOcc.toLocaleString('pt-MZ')} vs ${totalPrevOcc.toLocaleString('pt-MZ')}).`)
    if (casesForwarded > 0 || casesResolved > 0) {
      reading.push(`Resolução e encaminhamento: <strong>${casesForwarded} casos encaminhados</strong> ao tribunal/SERNIC e <strong>${casesResolved} casos concluídos</strong>.`)
    }
    if (alertsIssued > 0) {
      reading.push(`Emitidos <strong>${alertsIssued} alertas analíticos</strong> operacionais e de inteligência para o terreno.`)
    }

    return {
      totalOcc, totalPrevOcc, globalVariation, provList, catList,
      trendCounts, casesForwarded, casesResolved, alertsIssued,
      pendingVerif, draftCount, reading, totalRecords: records.length,
    }
  }, [records])

  if (!records.length) {
    return (
      <div className="bg-[#F5F7FA] min-h-96 flex items-center justify-center rounded-2xl border border-slate-200">
        <div className="text-center p-12">
          <ShieldAlert className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700">Sem dados do Módulo 2</h3>
          <p className="text-sm text-slate-500 mt-2">Importe ou cadastre registos de Inteligência Criminal para gerar este painel.</p>
        </div>
      </div>
    )
  }

  const trendPieData = [
    { name: 'Aumento', value: stats.trendCounts['Aumento'], color: RED },
    { name: 'Estável', value: stats.trendCounts['Estável'], color: BLUE_MID },
    { name: 'Diminuição', value: stats.trendCounts['Diminuição'], color: GREEN },
  ].filter(d => d.value > 0)

  // Comparação top categorias
  const comparisonData = stats.catList.slice(0, 5).map(c => ({
    name: c.name.length > 20 ? c.name.slice(0, 20) + '…' : c.name,
    Actual: c.actual,
    Anterior: c.anterior,
  }))

  return (
    <div ref={printRef} style={{ fontFamily: 'Inter, Arial, sans-serif', backgroundColor: '#F5F7FA', borderRadius: 16, overflow: 'hidden' }}>

      {/* ── CABEÇALHO INSTITUCIONAL ───────────────────────────────────────── */}
      <div style={{ background: `linear-gradient(135deg, #1C0A35 0%, #0A2E5C 50%, #1E60AA 100%)`, padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert style={{ width: 32, height: 32, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>MÓDULO 2 — INTELIGÊNCIA CRIMINAL</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>PAINEL DE ANÁLISE DE CRIMINALIDADE AGREGADA</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Incidência Criminal • Padrões Recorrentes • Alertas Analíticos</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#fff' }}>
            Período: {records[0]?.referencePeriod || records[0]?.period || 'Outubro 2026'}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => exportModule2XLSX(records, records[0]?.referencePeriod || records[0]?.period || 'Outubro 2026', `UTIP_Modulo2_Criminal_${new Date().toISOString().slice(0,10)}.xlsx`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: '#10B981', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <FileSpreadsheet style={{ width: 14, height: 14 }} /> Excel (.xlsx)
            </button>
            <button
              onClick={() => exportInfographicPDF(printRef.current, `UTIP_Infografico_Modulo2_${new Date().toISOString().slice(0,10)}.pdf`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <Printer style={{ width: 14, height: 14 }} /> PDF (.pdf)
            </button>
          </div>
        </div>
      </div>

      {/* ── FAIXA DE AVISO ────────────────────────────────────────────────── */}
      <div style={{ background: '#FEF3C7', borderLeft: `4px solid ${ORANGE}`, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info style={{ width: 18, height: 18, color: ORANGE, flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>
          DADOS AGREGADOS DE INTELIGÊNCIA CRIMINAL — CONTAGENS CONSOLIDADAS SEM DADOS NOMINAIS SENSÍVEIS
        </span>
      </div>

      {/* ── CONTEÚDO PRINCIPAL ────────────────────────────────────────────── */}
      <div style={{ padding: '20px 24px' }}>

        {/* ── LINHA 1: 3 painéis ─────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr 1fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 1 — Distribuição por Província */}
          <div style={cardStyle}>
            <PanelHeader icon={<MapPin style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Distribuição por Província (Ocorrências)" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={stats.provList} margin={{ top: 10, right: 10, left: -15, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip formatter={(v) => [`${v} ocorrências`, 'Total']} />
                <Bar dataKey="value" fill={BLUE_MID} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fontWeight: 700, fill: BLUE_DARK }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: 'center', fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 4 }}>
              Total Nacional: <span style={{ color: RED, fontWeight: 900 }}>{stats.totalOcc.toLocaleString('pt-MZ')} ocorrências</span>
            </div>
          </div>

          {/* Painel 2 — Tendência Criminal (donut) */}
          <div style={cardStyle}>
            <PanelHeader icon={<TrendingUp style={{ width: 15, height: 15, color: stats.globalVariation > 0 ? RED : GREEN }} />} title="Tendência Criminal Observada" />
            <div style={{ position: 'relative', height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trendPieData} dataKey="value" nameKey="name"
                    cx="45%" cy="50%" innerRadius={45} outerRadius={70}
                    startAngle={90} endAngle={-270}
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                      const RADIAN = Math.PI / 180
                      const radius = innerRadius + (outerRadius - innerRadius) * 0.5
                      const x = cx + (radius + 20) * Math.cos(-midAngle * RADIAN)
                      const y = cy + (radius + 20) * Math.sin(-midAngle * RADIAN)
                      return percent > 0.05 ? (
                        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700} fill={BLUE_DARK}>
                          {`${(percent * 100).toFixed(0)}%`}
                        </text>
                      ) : null
                    }}
                    labelLine={false}
                  >
                    {trendPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Centro do donut */}
              <div style={{ position: 'absolute', top: '50%', left: '45%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: stats.globalVariation > 0 ? RED : GREEN }}>
                  {stats.globalVariation > 0 ? '+' : ''}{stats.globalVariation}%
                </div>
                <div style={{ fontSize: 9, color: '#64748b', fontWeight: 600 }}>Variação</div>
              </div>
              {/* Legenda lateral */}
              <div style={{ position: 'absolute', right: 0, top: '15%', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {trendPieData.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 10, color: '#374151' }}>{d.name} ({d.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Painel 3 — Comparação Período Actual vs Anterior */}
          <div style={cardStyle}>
            <PanelHeader icon={<Scale style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Ocorrências: Actual vs. Anterior" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} angle={-15} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="Actual" fill={RED} radius={[3, 3, 0, 0]} name="Período Actual" />
                <Bar dataKey="Anterior" fill="#94A3B8" radius={[3, 3, 0, 0]} name="Período Anterior" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── LINHA 2: 3 painéis ─────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 0.9fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 4 — Categorias Criminais e Peso % */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Categorias Criminais & Peso Nacional" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8 }}>
              {stats.catList.slice(0, 5).map((cat, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: i % 2 === 0 ? BLUE_LIGHT : '#fff', borderRadius: 8, padding: '6px 10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: BLUE_DARK, maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cat.name}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: RED }}>{cat.actual.toLocaleString('pt-MZ')}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: BLUE_MID, background: '#fff', border: `1px solid ${BLUE_LIGHT}`, borderRadius: 20, padding: '1px 7px' }}>
                      {cat.weight}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Painel 5 — Casos e Alertas Operacionais */}
          <div style={cardStyle}>
            <PanelHeader icon={<BellRing style={{ width: 15, height: 15, color: ORANGE }} />} title="Casos & Alertas Emitidos" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {[
                { label: 'Casos Encaminhados (Tribunal/SERNIC)', value: stats.casesForwarded, color: BLUE_MID },
                { label: 'Casos Concluídos / Resolvidos', value: stats.casesResolved, color: GREEN },
                { label: 'Alertas Analíticos Emitidos', value: stats.alertsIssued, color: RED },
                { label: 'Fichas Registadas no Período', value: stats.totalRecords, color: BLUE_DARK },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 3 ? `1px solid ${GREY_LINE}` : 'none' }}>
                  <span style={{ fontSize: 10, color: '#374151', fontWeight: 600 }}>{item.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 900, color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Painel 6 — Qualidade / Estado dos Dados */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Qualidade & Validação" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {[
                { label: 'Verificação pendente', value: stats.pendingVerif, icon: '⚠️', color: ORANGE },
                { label: 'Estado dos Registos: Rascunho', value: stats.draftCount, icon: '📄', color: '#64748b' },
                { label: 'Registos Auditados / Aprovados', value: stats.totalRecords - stats.pendingVerif, icon: '✅', color: GREEN },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 2 ? `1px solid ${GREY_LINE}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{item.icon}</span>
                    <span style={{ fontSize: 10, color: '#374151', fontWeight: 500 }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 900, color: item.color }}>
                    {item.value} / {stats.totalRecords}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── LINHA 3: Leitura Analítica + Disclaimer ────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>

          {/* Painel 7 — Leitura Analítica Criminal */}
          <div style={{ ...cardStyle, background: BLUE_LIGHT, border: `1px solid #BFDBFE` }}>
            <PanelHeader icon={<CheckCircle2 style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Leitura Analítica Criminal" />
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {stats.reading.map((line, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <CheckCircle2 style={{ width: 14, height: 14, color: GREEN, flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 11, color: BLUE_DARK, lineHeight: 1.5 }}
                    dangerouslySetInnerHTML={{ __html: line }} />
                </div>
              ))}
            </div>
          </div>

          {/* Painel 8 — Disclaimer */}
          <div style={{ ...cardStyle, background: '#FFF8E1', border: `1px solid #FCD34D`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <AlertTriangle style={{ width: 32, height: 32, color: ORANGE, margin: '0 auto 10px' }} />
              <p style={{ fontSize: 12, fontWeight: 700, color: '#78350F', lineHeight: 1.6, textAlign: 'center' }}>
                Este módulo apresenta dados agregados de inteligência criminal,<br />
                tendências e alertas analíticos para suporte à decisão policial.
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 10, color: '#94a3b8' }}>
          Sistema UTIP — Unidade Técnica de Inteligência Policial • Relatório de Inteligência Criminal
        </div>
      </div>
    </div>
  )
}

const cardStyle = {
  background: '#fff',
  border: `1px solid ${GREY_LINE}`,
  borderRadius: 12,
  padding: '14px 16px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
}

function PanelHeader({ icon, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, paddingBottom: 8, borderBottom: `2px solid #0A2E5C` }}>
      {icon}
      <span style={{ fontSize: 12, fontWeight: 800, color: '#0A2E5C', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{title}</span>
    </div>
  )
}
