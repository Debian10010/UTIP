import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  ShieldAlert, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, Scale, BellRing,
} from 'lucide-react'
import { exportModule2XLSX } from '../../services/exportService'
import UTIPPDFTemplate, { UTIP_COLORS } from './UTIPPDFTemplate'

const { BLUE_DARK, BLUE_MID, BLUE_LIGHT, BLUE_PALE, BG_PANEL, WHITE, RED, GREEN, ORANGE, GREY_LINE } = UTIP_COLORS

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
      const p = r.province || r.provincia || 'Maputo'
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      provMap[p] = (provMap[p] || 0) + occ
    })

    const provList = Object.entries(provMap).map(([province, occ]) => ({
      name: province.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'),
      value: occ,
    })).sort((a, b) => b.value - a.value).slice(0, 6)

    // Por Categoria Criminal
    const catMap = {}
    records.forEach(r => {
      const c = r.category || r.categoria || r.criminalCategory || 'Crimes contra Propriedade'
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      catMap[c] = (catMap[c] || 0) + occ
    })

    const catList = Object.entries(catMap).map(([category, occ]) => ({
      name: category,
      value: occ,
    })).sort((a, b) => b.value - a.value)

    // Tendência (Donut)
    const trendCounts = { 'Aumento': 0, 'Situação Mista': 0, 'Diminuição': 0 }
    records.forEach(r => {
      const occ = Number(r.occurrences) || Number(r.ocorrencias) || 0
      const prev = Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0
      const t = (r.trend || r.tendencia || '').toLowerCase()
      if (t.includes('aument') || t.includes('agrav') || (occ > prev && prev > 0)) {
        trendCounts['Aumento'] += 1
      } else if (t.includes('dimin') || t.includes('reduc') || (occ < prev && prev > 0)) {
        trendCounts['Diminuição'] += 1
      } else {
        trendCounts['Situação Mista'] += 1
      }
    })

    const casesForwarded = records.reduce((a, r) => a + (Number(r.casesForwarded) || Number(r.casosEncaminhados) || 0), 0)
    const casesResolved  = records.reduce((a, r) => a + (Number(r.casesResolved) || Number(r.casosConcluidos) || 0), 0)
    const alertsIssued   = records.reduce((a, r) => a + (Number(r.alertsIssued) || Number(r.alertasEmitidos) || 0), 0)

    const pendingVerif = records.filter(r =>
      !r.verificationStatus || r.verificationStatus === 'Pendente' || r.verificationStatus === 'pending'
    ).length
    const draftCount = records.filter(r =>
      !r.status || r.status === 'draft' || r.status === 'Rascunho'
    ).length

    // Leitura analítica criminal
    const topProv = provList[0]
    const topCat = catList[0]
    const reading = []
    if (topProv) {
      reading.push(`Maior incidência criminal registada em ${topProv.name} (${topProv.value} ocorrências).`)
    }
    if (topCat) {
      reading.push(`Tipologia predominante: ${topCat.name} (${topCat.value} ocorrências).`)
    }
    reading.push(`Variação criminal global calculada em ${globalVariation > 0 ? '+' : ''}${globalVariation}% face ao período anterior.`)

    return {
      totalOcc, totalPrevOcc, globalVariation, provList, catList,
      trendCounts, casesForwarded, casesResolved, alertsIssued,
      pendingVerif, draftCount, reading, totalRecords: records.length,
    }
  }, [records])

  if (!records.length || !stats) {
    return (
      <div style={{ background: BG_PANEL, minHeight: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, border: `1px solid ${GREY_LINE}` }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ShieldAlert style={{ width: 56, height: 56, color: '#94a3b8', margin: '0 auto 14px' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155' }}>Sem dados do Módulo 2</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>Importe ou registe dados de Inteligência Criminal para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  const trendPieData = [
    { name: 'Aumento',        value: stats.trendCounts['Aumento'] || 0,        color: RED      },
    { name: 'Situação Mista', value: stats.trendCounts['Situação Mista'] || 0, color: ORANGE   },
    { name: 'Diminuição',     value: stats.trendCounts['Diminuição'] || 0,     color: GREEN    },
  ].filter(d => d.value > 0)

  // Top 3 Tipologias criminais para o gráfico de barras
  const topCategoriesData = stats.catList.slice(0, 3).map((c, i) => ({
    name: c.name.length > 14 ? c.name.slice(0, 14) + '…' : c.name,
    value: c.value,
    color: i === 0 ? RED : (i === 1 ? BLUE_MID : GREEN),
  }))

  const period = records[0]?.referencePeriod || records[0]?.period || '01 – 31 Outubro 2026'

  // Cartões da Linha 1
  const row1Cards = [
    {
      title: 'Distribuição por Província',
      icon: MapPin,
      footerBadge: `Total de Ocorrências: ${stats.totalOcc}`,
      content: (
        <ResponsiveContainer width="100%" height={124}>
          <BarChart data={stats.provList} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} />
            <Bar dataKey="value" fill={BLUE_MID} radius={[2, 2, 0, 0]} barSize={28}>
              <LabelList dataKey="value" position="top" style={{ fontSize: 11, fontWeight: 800, fill: '#00224A' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      title: 'Tendência Face ao Período Anterior',
      icon: TrendingUp,
      padding: '4px 8px 4px 4px',
      content: (
        <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
          <div style={{ width: '50%', height: '100%', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trendPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={50}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {trendPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <span style={{ fontSize: 15, fontWeight: 900, color: stats.globalVariation > 0 ? RED : GREEN, lineHeight: 1 }}>
                {stats.globalVariation > 0 ? '+' : ''}{stats.globalVariation}%
              </span>
              <span style={{ fontSize: 9, fontWeight: 700, color: '#475569' }}>Variação</span>
            </div>
          </div>
          <div style={{ width: '50%', paddingLeft: 6, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
            {trendPieData.map(item => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                  {item.name} <span style={{ color: '#475569', fontWeight: 600 }}>({item.value})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Tipologias Prevalentes',
      icon: AlertTriangle,
      content: (
        <ResponsiveContainer width="100%" height={145}>
          <BarChart data={topCategoriesData} margin={{ top: 16, right: 10, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#334155', fontWeight: 700 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
              {topCategoriesData.map((entry, index) => (
                <Cell key={`cell-cat-${index}`} fill={entry.color} />
              ))}
              <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 800, fill: '#00224A' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
  ]

  // Cartões da Linha 2
  const row2Cards = [
    {
      title: 'Resolução e Resposta',
      icon: Scale,
      padding: '8px 12px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '100%' }}>
          {[
            { label: 'Casos Encaminhados', val: stats.casesForwarded, color: BLUE_MID },
            { label: 'Casos Concluídos / Resolvidos', val: stats.casesResolved, color: GREEN },
            { label: 'Alertas Analíticos Emitidos', val: stats.alertsIssued, color: ORANGE },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
              <span style={{ fontSize: 10.5, color: '#334155', fontWeight: 600 }}>{item.label}</span>
              <span style={{ fontSize: 13, fontWeight: 900, color: item.color }}>{item.val}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Incidência por Categoria',
      icon: Star,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'space-between', height: '100%' }}>
          {stats.catList.slice(0, 5).map((item, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '3px 6px',
                borderRadius: 4,
                background: '#F8FAFC',
                border: '1px solid #EEF2F6',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, overflow: 'hidden' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: BLUE_MID, display: 'flex', alignItems: 'center', justifyContent: 'center', color: WHITE, fontSize: 8, fontWeight: 900, flexShrink: 0 }}>
                  ✓
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </span>
              </div>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: BLUE_DARK, background: BLUE_PALE, padding: '1px 6px', borderRadius: 10, flexShrink: 0 }}>
                {item.value} casos
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Qualidade / Estado dos Dados',
      icon: Database,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'space-between', height: '100%' }}>
          {[
            { label: 'Verificação pendente', count: stats.pendingVerif, icon: 'alert', color: ORANGE },
            { label: 'Registos validados formalmente', count: stats.totalRecords - stats.pendingVerif, icon: 'check', color: GREEN },
            { label: 'Ocorrências confirmadas', count: stats.totalOcc, icon: 'info', color: BLUE_MID },
            { label: 'Estado dos Registos: Rascunho', count: stats.draftCount, icon: 'doc', color: '#64748b' },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '3px 6px',
                borderRadius: 4,
                background: '#F8FAFC',
                border: '1px solid #EEF2F6',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, maxWidth: '75%' }}>
                <span style={{ width: 15, height: 15, borderRadius: '50%', background: item.color, color: WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9.5, fontWeight: 900, flexShrink: 0 }}>
                  {item.icon === 'alert' ? '!' : item.icon === 'check' ? '✓' : item.icon === 'info' ? 'i' : '≡'}
                </span>
                <span style={{ fontSize: 9.5, fontWeight: 600, color: '#334155', lineHeight: 1.2 }}>
                  {item.label}
                </span>
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: BLUE_DARK, background: BLUE_PALE, padding: '2px 8px', borderRadius: 4, flexShrink: 0 }}>
                {item.count} / {stats.totalRecords}
              </span>
            </div>
          ))}
        </div>
      ),
    },
  ]

  return (
    <UTIPPDFTemplate
      ref={printRef}
      id="utip-infographic-m2"
      moduleTag="MÓDULO 2 — INTELIGÊNCIA CRIMINAL"
      title="PAINEL DOS DADOS SIMULADOS"
      subtitle="Incidência Criminal • Padrões Recorrentes • Alertas Analíticos"
      period={period}
      headerIcon={ShieldAlert}
      headerGradient={`linear-gradient(90deg, #1C0A35 0%, ${BLUE_DARK} 50%, #054C96 100%)`}
      actionTitle="Infográfico Institucional Oficial — Módulo 2"
      onExportExcel={() => exportModule2XLSX(records, period, `UTIP_Modulo2_Criminal_${new Date().toISOString().slice(0,10)}.xlsx`)}
      pdfFilename={`UTIP_Modulo2_Inteligencia_Criminal_${new Date().toISOString().slice(0,10)}.pdf`}
      row1Cards={row1Cards}
      row2Cards={row2Cards}
      readingTitle="Leitura Analítica Criminal"
      readingItems={stats.reading}
      alertMessage="Este módulo analisa tipologias, concentração e gravidade das ocorrências criminais para apoio à decisão tática e estratégica."
    />
  )
}
