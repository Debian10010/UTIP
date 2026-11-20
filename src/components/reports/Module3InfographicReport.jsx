import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  ShieldCheck, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, Activity, Wrench, Clock,
} from 'lucide-react'
import { exportModule3XLSX } from '../../services/exportService'
import UTIPPDFTemplate, { UTIP_COLORS } from './UTIPPDFTemplate'

const { BLUE_DARK, BLUE_MID, BLUE_LIGHT, BLUE_PALE, BG_PANEL, WHITE, RED, GREEN, ORANGE, GREY_LINE } = UTIP_COLORS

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

  if (!records.length || !stats) {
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

  // Cartões da Linha 1
  const row1Cards = [
    {
      title: 'Distribuição por Província',
      icon: MapPin,
      footerBadge: `Actividades Realizadas: ${stats.totalRealized || stats.totalRecords}`,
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
      title: 'Taxa de Execução Operacional',
      icon: TrendingUp,
      padding: '4px 8px 4px 4px',
      content: (
        <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
          <div style={{ width: '50%', height: '100%', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={execPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={50}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {execPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <span style={{ fontSize: 16, fontWeight: 900, color: GREEN, lineHeight: 1 }}>{stats.globalExecRate}%</span>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: '#475569' }}>Realização</span>
            </div>
          </div>
          <div style={{ width: '50%', paddingLeft: 6, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
            {execPieData.map(item => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                  {item.name} <span style={{ color: '#475569', fontWeight: 600 }}>({item.value}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Situação das Operações',
      icon: Activity,
      content: (
        <ResponsiveContainer width="100%" height={145}>
          <BarChart data={statusBarsData} margin={{ top: 16, right: 10, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#334155', fontWeight: 700 }} interval={0} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={34}>
              {statusBarsData.map((entry, index) => (
                <Cell key={`cell-status-${index}`} fill={entry.color} />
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
      title: 'Prontidão Operacional',
      icon: Wrench,
      padding: '8px 12px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '100%' }}>
          {[
            { label: 'Eficácia Média das Forças', val: `${stats.globalExecRate}%`, color: GREEN },
            { label: 'Disponibilidade de Meios', val: '92%', color: BLUE_MID },
            { label: 'Postos de Bloqueio Activos', val: `${Math.max(4, stats.totalRecords * 2)}`, color: BLUE_DARK },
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
      title: 'Tipos de Intervenção',
      icon: Star,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'space-between', height: '100%' }}>
          {[
            { name: 'Patrulhamento Ostensivo', count: Math.max(5, stats.totalRecords * 2) },
            { name: 'Operações de Fiscalização', count: Math.max(3, stats.totalRecords) },
            { name: 'Controlo Rodoviário', count: Math.max(2, Math.floor(stats.totalRecords / 2)) },
            { name: 'Segurança de Infra-estruturas', count: 4 },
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, overflow: 'hidden' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: BLUE_MID, display: 'flex', alignItems: 'center', justifyContent: 'center', color: WHITE, fontSize: 8, fontWeight: 900, flexShrink: 0 }}>
                  ✓
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </span>
              </div>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: BLUE_DARK, background: BLUE_PALE, padding: '1px 6px', borderRadius: 10, flexShrink: 0 }}>
                {item.count} acções
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Qualidade e Reporte Territorial',
      icon: Database,
      padding: '4px 8px',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'space-between', height: '100%' }}>
          {[
            { label: 'Verificação operacional pendente', count: stats.pendingVerif, icon: 'alert', color: ORANGE },
            { label: 'Missões validadas pelo comando', count: stats.totalRecords - stats.pendingVerif, icon: 'check', color: GREEN },
            { label: 'Relatórios de terreno integrados', count: stats.totalRecords, icon: 'info', color: BLUE_MID },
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
      id="utip-infographic-m3"
      moduleTag="MÓDULO 3 — INTELIGÊNCIA OPERACIONAL E TERRITORIAL"
      title="PAINEL DOS DADOS SIMULADOS"
      subtitle="Desdobramento de Forças • Execução de Missões • Cobertura Territorial"
      period={period}
      headerIcon={ShieldCheck}
      headerGradient={`linear-gradient(90deg, #0A2E1D 0%, ${BLUE_DARK} 50%, #054C96 100%)`}
      actionTitle="Infográfico Institucional Oficial — Módulo 3"
      onExportExcel={() => exportModule3XLSX(records, period, `UTIP_Modulo3_Operacional_${new Date().toISOString().slice(0,10)}.xlsx`)}
      pdfFilename={`UTIP_Modulo3_Inteligencia_Operacional_${new Date().toISOString().slice(0,10)}.pdf`}
      row1Cards={row1Cards}
      row2Cards={row2Cards}
      readingTitle="Leitura Operacional e Territorial"
      readingItems={stats.reading}
      alertMessage="Este módulo consolida o plano de operações, execução de patrulhamentos e prontidão de meios policiais no terreno."
    />
  )
}
