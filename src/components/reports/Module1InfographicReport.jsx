import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  Shield, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Printer, Info, Star, Database, MapPin,
} from 'lucide-react'
import { exportModule1XLSX, exportInfographicPDF } from '../../services/exportService'

const BLUE_DARK  = '#0A2E5C'
const BLUE_MID   = '#1E60AA'
const BLUE_LIGHT = '#E8F0FB'
const RED        = '#D01B28'
const GREEN      = '#10B981'
const ORANGE     = '#F59E0B'
const GREY_LINE  = '#E2E8F0'

const TREND_MAP = {
  'agravamento':      { label: 'Agravamento',    color: BLUE_MID },
  'situacao mista':   { label: 'Situacao Mista', color: ORANGE   },
  'mista':            { label: 'Situacao Mista', color: ORANGE   },
  'estavel':          { label: 'Estavel',        color: GREEN    },
  'melhoria':         { label: 'Estavel',        color: GREEN    },
}
const normTrend = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return TREND_MAP[k] || { label: v || '-', color: '#94a3b8' }
}

const IMPACT_MAP = {
  'alto':     { label: 'Alto',     color: RED       },
  'moderado': { label: 'Moderado', color: BLUE_MID  },
  'baixo':    { label: 'Baixo',    color: GREEN      },
}
const normImpact = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return IMPACT_MAP[k] || { label: v || '-', color: '#94a3b8' }
}

const PRIORITY_MAP = {
  'urgente':     { label: 'Urgente',     color: RED       },
  'prioritaria': { label: 'Prioritaria', color: BLUE_MID  },
  'rotina':      { label: 'Rotina',      color: GREEN      },
}
const normPriority = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  return PRIORITY_MAP[k] || { label: v || '-', color: '#94a3b8' }
}

const THEME_ICONS = {
  'seguranca publica':              '\uD83D\uDEE1\uFE0F',
  'riscos ambientais':              '\uD83C\uDF3F',
  'economia':                       '\uD83D\uDCCA',
  'infraestruturas':                '\uD83C\uDFDB\uFE0F',
  'estabilidade social':            '\uD83D\uDC65',
}
const themeIcon = (v = '') => {
  const k = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  for (const [pat, ico] of Object.entries(THEME_ICONS)) {
    if (k.includes(pat)) return ico
  }
  return '\uD83D\uDCCC'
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
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, paddingBottom: 8, borderBottom: `2px solid ${BLUE_DARK}` }}>
      {icon}
      <span style={{ fontSize: 12, fontWeight: 800, color: BLUE_DARK, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{title}</span>
    </div>
  )
}

export default function Module1InfographicReport({ records = [] }) {
  const printRef = useRef(null)

  const stats = useMemo(() => {
    if (!records.length) return null

    const byProv = {}
    records.forEach(r => {
      const p = r.province || r.provincia || '-'
      byProv[p] = (byProv[p] || 0) + 1
    })

    const trendCounts = {}
    records.forEach(r => {
      const { label } = normTrend(r.trend || r.tendencia || '')
      trendCounts[label] = (trendCounts[label] || 0) + 1
    })

    const impactCounts = {}
    records.forEach(r => {
      const { label } = normImpact(r.impactPotential || r.impacto || '')
      impactCounts[label] = (impactCounts[label] || 0) + 1
    })

    const priorityCounts = {}
    records.forEach(r => {
      const { label } = normPriority(r.priority || r.analyticalPriority || r.prioridade || '')
      priorityCounts[label] = (priorityCounts[label] || 0) + 1
    })

    const themeCounts = {}
    records.forEach(r => {
      const t = r.category || r.theme || r.categoria || r.tema || 'Nao especificado'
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

    const agravProv   = records.filter(r => normTrend(r.trend||'').label === 'Agravamento').map(r=>r.province||r.provincia||'-')
    const highImpProv = records.filter(r => normImpact(r.impactPotential||'').label === 'Alto').map(r=>r.province||r.provincia||'-')
    const topTrend    = Object.entries(trendCounts).sort((a,b)=>b[1]-a[1])[0]

    const reading = []
    if (agravProv.length) reading.push(`${agravProv.length} registo(s) assinalam agravamento (${agravProv.join(', ')}).`)
    if (highImpProv.length) reading.push(`Impacto potencial alto em: ${highImpProv.join(', ')}.`)
    if (draftCount === records.length) reading.push(`As ${records.length} fichas ainda estao pendentes de verificacao e em rascunho.`)
    else if (draftCount > 0) reading.push(`${draftCount} ficha(s) em rascunho - requerem validacao formal.`)
    if (topTrend) reading.push(`Tendencia dominante: ${topTrend[0]} (${topTrend[1]} registo(s)).`)

    return { byProv, trendCounts, impactCounts, priorityCounts, themeCounts,
      pendingVerif, noSourceConf, noAnalConf, draftCount, reading, total: records.length }
  }, [records])

  if (!records.length) {
    return (
      <div style={{ background: '#F5F7FA', minHeight: 384, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, border: `1px solid ${GREY_LINE}` }}>
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Shield style={{ width: 64, height: 64, color: '#CBD5E1', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#475569' }}>Sem dados do Modulo 1</h3>
          <p style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>Importe registos de Inteligencia Estrategica para gerar este infografico.</p>
        </div>
      </div>
    )
  }

  const provData = Object.entries(stats.byProv).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value)
  const trendPieData = Object.entries(stats.trendCounts).map(([name, value]) => ({ name, value, color: normTrend(name).color }))
  const impactOrder = ['Alto','Moderado','Baixo']
  const impactData = impactOrder.filter(k=>stats.impactCounts[k]!==undefined).map(k=>({ name:k, value:stats.impactCounts[k], color:normImpact(k).color }))
  const priorityOrder = ['Urgente','Prioritaria','Rotina']
  const priorityData = priorityOrder.filter(k=>stats.priorityCounts[k]!==undefined).map(k=>({ name:k, value:stats.priorityCounts[k], color:normPriority(k).color }))
  const topThemes = Object.entries(stats.themeCounts).sort((a,b)=>b[1]-a[1]).slice(0,6)
  const period = records[0]?.referencePeriod || records[0]?.period || 'Outubro 2026'

  return (
    <div ref={printRef} style={{ fontFamily: 'Inter, Arial, sans-serif', backgroundColor: '#F5F7FA', borderRadius: 16, overflow: 'hidden' }}>

      {/* CABECALHO */}
      <div style={{ background: `linear-gradient(135deg, ${BLUE_DARK} 0%, ${BLUE_MID} 100%)`, padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield style={{ width: 32, height: 32, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>MODULO 1 - INTELIGENCIA ESTRATEGICA</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>PAINEL DOS DADOS SIMULADOS</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Seguranca Publica - Estabilidade Social - Riscos Estrategicos</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#fff' }}>
            Periodo: {period}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => exportModule1XLSX(records, records[0]?.period || 'Outubro 2026', `UTIP_Modulo1_Estrategico_${new Date().toISOString().slice(0,10)}.xlsx`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: '#10B981', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <FileSpreadsheet style={{ width: 14, height: 14 }} /> Excel (.xlsx)
            </button>
            <button
              onClick={() => exportInfographicPDF(printRef.current, `UTIP_Infografico_Modulo1_${new Date().toISOString().slice(0,10)}.pdf`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <Printer style={{ width: 14, height: 14 }} /> PDF
            </button>
          </div>
        </div>
      </div>

      {/* FAIXA DE AVISO */}
      <div style={{ background: '#FEF3C7', borderLeft: `4px solid ${ORANGE}`, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info style={{ width: 18, height: 18, color: ORANGE, flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>
          100% DADOS SIMULADOS - NAO REPRESENTAM REGISTOS OU ESTATISTICAS OFICIAIS
        </span>
      </div>

      <div style={{ padding: '20px 24px' }}>

        {/* LINHA 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 1: Distribuicao por Provincia */}
          <div style={cardStyle}>
            <PanelHeader icon={<MapPin style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Distribuicao por Provincia" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={provData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip formatter={(v) => [v, 'Registos']} />
                <Bar dataKey="value" fill={BLUE_MID} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 11, fontWeight: 700, fill: BLUE_DARK }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: 'center', fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 4 }}>
              Total de Registos: <span style={{ color: BLUE_DARK, fontWeight: 900 }}>{stats.total}</span>
            </div>
          </div>

          {/* Painel 2: Tendencia (donut) */}
          <div style={cardStyle}>
            <PanelHeader icon={<TrendingUp style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Tendencia Face ao Periodo Anterior" />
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
              <div style={{ position: 'absolute', top: '50%', left: '45%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: BLUE_DARK }}>{stats.total}</div>
                <div style={{ fontSize: 9, color: '#64748b', fontWeight: 600 }}>Registos</div>
              </div>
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

          {/* Painel 3: Impacto Potencial */}
          <div style={cardStyle}>
            <PanelHeader icon={<AlertTriangle style={{ width: 15, height: 15, color: RED }} />} title="Impacto Potencial" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={impactData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip formatter={(v) => [v, 'Registos']} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 900, fill: BLUE_DARK }} />
                  {impactData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LINHA 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 4: Prioridades Analiticas */}
          <div style={cardStyle}>
            <PanelHeader icon={<Star style={{ width: 15, height: 15, color: ORANGE }} />} title="Prioridades Analiticas" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip formatter={(v) => [v, 'Registos']} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 900, fill: BLUE_DARK }} />
                  {priorityData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Painel 5: Temas Estrategicos */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Temas Estrategicos" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {topThemes.map(([theme, count], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: i % 2 === 0 ? BLUE_LIGHT : '#fff', borderRadius: 8, padding: '6px 10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{themeIcon(theme)}</span>
                    <span style={{ fontSize: 11, color: BLUE_DARK, fontWeight: 600, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{theme}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: BLUE_MID, background: '#fff', border: `1px solid ${BLUE_LIGHT}`, borderRadius: 20, padding: '1px 8px' }}>{count} registo{count !== 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Painel 6: Qualidade / Estado dos Dados */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Qualidade / Estado dos Dados" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {[
                { label: 'Verificacao pendente', value: stats.pendingVerif, icon: '\u26A0\uFE0F', color: ORANGE },
                { label: 'Confiabilidade da fonte nao avaliada', value: stats.noSourceConf, icon: '\u2139\uFE0F', color: BLUE_MID },
                { label: 'Confianca da analise nao avaliada', value: stats.noAnalConf, icon: '\u2139\uFE0F', color: BLUE_MID },
                { label: 'Estado dos Registos: Rascunho', value: stats.draftCount, icon: '\uD83D\uDCC4', color: '#64748b' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 3 ? `1px solid ${GREY_LINE}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14 }}>{item.icon}</span>
                    <span style={{ fontSize: 10, color: '#374151', fontWeight: 500, maxWidth: 150 }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 900, color: item.color }}>
                    {item.value} / {stats.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* LINHA 3: Leitura + Disclaimer */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>

          <div style={{ ...cardStyle, background: BLUE_LIGHT, border: `1px solid #BFDBFE` }}>
            <PanelHeader icon={<CheckCircle2 style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Leitura Estrategica" />
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {stats.reading.map((line, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <CheckCircle2 style={{ width: 14, height: 14, color: GREEN, flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 11, color: BLUE_DARK, lineHeight: 1.5 }}>{line}</span>
                </div>
              ))}
              {stats.reading.length === 0 && (
                <span style={{ fontSize: 11, color: '#64748b', fontStyle: 'italic' }}>Sem leitura estrategica disponivel para os dados actuais.</span>
              )}
            </div>
          </div>

          <div style={{ ...cardStyle, background: '#FFF8E1', border: `1px solid #FCD34D`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <AlertTriangle style={{ width: 32, height: 32, color: ORANGE, margin: '0 auto 10px' }} />
              <p style={{ fontSize: 12, fontWeight: 700, color: '#78350F', lineHeight: 1.6, textAlign: 'center' }}>
                Este modulo apresenta contexto, tendencias<br />
                e riscos estrategicos - nao contagens de casos criminais.
              </p>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 10, color: '#94a3b8' }}>
          Gerado automaticamente pelo sistema UTIP - PRM - Os dados requerem revisao e aprovacao antes de publicacao oficial.
        </div>
      </div>
    </div>
  )
}
