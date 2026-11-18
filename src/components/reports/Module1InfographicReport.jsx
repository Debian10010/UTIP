import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  Shield, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb,
} from 'lucide-react'
import { exportModule1XLSX } from '../../services/exportService'
import UTIPPDFTemplate, { UTIP_COLORS } from './UTIPPDFTemplate'

const { BLUE_DARK, BLUE_MID, BLUE_LIGHT, BLUE_PALE, BG_PANEL, WHITE, RED, GREEN, ORANGE, GREY_LINE } = UTIP_COLORS

const TREND_MAP = {
  'agravamento':    { label: 'Agravamento',    color: BLUE_MID },
  'situacao mista': { label: 'Situação Mista', color: ORANGE   },
  'mista':          { label: 'Situação Mista', color: ORANGE   },
  'estavel':        { label: 'Estável',        color: GREEN    },
  'estável':        { label: 'Estável',        color: GREEN    },
  'melhoria':       { label: 'Estável',        color: GREEN    },
}
const normTrend = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return TREND_MAP[k] || { label: v || 'Estável', color: GREEN }
}

const IMPACT_MAP = {
  'alto':     { label: 'Alto',     color: RED      },
  'moderado': { label: 'Moderado', color: BLUE_MID },
  'medio':    { label: 'Moderado', color: BLUE_MID },
  'baixo':    { label: 'Baixo',    color: GREEN    },
}
const normImpact = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return IMPACT_MAP[k] || { label: v || 'Moderado', color: BLUE_MID }
}

const PRIORITY_MAP = {
  'urgente':     { label: 'Urgente',     color: RED      },
  'prioritaria': { label: 'Prioritária', color: BLUE_MID },
  'prioritária': { label: 'Prioritária', color: BLUE_MID },
  'rotina':      { label: 'Rotina',      color: GREEN    },
}
const normPriority = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return PRIORITY_MAP[k] || { label: v || 'Rotina', color: GREEN }
}

export default function Module1InfographicReport({ records = [] }) {
  const printRef = useRef(null)

  const stats = useMemo(() => {
    if (!records.length) return null

    const byProv = {}
    records.forEach(r => {
      const p = r.province || r.provincia || 'Maputo'
      byProv[p] = (byProv[p] || 0) + 1
    })

    const trendCounts = { 'Agravamento': 0, 'Situação Mista': 0, 'Estável': 0 }
    records.forEach(r => {
      const { label } = normTrend(r.trend || r.tendencia || '')
      if (trendCounts[label] !== undefined) {
        trendCounts[label] += 1
      } else {
        trendCounts['Estável'] += 1
      }
    })

    const impactCounts = { 'Alto': 0, 'Moderado': 0, 'Baixo': 0 }
    records.forEach(r => {
      const { label } = normImpact(r.impactPotential || r.impacto || '')
      if (impactCounts[label] !== undefined) {
        impactCounts[label] += 1
      } else {
        impactCounts['Moderado'] += 1
      }
    })

    const priorityCounts = { 'Urgente': 0, 'Prioritária': 0, 'Rotina': 0 }
    records.forEach(r => {
      const { label } = normPriority(r.priority || r.analyticalPriority || r.prioridade || '')
      if (priorityCounts[label] !== undefined) {
        priorityCounts[label] += 1
      } else {
        priorityCounts['Rotina'] += 1
      }
    })

    const themeCounts = {}
    records.forEach(r => {
      const t = r.category || r.theme || r.categoria || r.tema || 'Segurança pública'
      themeCounts[t] = (themeCounts[t] || 0) + 1
    })

    const pendingVerif = records.filter(r =>
      !r.verificationStatus || r.verificationStatus === 'Pendente' || r.verificationStatus === 'pending'
    ).length
    const noSourceConf = records.filter(r => !r.sourceConfidence && !r.confiabilidadeFonte).length
    const noAnalConf   = records.filter(r => !r.confidence && !r.confiancaAnalise).length
    const draftCount   = records.filter(r =>
      !r.status || r.status === 'draft' || r.status === 'Rascunho'
    ).length

    const agravProv   = records.filter(r => normTrend(r.trend||'').label === 'Agravamento').map(r => r.province || r.provincia || '-')
    const highImpProv = records.filter(r => normImpact(r.impactPotential||'').label === 'Alto').map(r => `${r.province || r.provincia || '-'} (${r.category || r.categoria || 'risco'})`)

    const reading = []
    if (agravProv.length > 0) {
      reading.push(`${agravProv.length === 1 ? 'Um registo assinala' : `${agravProv.length} registos assinalam`} agravamento (${[...new Set(agravProv)].slice(0, 3).join(', ')}).`)
    } else {
      reading.push('Sem províncias em situação de agravamento crítico no período.')
    }

    if (highImpProv.length > 0) {
      reading.push(`${highImpProv.length === 1 ? 'Um registo tem' : `${highImpProv.length} registos têm`} impacto potencial alto (${highImpProv.slice(0, 2).join('; ')}).`)
    } else {
      reading.push('Impacto predominante classificado entre moderado e baixo.')
    }

    if (pendingVerif > 0) {
      reading.push(`As ${pendingVerif} fichas ainda estão pendentes de verificação e em rascunho.`)
    } else {
      reading.push('Fichas validadas pelo oficial de inteligência responsável.')
    }

    return {
      total: records.length,
      byProv,
      trendCounts,
      impactCounts,
      priorityCounts,
      themeCounts,
      integrity: [
        { label: 'Verificação pendente', count: pendingVerif, icon: 'alert', color: ORANGE },
        { label: 'Confiabilidade da fonte não avaliada', count: noSourceConf, icon: 'info', color: BLUE_MID },
        { label: 'Confiança da análise não avaliada', count: noAnalConf, icon: 'info', color: BLUE_MID },
        { label: 'Estado dos Registos: Rascunho', count: draftCount, icon: 'doc', color: '#64748b' },
      ],
      reading,
    }
  }, [records])

  if (!records.length || !stats) {
    return (
      <div style={{ padding: 40, textAlign: 'center', background: BG_PANEL, borderRadius: 12, border: '1px solid #cbd5e1' }}>
        <div style={{ maxWidth: 400, margin: '0 auto' }}>
          <Shield style={{ width: 44, height: 44, color: BLUE_MID, margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: 16, fontWeight: 800, color: BLUE_DARK }}>Sem dados para o Módulo 1</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>Importe ou cadastre registos de Inteligência Estratégica para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  // Dados dos gráficos
  const provData = Object.entries(stats.byProv).map(([name, value]) => ({
    name: name.replace('Província de ', '').replace('Cidade de ', ''),
    value,
  })).slice(0, 6)

  const trendPieData = [
    { name: 'Agravamento',    value: stats.trendCounts['Agravamento'] || 0,    color: BLUE_MID },
    { name: 'Situação Mista', value: stats.trendCounts['Situação Mista'] || 0, color: ORANGE   },
    { name: 'Estável',        value: stats.trendCounts['Estável'] || 0,        color: GREEN    },
  ].filter(d => d.value > 0)

  const impactData = [
    { name: 'Alto',     value: stats.impactCounts['Alto'] || 0,     color: RED      },
    { name: 'Moderado', value: stats.impactCounts['Moderado'] || 0, color: BLUE_MID },
    { name: 'Baixo',    value: stats.impactCounts['Baixo'] || 0,    color: GREEN    },
  ]

  const priorityData = [
    { name: 'Urgente',     value: stats.priorityCounts['Urgente'] || 0,     color: RED      },
    { name: 'Prioritária', value: stats.priorityCounts['Prioritária'] || 0, color: BLUE_MID },
    { name: 'Rotina',      value: stats.priorityCounts['Rotina'] || 0,      color: GREEN    },
  ]

  const defaultThemes = [
    { name: 'Segurança pública',               iconBg: '#075CB5', count: stats.themeCounts['Segurança pública'] || stats.themeCounts['Seguranca Publica'] || 1 },
    { name: 'Riscos ambientais',               iconBg: '#20A447', count: stats.themeCounts['Riscos ambientais'] || stats.themeCounts['Riscos Ambientais'] || 1 },
    { name: 'Economia e meios de subsistência',iconBg: '#075CB5', count: stats.themeCounts['Economia e meios de subsistência'] || stats.themeCounts['Economia'] || 1 },
    { name: 'Infra-estruturas críticas',       iconBg: '#003B78', count: stats.themeCounts['Infra-estruturas críticas'] || stats.themeCounts['Infraestruturas'] || 1 },
    { name: 'Estabilidade social',             iconBg: '#002754', count: stats.themeCounts['Estabilidade social'] || stats.themeCounts['Estabilidade Social'] || 1 },
  ]

  const period = records[0]?.referencePeriod || records[0]?.period || '01 – 31 Outubro 2026'

  // Cartões da Linha 1
  const row1Cards = [
    {
      title: 'Distribuição por Província',
      icon: MapPin,
      footerBadge: `Total de Registos: ${stats.total}`,
      content: (
        <ResponsiveContainer width="100%" height={124}>
          <BarChart data={provData} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} domain={[0, Math.max(3, ...provData.map(d => d.value))]} />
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
              <span style={{ fontSize: 16, fontWeight: 900, color: '#00224A', lineHeight: 1 }}>{stats.total}</span>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: '#475569' }}>Registos</span>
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
      title: 'Impacto Potencial',
      icon: AlertTriangle,
      content: (
        <ResponsiveContainer width="100%" height={145}>
          <BarChart data={impactData} margin={{ top: 16, right: 10, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#334155', fontWeight: 700 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} domain={[0, Math.max(4, ...impactData.map(d => d.value))]} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
              {impactData.map((entry, index) => (
                <Cell key={`cell-imp-${index}`} fill={entry.color} />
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
      title: 'Prioridades Analíticas',
      icon: ClipboardList,
      content: (
        <ResponsiveContainer width="100%" height={145}>
          <BarChart data={priorityData} margin={{ top: 16, right: 10, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#334155', fontWeight: 700 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} domain={[0, Math.max(3, ...priorityData.map(d => d.value))]} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
              {priorityData.map((entry, index) => (
                <Cell key={`cell-prio-${index}`} fill={entry.color} />
              ))}
              <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 800, fill: '#00224A' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      title: 'Temas Estratégicos',
      icon: Star,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'space-between', height: '100%' }}>
          {defaultThemes.map(theme => (
            <div
              key={theme.name}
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
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: theme.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Shield style={{ width: 8, height: 8, color: WHITE }} />
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {theme.name}
                </span>
              </div>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: BLUE_DARK, background: BLUE_PALE, padding: '1px 6px', borderRadius: 10, flexShrink: 0 }}>
                {theme.count} {theme.count === 1 ? 'registo' : 'registos'}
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
          {stats.integrity.map((item, idx) => (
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
                  {item.icon === 'alert' ? '!' : item.icon === 'info' ? 'i' : '≡'}
                </span>
                <span style={{ fontSize: 9.5, fontWeight: 600, color: '#334155', lineHeight: 1.2 }}>
                  {item.label}
                </span>
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: BLUE_DARK, background: BLUE_PALE, padding: '2px 8px', borderRadius: 4, flexShrink: 0 }}>
                {item.count} / {stats.total}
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
      id="utip-infographic-m1"
      moduleTag="MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA"
      title="PAINEL DOS DADOS SIMULADOS"
      subtitle="Segurança Pública • Estabilidade Social • Riscos Estratégicos"
      period={period}
      headerIcon={TrendingUp}
      actionTitle="Infográfico Institucional Oficial — Módulo 1"
      onExportExcel={() => exportModule1XLSX(records, period, `UTIP_Modulo1_Estrategico_${new Date().toISOString().slice(0,10)}.xlsx`)}
      pdfFilename={`UTIP_Modulo1_Inteligencia_Estrategica_${new Date().toISOString().slice(0,10)}.pdf`}
      row1Cards={row1Cards}
      row2Cards={row2Cards}
      readingTitle="Leitura Estratégica"
      readingItems={stats.reading}
      alertMessage="Este módulo apresenta contexto, tendências e riscos estratégicos — não contagens de casos criminais."
    />
  )
}
