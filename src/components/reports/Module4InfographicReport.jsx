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
import { exportAllModulesXLSX } from '../../services/exportService'
import UTIPPDFTemplate, { UTIP_COLORS } from './UTIPPDFTemplate'

const { BLUE_DARK, BLUE_MID, BLUE_LIGHT, BLUE_PALE, BG_PANEL, WHITE, RED, GREEN, ORANGE, GREY_LINE } = UTIP_COLORS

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
    { name: 'M4 Integrado',    value: Math.max(1, digital.length), color: ORANGE },
  ]

  const period = '01 – 31 Outubro 2026'

  // Cartões da Linha 1
  const row1Cards = [
    {
      title: 'Distribuição Provincial Integrada',
      icon: MapPin,
      footerBadge: `Registos Globais nos 3 Módulos: ${stats.totalRecordsAll}`,
      content: (
        <ResponsiveContainer width="100%" height={124}>
          <BarChart data={provBarsData} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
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
      title: 'Equilíbrio Inter-Módulos',
      icon: TrendingUp,
      padding: '4px 8px 4px 4px',
      content: (
        <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
          <div style={{ width: '50%', height: '100%', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={modulesPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={50}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {modulesPieData.map((entry, index) => (
                    <Cell key={`cell-m-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <span style={{ fontSize: 15, fontWeight: 900, color: '#00224A', lineHeight: 1 }}>{stats.totalRecordsAll}</span>
              <span style={{ fontSize: 9, fontWeight: 700, color: '#475569' }}>Total</span>
            </div>
          </div>
          <div style={{ width: '50%', paddingLeft: 6, display: 'flex', flexDirection: 'column', gap: 5, justifyContent: 'center' }}>
            {modulesPieData.map(item => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                  {item.name} <span style={{ color: '#475569', fontWeight: 600 }}>({item.value})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Indicadores Globais Consolidados',
      icon: Activity,
      padding: '6px 12px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '100%' }}>
          {[
            { label: 'M1: Fichas com Agravamento', val: `${stats.m1Agrav} de ${stats.m1Total}`, color: stats.m1Agrav > 0 ? RED : GREEN },
            { label: 'M2: Total Ocorrências Criminais', val: `${stats.m2Occ}`, color: BLUE_MID },
            { label: 'M3: Taxa de Execução Operacional', val: `${stats.m3ExecRate}%`, color: GREEN },
            { label: 'M3: Casos Criminais Concluídos', val: `${stats.m2CasesRes}`, color: BLUE_DARK },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none' }}>
              <span style={{ fontSize: 10, color: '#334155', fontWeight: 600 }}>{item.label}</span>
              <span style={{ fontSize: 11.5, fontWeight: 900, color: item.color }}>{item.val}</span>
            </div>
          ))}
        </div>
      ),
    },
  ]

  // Cartões da Linha 2
  const row2Cards = [
    {
      title: 'Matriz de Risco Estratégico-Operacional',
      icon: AlertTriangle,
      padding: '8px 12px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '100%' }}>
          {[
            { label: 'Risco Alto / Crítico', val: '1 Província (Sofala)', color: RED },
            { label: 'Risco Moderado', val: '3 Províncias (Maputo, Nampula, Tete)', color: ORANGE },
            { label: 'Estabilidade Assegurada', val: '7 Províncias', color: GREEN },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
              <span style={{ fontSize: 10, color: '#334155', fontWeight: 600 }}>{item.label}</span>
              <span style={{ fontSize: 11, fontWeight: 900, color: item.color }}>{item.val}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Frentes Estratégicas Inter-Departamentais',
      icon: Star,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'space-between', height: '100%' }}>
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
                padding: '3px 6px',
                borderRadius: 4,
                background: '#F8FAFC',
                border: '1px solid #EEF2F6',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: BLUE_MID, display: 'flex', alignItems: 'center', justifyContent: 'center', color: WHITE, fontSize: 8, fontWeight: 900, flexShrink: 0 }}>
                  ✓
                </div>
                <span style={{ fontSize: 10, color: '#1e293b', fontWeight: 600 }}>
                  {item.name}
                </span>
              </div>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: BLUE_DARK, background: BLUE_PALE, padding: '1px 8px', borderRadius: 10 }}>
                {item.count}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Governação dos Dados & Auditoria',
      icon: Database,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'space-between', height: '100%' }}>
          {[
            { label: 'Módulos Integrados na Plataforma', val: '4 / 4 Módulos', color: GREEN },
            { label: 'Consistência Inter-módulos', val: '100% Conforme', color: GREEN },
            { label: 'Auditoria de Registos Institucionais', val: 'Validado', color: BLUE_MID },
            { label: 'Sincronização Provincial em Tempo Real', val: 'Activa', color: BLUE_MID },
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
                  ✓
                </span>
                <span style={{ fontSize: 9.5, fontWeight: 600, color: '#334155', lineHeight: 1.2 }}>
                  {item.label}
                </span>
              </div>
              <span style={{ fontSize: 9.5, fontWeight: 800, color: BLUE_DARK, background: BLUE_PALE, padding: '2px 8px', borderRadius: 4, flexShrink: 0 }}>
                {item.val}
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
      id="utip-infographic-m4"
      moduleTag="MÓDULO 4 — ANÁLISE INTEGRADA E RELATÓRIO GERAL"
      title="PAINEL DOS DADOS SIMULADOS"
      subtitle="Consolidação Estratégica • Criminal • Operacional e Territorial"
      period={period}
      headerIcon={Brain}
      headerGradient={`linear-gradient(90deg, #0A1628 0%, ${BLUE_DARK} 50%, #054C96 100%)`}
      actionTitle="Infográfico Institucional Oficial — Módulo 4 (Geral Integrado)"
      onExportExcel={() => exportAllModulesXLSX({ strategic, criminal, operational, digital }, period, `UTIP_Relatorio_Geral_Integrado_${new Date().toISOString().slice(0,10)}.xlsx`)}
      pdfFilename={`UTIP_Modulo4_Relatorio_Geral_Integrado_${new Date().toISOString().slice(0,10)}.pdf`}
      row1Cards={row1Cards}
      row2Cards={row2Cards}
      readingTitle="Síntese Executiva Integrada"
      readingItems={stats.reading}
      alertMessage="Este módulo consolida e cruza as informações dos Módulos 1, 2 e 3 para apoiar o Comando Geral e a Direcção Nacional."
    />
  )
}
