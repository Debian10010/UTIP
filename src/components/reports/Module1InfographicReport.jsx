import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  Shield, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, FileText, Check,
} from 'lucide-react'
import { exportModule1XLSX, exportInfographicPDF } from '../../services/exportService'

// ─── Cores Oficiais da Identidade Visual ─────────────────────────────────────
const BLUE_DARK   = '#003B78' // Azul-escuro institucional
const BLUE_MID    = '#075CB5' // Azul institucional
const BLUE_LIGHT  = '#B9DEFA' // Azul-claro
const BLUE_PALE   = '#DCEEFA' // Azul muito suave para badges/fundos
const BG_PANEL    = '#F4F8FC' // Fundo principal
const WHITE       = '#FFFFFF'
const RED         = '#D71920' // Vermelho institucional (Alto / Urgente)
const GREEN       = '#20A447' // Verde institucional (Baixo / Rotina / Estável)
const ORANGE      = '#F39216' // Laranja institucional (Misto / Moderado)
const GREY_LINE   = '#E2E8F0'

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

    // Análise contextual automática
    const agravProv   = records.filter(r => normTrend(r.trend||'').label === 'Agravamento').map(r => r.province || r.provincia || '-')
    const highImpProv = records.filter(r => normImpact(r.impactPotential||'').label === 'Alto').map(r => `${r.province || r.provincia || '-'} (${r.category || r.categoria || 'risco'})`)

    const reading = []
    if (agravProv.length > 0) {
      reading.push(`${agravProv.length === 2 ? 'Dois' : agravProv.length} registo(s) assinalam agravamento (${agravProv.slice(0, 3).join(' e ')}).`)
    } else {
      reading.push('Sem províncias assinaladas com agravamento crítico de segurança.')
    }
    if (highImpProv.length > 0) {
      reading.push(`${highImpProv.length === 1 ? 'Um' : highImpProv.length} registo tem impacto potencial alto (${highImpProv.slice(0, 2).join(', ')}).`)
    } else {
      reading.push('Nenhum registo classificado com impacto potencial alto.')
    }
    if (draftCount > 0) {
      reading.push(`As ${draftCount === records.length ? (draftCount === 5 ? 'cinco' : draftCount) : draftCount} fichas ainda estão pendentes de verificação e em rascunho.`)
    } else {
      reading.push('Todos os registos recolhidos encontram-se verificados pelo oficial supervisor.')
    }

    return {
      byProv, trendCounts, impactCounts, priorityCounts, themeCounts,
      pendingVerif, noSourceConf, noAnalConf, draftCount, reading, total: records.length,
    }
  }, [records])

  if (!records.length) {
    return (
      <div style={{ background: BG_PANEL, minHeight: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, border: `1px solid ${GREY_LINE}` }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Shield style={{ width: 56, height: 56, color: '#94a3b8', margin: '0 auto 14px' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155' }}>Sem dados do Módulo 1</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>Importe ou cadastre registos de Inteligência Estratégica para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  // Dados formatados para gráficos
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

  // Lista padrão de temas estratégicos
  const defaultThemes = [
    { name: 'Segurança pública',               iconBg: '#075CB5', count: stats.themeCounts['Segurança pública'] || stats.themeCounts['Seguranca Publica'] || 1 },
    { name: 'Riscos ambientais',               iconBg: '#20A447', count: stats.themeCounts['Riscos ambientais'] || stats.themeCounts['Riscos Ambientais'] || 1 },
    { name: 'Economia e meios de subsistência',iconBg: '#075CB5', count: stats.themeCounts['Economia e meios de subsistência'] || stats.themeCounts['Economia'] || 1 },
    { name: 'Infra-estruturas críticas',       iconBg: '#003B78', count: stats.themeCounts['Infra-estruturas críticas'] || stats.themeCounts['Infraestruturas'] || 1 },
    { name: 'Estabilidade social',             iconBg: '#002754', count: stats.themeCounts['Estabilidade social'] || stats.themeCounts['Estabilidade Social'] || 1 },
  ]

  const period = records[0]?.referencePeriod || records[0]?.period || '01 – 31 Outubro 2026'

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Barra de Ações Superior (Não incluída no PDF) */}
      <div
        data-html2canvas-ignore="true"
        style={{
          width: '100%',
          maxWidth: 1024,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
          padding: '8px 4px',
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, color: BLUE_DARK, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Shield style={{ width: 16, height: 16, color: BLUE_MID }} />
          <span>Infográfico Institucional Oficial — Módulo 1</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => exportModule1XLSX(records, period, `UTIP_Modulo1_Estrategico_${new Date().toISOString().slice(0,10)}.xlsx`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              background: '#10B981',
              borderRadius: 8,
              border: 'none',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
            }}
          >
            <FileSpreadsheet style={{ width: 14, height: 14 }} /> Baixar Excel (.xlsx)
          </button>
          <button
            onClick={() => exportInfographicPDF(printRef.current, `UTIP_Modulo1_Inteligencia_Estrategica_${new Date().toISOString().slice(0,10)}.pdf`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 16px',
              background: BLUE_MID,
              borderRadius: 8,
              border: 'none',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(7,92,181,0.3)',
            }}
          >
            <Download style={{ width: 14, height: 14 }} /> Descarregar PDF (Infográfico)
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          PAINEL INFOGRÁFICO PIXEL-PERFECT (ÁREA CAPTURADA PELO PDF)
          Proporção Exata 3:2 (1024px x 682px)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div
        id="utip-infographic-m1"
        ref={printRef}
        style={{
          width: 1024,
          minWidth: 1024,
          maxWidth: 1024,
          height: 682,
          minHeight: 682,
          maxHeight: 682,
          backgroundColor: BG_PANEL,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          border: '1px solid #CBD5E1',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
          boxSizing: 'border-box',
        }}
      >

        {/* ── 1. CABEÇALHO INSTITUCIONAL AZUL-ESCURO ─────────────────────────── */}
        <div
          style={{
            height: 98,
            minHeight: 98,
            maxHeight: 98,
            background: `linear-gradient(90deg, #00224A 0%, ${BLUE_DARK} 50%, #054C96 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Lado Esquerdo: Escudo + Títulos */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, zIndex: 2 }}>
            {/* Escudo com Gráfico de Tendência */}
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#00224A',
                border: `3px solid ${BLUE_LIGHT}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TrendingUp style={{ width: 28, height: 28, color: '#FFFFFF', strokeWidth: 2.4 }} />
              </div>
            </div>

            {/* Hierarquia de Títulos */}
            <div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: WHITE,
                  letterSpacing: '0.2px',
                  lineHeight: 1.1,
                  textTransform: 'uppercase',
                }}
              >
                MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA
              </div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  fontStyle: 'italic',
                  color: WHITE,
                  letterSpacing: '0.5px',
                  marginTop: 3,
                  textTransform: 'uppercase',
                }}
              >
                PAINEL DOS DADOS SIMULADOS
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontStyle: 'italic',
                  color: BLUE_LIGHT,
                  marginTop: 2,
                  letterSpacing: '0.2px',
                }}
              >
                Segurança Pública • Estabilidade Social • Riscos Estratégicos
              </div>
            </div>
          </div>

          {/* Lado Direito: Skyline com degradê suave e badge de período */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              height: '100%',
              width: 380,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 20,
              zIndex: 1,
            }}
          >
            {/* Foto do Skyline com máscara de gradiente para fundir à esquerda */}
            <img
              src="/skyline-header.png"
              alt="Skyline"
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                height: '100%',
                width: 320,
                objectFit: 'cover',
                opacity: 0.9,
                maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Badge de Período */}
            <div
              style={{
                position: 'relative',
                zIndex: 3,
                background: 'rgba(0, 39, 84, 0.85)',
                border: `1.5px solid ${BLUE_LIGHT}`,
                borderRadius: 20,
                padding: '5px 16px',
                fontSize: 12,
                fontWeight: 700,
                color: WHITE,
                letterSpacing: '0.2px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
              }}
            >
              Período: {period}
            </div>
          </div>
        </div>

        {/* ── 2. FAIXA DE AVISO DE DADOS SIMULADOS ───────────────────────────── */}
        <div
          style={{
            height: 28,
            minHeight: 28,
            maxHeight: 28,
            background: BLUE_PALE,
            borderBottom: `1px solid ${BLUE_LIGHT}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Ícone de informação (i) circular azul escuro */}
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: BLUE_MID,
                color: WHITE,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 900,
                fontFamily: 'serif',
                fontStyle: 'italic',
                flexShrink: 0,
              }}
            >
              i
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                color: RED,
                letterSpacing: '0.3px',
                textTransform: 'uppercase',
              }}
            >
              100% DADOS SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS
            </span>
          </div>

          {/* Listras decorativas azuis inclinadas no canto direito */}
          <div style={{ display: 'flex', gap: 4, transform: 'skewX(-25deg)', marginRight: 4 }}>
            <div style={{ width: 6, height: 14, background: BLUE_MID }} />
            <div style={{ width: 6, height: 14, background: BLUE_MID }} />
            <div style={{ width: 6, height: 14, background: BLUE_MID }} />
          </div>
        </div>

        {/* ── ÁREA DE CONTEÚDO (LINHAS 1, 2 E 3) ─────────────────────────────── */}
        <div
          style={{
            flex: 1,
            padding: '10px 18px 8px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >

          {/* ── LINHA 1: 3 CARTÕES PRINCIPAIS ─────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, height: 182 }}>

            {/* Cartão 1: Distribuição por Província */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <MapPin style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Distribuição por Província
                </span>
              </div>

              <div style={{ flex: 1, padding: '4px 6px 0 0' }}>
                <ResponsiveContainer width="100%" height={124}>
                  <BarChart data={provData} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      allowDecimals={false}
                      domain={[0, Math.max(3, ...provData.map(d => d.value))]}
                    />
                    <Bar dataKey="value" fill={BLUE_MID} radius={[2, 2, 0, 0]} barSize={28}>
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 11, fontWeight: 800, fill: '#00224A' }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Faixa inferior azul clara */}
              <div
                style={{
                  background: BLUE_PALE,
                  height: 22,
                  minHeight: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: BLUE_DARK,
                }}
              >
                Total de Registos: {stats.total}
              </div>
            </div>

            {/* Cartão 2: Tendência Face ao Período Anterior */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <TrendingUp style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Tendência Face ao Período Anterior
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 10px',
                  position: 'relative',
                }}
              >
                {/* Donut Chart */}
                <div style={{ position: 'relative', width: 140, height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trendPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={36}
                        outerRadius={58}
                        startAngle={90}
                        endAngle={-270}
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                          const RADIAN = Math.PI / 180
                          const radius = innerRadius + (outerRadius - innerRadius) * 0.5
                          const x = cx + radius * Math.cos(-midAngle * RADIAN)
                          const y = cy + radius * Math.sin(-midAngle * RADIAN)
                          return percent > 0.1 ? (
                            <text
                              x={x}
                              y={y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={9.5}
                              fontWeight={800}
                              fill={WHITE}
                            >
                              {`${(percent * 100).toFixed(0)}%`}
                            </text>
                          ) : null
                        }}
                        labelLine={false}
                      >
                        {trendPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Centro do Donut */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 900, color: BLUE_DARK, lineHeight: 1 }}>
                      {stats.total}
                    </div>
                    <div style={{ fontSize: 8.5, fontWeight: 700, color: '#64748b', marginTop: 1 }}>
                      Registos
                    </div>
                  </div>
                </div>

                {/* Legenda Lateral */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, paddingLeft: 6 }}>
                  {trendPieData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: d.color,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: 10.5, color: '#1e293b', fontWeight: 600, lineHeight: 1.2 }}>
                        {d.name} <br />
                        <span style={{ color: '#64748b', fontWeight: 700 }}>({d.value})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cartão 3: Impacto Potencial */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <AlertTriangle style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Impacto Potencial
                </span>
              </div>

              <div style={{ flex: 1, padding: '8px 10px 4px 0' }}>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={impactData} margin={{ top: 14, right: 10, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      allowDecimals={false}
                      domain={[0, Math.max(4, ...impactData.map(d => d.value) + 1)]}
                    />
                    <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 11, fontWeight: 800, fill: '#00224A' }}
                      />
                      {impactData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* ── LINHA 2: ANÁLISE COMPLEMENTAR (3 CARTÕES) ────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, height: 182 }}>

            {/* Cartão 4: Prioridades Analíticas */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <ClipboardList style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Prioridades Analíticas
                </span>
              </div>

              <div style={{ flex: 1, padding: '8px 10px 4px 0' }}>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={priorityData} margin={{ top: 14, right: 10, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      allowDecimals={false}
                      domain={[0, Math.max(3, ...priorityData.map(d => d.value) + 1)]}
                    />
                    <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 11, fontWeight: 800, fill: '#00224A' }}
                      />
                      {priorityData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cartão 5: Temas Estratégicos */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <Star style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Temas Estratégicos
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                  padding: '6px 10px',
                }}
              >
                {defaultThemes.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 0',
                      borderBottom: i < defaultThemes.length - 1 ? '1px solid #F1F5F9' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: item.iconBg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: WHITE,
                          fontSize: 9,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          color: '#1e293b',
                          fontWeight: 600,
                          maxWidth: 170,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.name}
                      </span>
                    </div>

                    <div
                      style={{
                        background: BLUE_PALE,
                        color: BLUE_DARK,
                        fontSize: 9.5,
                        fontWeight: 700,
                        padding: '1px 8px',
                        borderRadius: 10,
                      }}
                    >
                      {item.count} registo
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cartão 6: Qualidade / Estado dos Dados */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <Database style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Qualidade / Estado dos Dados
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                  padding: '6px 10px',
                }}
              >
                {[
                  {
                    label: 'Verificação pendente',
                    icon: '!',
                    iconBg: ORANGE,
                    val: stats.pendingVerif,
                  },
                  {
                    label: 'Confiabilidade da fonte não avaliada',
                    icon: 'i',
                    iconBg: BLUE_MID,
                    val: stats.noSourceConf,
                  },
                  {
                    label: 'Confiança da análise não avaliada',
                    icon: 'i',
                    iconBg: BLUE_MID,
                    val: stats.noAnalConf,
                  },
                  {
                    label: 'Estado dos Registos: Rascunho',
                    icon: '≡',
                    iconBg: '#64748b',
                    val: stats.draftCount,
                  },
                ].map((row, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 0',
                      borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: row.iconBg,
                          color: WHITE,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          fontWeight: 900,
                          flexShrink: 0,
                        }}
                      >
                        {row.icon}
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          color: '#1e293b',
                          fontWeight: 500,
                          maxWidth: 165,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {row.label}
                      </span>
                    </div>

                    <div
                      style={{
                        background: BLUE_PALE,
                        color: BLUE_DARK,
                        fontSize: 9.5,
                        fontWeight: 800,
                        padding: '1px 8px',
                        borderRadius: 10,
                      }}
                    >
                      {row.val} / {stats.total}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── LINHA 3: LEITURA ESTRATÉGICA E ALERTA INSTITUCIONAL ────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 12, height: 114 }}>

            {/* Painel Esquerdo: Leitura Estratégica */}
            <div
              style={{
                background: WHITE,
                border: `1px solid ${GREY_LINE}`,
                borderRadius: 10,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: BLUE_DARK,
                  height: 27,
                  minHeight: 27,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                }}
              >
                <Lightbulb style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Leitura Estratégica
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  background: '#F0F6FC',
                  padding: '8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                }}
              >
                {stats.reading.map((line, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: BLUE_MID,
                        color: WHITE,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 9,
                        fontWeight: 900,
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      ✓
                    </div>
                    <span style={{ fontSize: 10.5, color: '#0f172a', lineHeight: 1.35, fontWeight: 500 }}>
                      {line}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Painel Direito: Caixa de Contexto Institucional */}
            <div
              style={{
                background: BLUE_PALE,
                border: `1px solid ${BLUE_LIGHT}`,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 16px',
                gap: 12,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Triângulo grande azul escuro com exclamação */}
              <div
                style={{
                  width: 44,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="44" height="40" viewBox="0 0 44 40" fill="none">
                  <path
                    d="M22 2L42 37H2L22 2Z"
                    fill={BLUE_DARK}
                    stroke={WHITE}
                    strokeWidth="1.5"
                  />
                  <rect x="20.5" y="14" width="3" height="12" rx="1.5" fill={WHITE} />
                  <circle cx="22" cy="30" r="1.8" fill={WHITE} />
                </svg>
              </div>

              {/* Mensagem Institucional */}
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#002754',
                  lineHeight: 1.45,
                }}
              >
                Este módulo apresenta contexto, tendências<br />
                e riscos estratégicos — não contagens de casos criminais.
              </div>
            </div>

          </div>

        </div>

        {/* ── 4. ELEMENTOS DECORATIVOS NO RODAPÉ (ONDAS AZUIS) ──────────────── */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 260,
            height: 40,
            pointerEvents: 'none',
            zIndex: 0,
            overflow: 'hidden',
          }}
        >
          <img
            src="/waves-footer.png"
            alt="Waves"
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              height: 40,
              width: 260,
              objectFit: 'cover',
              opacity: 0.95,
            }}
          />
        </div>

      </div>

    </div>
  )
}
