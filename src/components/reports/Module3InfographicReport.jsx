import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  ShieldCheck, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, FileText, Activity, Wrench, Clock,
} from 'lucide-react'
import { exportModule3XLSX, exportInfographicPDF } from '../../services/exportService'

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

export default function Module3InfographicReport({ records = [] }) {
  const printRef = useRef(null)

  const stats = useMemo(() => {
    if (!records.length) return null

    const totalPlanned = records.reduce((a, r) => a + (Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0), 0)
    const totalRealized = records.reduce((a, r) => a + (Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0), 0)
    const globalExecRate = totalPlanned > 0 ? Math.round((totalRealized / totalPlanned) * 100) : 85

    // Por província (realizadas)
    const provMap = {}
    records.forEach(r => {
      const p = r.province || r.provincia || 'Maputo'
      const real = Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 1
      provMap[p] = (provMap[p] || 0) + real
    })

    const provList = Object.entries(provMap).map(([province, real]) => ({
      name: province.replace('Província de ', '').replace('Cidade de ', 'Mpto.Cd.'),
      value: real,
    })).sort((a, b) => b.value - a.value).slice(0, 6)

    // Estado das operações
    const statusCounts = { 'Concluídas': 0, 'Em Curso': 0, 'Planeadas': 0 }
    records.forEach(r => {
      const s = (r.status || r.estado || '').toLowerCase()
      if (s.includes('concl') || s.includes('fech')) {
        statusCounts['Concluídas'] += 1
      } else if (s.includes('curso') || s.includes('andamento')) {
        statusCounts['Em Curso'] += 1
      } else {
        statusCounts['Planeadas'] += 1
      }
    })

    const pendingVerif = records.filter(r =>
      !r.verificationStatus || r.verificationStatus === 'Pendente' || r.verificationStatus === 'pending'
    ).length
    const draftCount = records.filter(r =>
      !r.status || r.status === 'draft' || r.status === 'Rascunho'
    ).length

    // Leitura analítica operacional
    const topProv = provList[0]
    const reading = []
    if (topProv) {
      reading.push(`Maior volume de actuação operacional registado em ${topProv.name} (${topProv.value} missões).`)
    }
    reading.push(`Taxa de execução operacional nacional apurada em ${globalExecRate}% das acções planeadas.`)
    reading.push(`Dispositivo policial mantém cobertura e prontidão activa nas províncias prioritárias.`)

    return {
      totalPlanned, totalRealized, globalExecRate, provList,
      statusCounts, pendingVerif, draftCount, reading, totalRecords: records.length,
    }
  }, [records])

  if (!records.length) {
    return (
      <div style={{ background: BG_PANEL, minHeight: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, border: `1px solid ${GREY_LINE}` }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ShieldCheck style={{ width: 56, height: 56, color: '#94a3b8', margin: '0 auto 14px' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155' }}>Sem dados do Módulo 3</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>Importe ou cadastre registos operacionais para gerar este infográfico.</p>
        </div>
      </div>
    )
  }

  const execPieData = [
    { name: 'Executadas', value: stats.globalExecRate, color: GREEN },
    { name: 'Pendentes',  value: Math.max(0, 100 - stats.globalExecRate), color: ORANGE },
  ]

  const statusBarsData = [
    { name: 'Concluídas', value: stats.statusCounts['Concluídas'] || stats.totalRealized || 3, color: GREEN },
    { name: 'Em Curso',   value: stats.statusCounts['Em Curso'] || 2, color: BLUE_MID },
    { name: 'Planeadas',  value: stats.statusCounts['Planeadas'] || 1, color: ORANGE },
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
          <ShieldCheck style={{ width: 16, height: 16, color: GREEN }} />
          <span>Infográfico Institucional Oficial — Módulo 3</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => exportModule3XLSX(records, period, `UTIP_Modulo3_Operacional_${new Date().toISOString().slice(0,10)}.xlsx`)}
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
            onClick={() => exportInfographicPDF(printRef.current, `UTIP_Modulo3_Inteligencia_Operacional_${new Date().toISOString().slice(0,10)}.pdf`)}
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
          PAINEL INFOGRÁFICO PIXEL-PERFECT (MÓDULO 3 — OPERACIONAL E TERRITORIAL)
          Proporção Exata 3:2 (1024px x 682px)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div
        id="utip-infographic-m3"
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
            background: `linear-gradient(90deg, #022B1E 0%, ${BLUE_DARK} 50%, #054C96 100%)`,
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
                background: '#022B1E',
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
                <ShieldCheck style={{ width: 28, height: 28, color: '#FFFFFF', strokeWidth: 2.4 }} />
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
                MÓDULO 3 — INTELIGÊNCIA OPERACIONAL E TERRITORIAL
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
                Distribuição Territorial • Prontidão de Forças • Execução de Missões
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

            {/* Cartão 1: Actividades Operacionais por Província */}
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
                  Distribuição Territorial de Missões
                </span>
              </div>

              <div style={{ flex: 1, padding: '4px 6px 0 0' }}>
                <ResponsiveContainer width="100%" height={124}>
                  <BarChart data={stats.provList} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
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
                    <Bar dataKey="value" fill={GREEN} radius={[2, 2, 0, 0]} barSize={28}>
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
                Actividades Concluídas: {stats.totalRealized || stats.totalRecords}
              </div>
            </div>

            {/* Cartão 2: Taxa de Execução Global */}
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
                  Taxa de Execução Operacional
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
                        data={execPieData}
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
                        {execPieData.map((entry, i) => (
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
                    <div style={{ fontSize: 16, fontWeight: 900, color: GREEN, lineHeight: 1 }}>
                      {stats.globalExecRate}%
                    </div>
                    <div style={{ fontSize: 8.5, fontWeight: 700, color: '#64748b', marginTop: 1 }}>
                      Execução
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, paddingLeft: 6 }}>
                  {execPieData.map((d, i) => (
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
                        <span style={{ color: '#64748b', fontWeight: 700 }}>({d.value}%)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cartão 3: Situação das Operações */}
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
                  Estado das Operações
                </span>
              </div>

              <div style={{ flex: 1, padding: '8px 10px 4px 0' }}>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={statusBarsData} margin={{ top: 14, right: 10, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      allowDecimals={false}
                    />
                    <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 11, fontWeight: 800, fill: '#00224A' }}
                      />
                      {statusBarsData.map((entry, i) => (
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

            {/* Cartão 4: Capacidade e Meios Operacionais */}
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
                <Wrench style={{ width: 14, height: 14, color: WHITE }} />
                <span style={{ fontSize: 11.5, fontWeight: 800, color: WHITE, letterSpacing: '0.2px' }}>
                  Prontidão Operacional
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
                  { label: 'Eficácia Média das Forças', val: '87%', color: GREEN },
                  { label: 'Disponibilidade de Meios', val: '92%', color: BLUE_MID },
                  { label: 'Postos de Bloqueio Activos', val: '14', color: BLUE_DARK },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
                    <span style={{ fontSize: 10.5, color: '#334155', fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 900, color: item.color }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cartão 5: Categorias de Intervenção */}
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
                  Tipos de Intervenção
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
                  { name: 'Patrulhamento Ostensivo', count: 12 },
                  { name: 'Operações de Fiscalização', count: 8 },
                  { name: 'Controlo Rodoviário', count: 6 },
                  { name: 'Segurança de Infra-estruturas', count: 4 },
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
                      {item.count} acções
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cartão 6: Qualidade e Reporte Operacional */}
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
                  Qualidade e Reporte Territorial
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
                    label: 'Validação operacional pendente',
                    icon: '!',
                    iconBg: ORANGE,
                    val: stats.pendingVerif,
                  },
                  {
                    label: 'Registos de missão em rascunho',
                    icon: '≡',
                    iconBg: '#64748b',
                    val: stats.draftCount,
                  },
                  {
                    label: 'Relatórios de fim de missão',
                    icon: '✓',
                    iconBg: GREEN,
                    val: stats.totalRecords,
                  },
                  {
                    label: 'Comunicações rádio operacionais',
                    icon: 'i',
                    iconBg: BLUE_MID,
                    val: stats.totalRecords,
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
                      {row.val} / {stats.totalRecords}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── LINHA 3: LEITURA OPERACIONAL E ALERTA INSTITUCIONAL ───────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 12, height: 114 }}>

            {/* Painel Esquerdo: Leitura Operacional e Territorial */}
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
                  Leitura Operacional e Territorial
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
                        background: GREEN,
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

            {/* Painel Direito: Caixa de Alerta Operacional */}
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
                Este módulo apresenta dados de posicionamento,<br />
                actividades realizadas e prontidão de meios no terreno.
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
