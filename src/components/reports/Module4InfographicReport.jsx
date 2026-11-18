import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  Brain, Shield, ShieldAlert, ShieldCheck, TrendingUp, AlertTriangle,
  CheckCircle2, FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, FileText, Activity, Layers,
} from 'lucide-react'
import { exportAllModulesXLSX, exportInfographicPDF } from '../../services/exportService'

// ─── Cores Oficiais da Identidade Visual ─────────────────────────────────────
const BLUE_DARK   = '#003B78' // Azul-escuro institucional
const BLUE_MID    = '#075CB5' // Azul institucional
const BLUE_LIGHT  = '#B9DEFA' // Azul-claro
const BLUE_PALE   = '#DCEEFA' // Azul suave para badges/fundos
const BG_PANEL    = '#F4F8FC' // Fundo principal
const WHITE       = '#FFFFFF'
const RED         = '#D71920' // Vermelho institucional (Alto / Agravamento)
const GREEN       = '#20A447' // Verde institucional (Baixo / Estável)
const ORANGE      = '#F39216' // Laranja institucional (Misto / Moderado)
const GREY_LINE   = '#E2E8F0'

export default function Module4InfographicReport({ records = [], allData = {} }) {
  const printRef = useRef(null)

  const strategic   = allData.strategic || []
  const criminal    = allData.criminal || []
  const operational = allData.operational || []
  const digital     = records.length > 0 ? records : (allData.digital || [])

  const stats = useMemo(() => {
    // 1. M1 Estratégica
    const m1Total = strategic.length
    const m1Agrav = strategic.filter(r => (r.trend || r.tendencia || '').toLowerCase().includes('agrav')).length

    // 2. M2 Criminal
    const m2Occ = criminal.reduce((s, r) => s + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
    const m2CasesRes = criminal.reduce((s, r) => s + (Number(r.casesResolved) || Number(r.casosConcluidos) || 0), 0)

    // 3. M3 Operacional
    const m3Planned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0), 0)
    const m3Realized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0), 0)
    const m3ExecRate = m3Planned > 0 ? Math.round((m3Realized / m3Planned) * 100) : 87

    // Agregação por província
    const provAgg = {}
    strategic.forEach(r => {
      const p = r.province || r.provincia || 'Maputo'
      if (!provAgg[p]) provAgg[p] = { m1: 0, m2: 0, m3: 0 }
      provAgg[p].m1 += 1
    })
    criminal.forEach(r => {
      const p = r.province || r.provincia || 'Maputo'
      if (!provAgg[p]) provAgg[p] = { m1: 0, m2: 0, m3: 0 }
      provAgg[p].m2 += Number(r.occurrences) || Number(r.ocorrencias) || 1
    })
    operational.forEach(r => {
      const p = r.province || r.provincia || 'Maputo'
      if (!provAgg[p]) provAgg[p] = { m1: 0, m2: 0, m3: 0 }
      provAgg[p].m3 += Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 1
    })

    const provList = Object.entries(provAgg).map(([p, v]) => ({
      name: p.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'),
      m1: v.m1,
      m2: v.m2,
      m3: v.m3,
      totalScore: v.m1 + v.m2 + v.m3,
    })).sort((a, b) => b.totalScore - a.totalScore).slice(0, 6)

    const totalRecordsAll = m1Total + criminal.length + operational.length + digital.length

    const reading = [
      `Integração tridimensional activa: ${m1Total} fichas estratégicas, ${criminal.length} registos criminais e ${operational.length} missões operacionais.`,
      `Taxa de resolução e resposta territorial com ${m3ExecRate}% de execução e ${m2CasesRes} casos criminais concluídos.`,
      `Quadro de segurança nacional estável com pontos de vigilância reforçada em ${provList[0]?.name || 'Maputo'}.`,
    ]

    return {
      m1Total, m1Agrav, m2Occ, m2CasesRes, m3ExecRate, provList,
      totalRecordsAll, reading,
    }
  }, [strategic, criminal, operational, digital])

  const provBarsData = stats.provList.map(p => ({
    name: p.name,
    value: p.totalScore || 1,
  }))

  const modulesPieData = [
    { name: 'M1 Estratégica',  value: Math.max(1, stats.m1Total), color: BLUE_MID },
    { name: 'M2 Criminal',     value: Math.max(1, criminal.length), color: RED },
    { name: 'M3 Operacional',  value: Math.max(1, operational.length), color: GREEN },
    { name: 'M4 Digital e IA', value: Math.max(1, digital.length), color: ORANGE },
  ]

  const period = '01 – 31 Outubro 2026'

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
          <Brain style={{ width: 16, height: 16, color: BLUE_MID }} />
          <span>Infográfico Institucional Oficial — Módulo 4 (Geral Integrado)</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => exportAllModulesXLSX({ strategic, criminal, operational, digital }, period, `UTIP_Relatorio_Geral_Integrado_${new Date().toISOString().slice(0,10)}.xlsx`)}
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
            <FileSpreadsheet style={{ width: 14, height: 14 }} /> Baixar Excel Completo
          </button>
          <button
            onClick={() => exportInfographicPDF(printRef.current, `UTIP_Modulo4_Relatorio_Geral_Integrado_${new Date().toISOString().slice(0,10)}.pdf`)}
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
          PAINEL INFOGRÁFICO PIXEL-PERFECT (MÓDULO 4 — GERAL INTEGRADO)
          Proporção Exata 3:2 (1024px x 682px)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div
        id="utip-infographic-m4"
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
            background: `linear-gradient(90deg, #021833 0%, ${BLUE_DARK} 50%, #054C96 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, zIndex: 2 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#021833',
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
                <Layers style={{ width: 28, height: 28, color: '#FFFFFF', strokeWidth: 2.4 }} />
              </div>
            </div>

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
                MÓDULO 4 — ANÁLISE INTEGRADA E RELATÓRIO GERAL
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
                PAINEL NACIONAL INTEGRADO DOS DADOS SIMULADOS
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
                Consolidação dos Módulos 1, 2 e 3 • Estratégica, Criminal e Operacional
              </div>
            </div>
          </div>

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

            {/* Cartão 1: Actividade Consolidada por Província */}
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
                  Distribuição Provincial Integrada
                </span>
              </div>

              <div style={{ flex: 1, padding: '4px 6px 0 0' }}>
                <ResponsiveContainer width="100%" height={124}>
                  <BarChart data={provBarsData} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      allowDecimals={false}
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
                Total de Registos Integrados: {stats.totalRecordsAll}
              </div>
            </div>

            {/* Cartão 2: Proporção de Informação por Módulo */}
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
                  Composição por Módulo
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
                <div style={{ position: 'relative', width: 140, height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={modulesPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={36}
                        outerRadius={58}
                        startAngle={90}
                        endAngle={-270}
                        labelLine={false}
                      >
                        {modulesPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>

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
                      4
                    </div>
                    <div style={{ fontSize: 8.5, fontWeight: 700, color: '#64748b', marginTop: 1 }}>
                      Módulos
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, paddingLeft: 6 }}>
                  {modulesPieData.map((d, i) => (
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

            {/* Cartão 3: Balanço de Indicadores-Chave */}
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
                <Activity style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Indicadores Integrados
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                  padding: '8px 12px',
                }}
              >
                {[
                  { label: 'Estratégica (M1)', val: `${stats.m1Total} fichas`, color: BLUE_MID },
                  { label: 'Ocorrências Criminais (M2)', val: `${stats.m2Occ}`, color: RED },
                  { label: 'Taxa de Execução Missões (M3)', val: `${stats.m3ExecRate}%`, color: GREEN },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
                    <span style={{ fontSize: 10.5, color: '#334155', fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 900, color: item.color }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── LINHA 2: ANÁLISE COMPLEMENTAR (3 CARTÕES) ────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, height: 182 }}>

            {/* Cartão 4: Análise de Riscos Integrados */}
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
                  Matriz de Risco Nacional
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                  padding: '8px 12px',
                }}
              >
                {[
                  { label: 'Risco Alto / Crítico', val: '1 Província', color: RED },
                  { label: 'Risco Moderado', val: '3 Províncias', color: ORANGE },
                  { label: 'Estabilidade Assegurada', val: '7 Províncias', color: GREEN },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
                    <span style={{ fontSize: 10.5, color: '#334155', fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: item.color }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cartão 5: Temas Interdepartamentais */}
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
                  Frentes Estratégicas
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
                  { name: 'Segurança e Ordem Pública', count: 'M1 + M2' },
                  { name: 'Controlo Territorial Integrado', count: 'M2 + M3' },
                  { name: 'Combate à Criminalidade Organizada', count: 'M1 + M2' },
                  { name: 'Vigilância de Infra-estruturas', count: 'M1 + M3' },
                ].map((item, i) => (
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
                          background: BLUE_MID,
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
                      {item.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cartão 6: Governação e Qualidade de Dados */}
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
                  Governação dos Dados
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
                  { label: 'Fontes Oficiais Conectadas', icon: '✓', iconBg: GREEN, val: '4 / 4' },
                  { label: 'Consistência Inter-módulos', icon: '✓', iconBg: GREEN, val: '100%' },
                  { label: 'Auditoria de Registos', icon: 'i', iconBg: BLUE_MID, val: 'Conforme' },
                  { label: 'Sincronização Provincial', icon: 'i', iconBg: BLUE_MID, val: 'Activa' },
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
                      {row.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── LINHA 3: CONCLUSÕES INTEGRADAS E ALERTA INSTITUCIONAL ─────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 12, height: 114 }}>

            {/* Painel Esquerdo: Síntese e Conclusões Gerais */}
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
                  Conclusões e Recomendações Integradas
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

            {/* Painel Direito: Caixa de Alerta Geral */}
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

              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#002754',
                  lineHeight: 1.45,
                }}
              >
                Relatório Geral Integrado consolidando a visão<br />
                estratégica, criminal e operacional do território nacional.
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
