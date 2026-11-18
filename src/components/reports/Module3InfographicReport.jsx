import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  ShieldCheck, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Printer, Info, Database, MapPin, Activity, Wrench, Clock,
} from 'lucide-react'
import { exportModule3XLSX, exportInfographicPDF } from '../../services/exportService'

// â”€â”€â”€ Paleta institucional â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const BLUE_DARK  = '#0A2E5C'
const BLUE_MID   = '#1E60AA'
const BLUE_LIGHT = '#E8F0FB'
const RED        = '#D01B28'
const GREEN      = '#10B981'
const ORANGE     = '#F59E0B'
const GREY_LINE  = '#E2E8F0'

export default function Module3InfographicReport({ records = [] }) {
  const printRef = useRef(null)

  const stats = useMemo(() => {
    if (!records.length) return null

    // Totais acumulados para taxa de execuÃ§Ã£o global agregada:
    // Taxa = (Total Realizadas / Total Planeadas) * 100
    const totalPlanned = records.reduce((a, r) => a + (Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0), 0)
    const totalRealized = records.reduce((a, r) => a + (Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0), 0)
    const globalExecRate = totalPlanned > 0 ? Math.round((totalRealized / totalPlanned) * 100) : 0

    const totalOcc = records.reduce((a, r) => a + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
    const totalPrevOcc = records.reduce((a, r) => a + (Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0), 0)
    const globalVariation = totalPrevOcc > 0 ? Math.round(((totalOcc - totalPrevOcc) / totalPrevOcc) * 100) : 0

    // Por provÃ­ncia (planeadas vs realizadas)
    const provMap = {}
    records.forEach(r => {
      const p = r.province || r.provincia || 'NÃ£o identificada'
      const plan = Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0
      const real = Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0
      if (!provMap[p]) provMap[p] = { planned: 0, realized: 0 }
      provMap[p].planned += plan
      provMap[p].realized += real
    })

    const provList = Object.entries(provMap).map(([province, v]) => ({
      name: province.replace('ProvÃ­ncia de ', '').replace('Cidade de ', 'Mpto.Cd.'),
      fullName: province,
      Planeadas: v.planned,
      Realizadas: v.realized,
      taxa: v.planned > 0 ? Math.round((v.realized / v.planned) * 100) : 0,
    })).sort((a, b) => b.Planeadas - a.Planeadas)

    // Por Categoria Operacional
    const catMap = {}
    records.forEach(r => {
      const c = r.category || r.categoria || r.operationalCategory || 'Geral'
      const plan = Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0
      const real = Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0
      if (!catMap[c]) catMap[c] = { planned: 0, realized: 0, count: 0 }
      catMap[c].planned += plan
      catMap[c].realized += real
      catMap[c].count += 1
    })

    const catList = Object.entries(catMap).map(([category, v]) => ({
      name: category,
      planned: v.planned,
      realized: v.realized,
      taxa: v.planned > 0 ? Math.round((v.realized / v.planned) * 100) : 0,
    })).sort((a, b) => b.planned - a.planned)

    // Prioridades operacionais
    const priorityCounts = { 'Alta / Urgente': 0, 'MÃ©dia / PrioritÃ¡ria': 0, 'Normal / Rotina': 0 }
    records.forEach(r => {
      const p = (r.priorityLevel || r.priority || r.prioridade || '').toLowerCase()
      if (p.includes('alt') || p.includes('urg')) priorityCounts['Alta / Urgente'] += 1
      else if (p.includes('med') || p.includes('prio')) priorityCounts['MÃ©dia / PrioritÃ¡ria'] += 1
      else priorityCounts['Normal / Rotina'] += 1
    })

    // Constrangimentos
    const constraintsMap = {}
    records.forEach(r => {
      const c = r.constraints || r.constrangimentos || 'Sem constrangimentos'
      constraintsMap[c] = (constraintsMap[c] || 0) + 1
    })

    // Resposta institucional
    const responseStatusMap = {}
    records.forEach(r => {
      const s = r.responseStatus || r.estadoResposta || 'Em curso'
      responseStatusMap[s] = (responseStatusMap[s] || 0) + 1
    })

    // Qualidade
    const pendingVerif = records.filter(r =>
      !r.verificationStatus || r.verificationStatus === 'Pendente' || r.verificationStatus === 'pending'
    ).length
    const draftCount = records.filter(r =>
      !r.status || r.status === 'draft' || r.status === 'Rascunho'
    ).length

    // Leitura operacional
    const reading = []
    reading.push(`Taxa global de execuÃ§Ã£o operacional: <strong>${globalExecRate}%</strong> (${totalRealized.toLocaleString('pt-MZ')} actividades realizadas de ${totalPlanned.toLocaleString('pt-MZ')} planeadas).`)
    const bestProv = [...provList].sort((a, b) => b.taxa - a.taxa)[0]
    if (bestProv) {
      reading.push(`Maior taxa de cumprimento operacional registada em <strong>${bestProv.fullName}</strong> (${bestProv.taxa}% de execuÃ§Ã£o).`)
    }
    reading.push(`Total de ocorrÃªncias operacionais registadas no terreno: <strong>${totalOcc.toLocaleString('pt-MZ')}</strong> (variaÃ§Ã£o de ${globalVariation > 0 ? '+' : ''}${globalVariation}%).`)
    const topConstraint = Object.entries(constraintsMap).sort((a,b)=>b[1]-a[1])[0]
    if (topConstraint && topConstraint[0] !== 'Sem constrangimentos') {
      reading.push(`Principal constrangimento operacional reportado: <em>"${topConstraint[0]}"</em> (${topConstraint[1]} registo(s)).`)
    }

    return {
      totalPlanned, totalRealized, globalExecRate, totalOcc, totalPrevOcc, globalVariation,
      provList, catList, priorityCounts, constraintsMap, responseStatusMap,
      pendingVerif, draftCount, reading, totalRecords: records.length,
    }
  }, [records])

  if (!records.length) {
    return (
      <div className="bg-[#F5F7FA] min-h-96 flex items-center justify-center rounded-2xl border border-slate-200">
        <div className="text-center p-12">
          <ShieldCheck className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700">Sem dados do MÃ³dulo 3</h3>
          <p className="text-sm text-slate-500 mt-2">Importe ou cadastre registos de InteligÃªncia Operacional para gerar este painel.</p>
        </div>
      </div>
    )
  }

  // Dados do donut de execuÃ§Ã£o
  const execPieData = [
    { name: 'Realizadas', value: stats.totalRealized, color: GREEN },
    { name: 'Por Realizar', value: Math.max(0, stats.totalPlanned - stats.totalRealized), color: '#CBD5E1' },
  ]

  const priorityBarData = [
    { name: 'Alta / Urgente', value: stats.priorityCounts['Alta / Urgente'], color: RED },
    { name: 'MÃ©dia / Priorit.', value: stats.priorityCounts['MÃ©dia / PrioritÃ¡ria'], color: BLUE_MID },
    { name: 'Normal / Rotina', value: stats.priorityCounts['Normal / Rotina'], color: GREEN },
  ]

  return (
    <div ref={printRef} style={{ fontFamily: 'Inter, Arial, sans-serif', backgroundColor: '#F5F7FA', borderRadius: 16, overflow: 'hidden' }}>

      {/* â”€â”€ CABEÃ‡ALHO INSTITUCIONAL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ background: `linear-gradient(135deg, #0A2E5C 0%, #155E75 50%, #0D9488 100%)`, padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck style={{ width: 32, height: 32, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>MÃ“DULO 3 â€” INTELIGÃŠNCIA OPERACIONAL E TERRITORIAL</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>PAINEL DE DESEMPENHO E COORDENAÃ‡ÃƒO DE OPERAÃ‡Ã•ES</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>Actividades Operacionais â€¢ ExecuÃ§Ã£o Territorial â€¢ GestÃ£o de Recursos</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#fff' }}>
            PerÃ­odo: {records[0]?.referencePeriod || records[0]?.period || 'Outubro 2026'}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => exportModule3XLSX(records, records[0]?.referencePeriod || records[0]?.period || 'Outubro 2026', `UTIP_Modulo3_Operacional_${new Date().toISOString().slice(0,10)}.xlsx`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: '#10B981', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <FileSpreadsheet style={{ width: 14, height: 14 }} /> Excel (.xlsx)
            </button>
            <button
              onClick={() => exportInfographicPDF(printRef.current, `UTIP_Infografico_Modulo3_${new Date().toISOString().slice(0,10)}.pdf`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <Printer style={{ width: 14, height: 14 }} /> Imprimir
            </button>
          </div>
        </div>
      </div>

      {/* â”€â”€ FAIXA DE AVISO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ background: '#FEF3C7', borderLeft: `4px solid ${ORANGE}`, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info style={{ width: 18, height: 18, color: ORANGE, flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>
          INTELIGÃŠNCIA OPERACIONAL AGREGADA â€” TAXAS CALCULADAS SOBRE TOTAIS REAIS CONSOLIDADOS
        </span>
      </div>

      {/* â”€â”€ CONTEÃšDO PRINCIPAL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ padding: '20px 24px' }}>

        {/* â”€â”€ LINHA 1: 3 painÃ©is â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr 1fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 1 â€” Actividades por ProvÃ­ncia (Planeadas vs Realizadas) */}
          <div style={cardStyle}>
            <PanelHeader icon={<MapPin style={{ width: 15, height: 15, color: BLUE_MID }} />} title="ExecuÃ§Ã£o Operacional por ProvÃ­ncia" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={stats.provList} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="Planeadas" fill="#94A3B8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Realizadas" fill={BLUE_MID} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: 'center', fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 4 }}>
              Total Planeadas: <span style={{ fontWeight: 700 }}>{stats.totalPlanned}</span> | Realizadas: <span style={{ color: BLUE_MID, fontWeight: 900 }}>{stats.totalRealized}</span>
            </div>
          </div>

          {/* Painel 2 â€” Taxa Global de ExecuÃ§Ã£o (donut) */}
          <div style={cardStyle}>
            <PanelHeader icon={<Activity style={{ width: 15, height: 15, color: GREEN }} />} title="Taxa Global de ExecuÃ§Ã£o" />
            <div style={{ position: 'relative', height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={execPieData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" innerRadius={48} outerRadius={70}
                    startAngle={90} endAngle={-270}
                  >
                    {execPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: stats.globalExecRate >= 70 ? GREEN : ORANGE }}>
                  {stats.globalExecRate}%
                </div>
                <div style={{ fontSize: 9, color: '#64748b', fontWeight: 700 }}>ExecuÃ§Ã£o</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 10, color: '#64748b', marginTop: 2 }}>
              FÃ³rmula: (Realizadas / Planeadas) Ã— 100
            </div>
          </div>

          {/* Painel 3 â€” Prioridades Operacionais */}
          <div style={cardStyle}>
            <PanelHeader icon={<AlertTriangle style={{ width: 15, height: 15, color: RED }} />} title="Prioridades Operacionais" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={priorityBarData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 11, fontWeight: 900, fill: BLUE_DARK }} />
                  {priorityBarData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* â”€â”€ LINHA 2: 3 painÃ©is â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 0.9fr', gap: 16, marginBottom: 16 }}>

          {/* Painel 4 â€” Categorias Operacionais */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Categorias Operacionais & Cumprimento" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8 }}>
              {stats.catList.map((cat, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: i % 2 === 0 ? BLUE_LIGHT : '#fff', borderRadius: 8, padding: '6px 10px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: BLUE_DARK, maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 10, color: '#64748b' }}>{cat.realized}/{cat.planned}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: cat.taxa >= 80 ? GREEN : cat.taxa >= 50 ? ORANGE : RED, background: '#fff', border: `1px solid ${BLUE_LIGHT}`, borderRadius: 20, padding: '1px 8px' }}>
                      {cat.taxa}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Painel 5 â€” Constrangimentos & Recursos */}
          <div style={cardStyle}>
            <PanelHeader icon={<Wrench style={{ width: 15, height: 15, color: ORANGE }} />} title="Recursos & Constrangimentos" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {Object.entries(stats.constraintsMap).slice(0, 4).map(([constName, count], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: `1px solid ${GREY_LINE}` }}>
                  <span style={{ fontSize: 10, color: '#374151', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {constName}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: ORANGE }}>{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Painel 6 â€” Qualidade & Estado da Resposta */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Qualidade & ValidaÃ§Ã£o" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {[
                { label: 'VerificaÃ§Ã£o pendente', value: stats.pendingVerif, icon: 'âš ï¸', color: ORANGE },
                { label: 'Estado dos Registos: Rascunho', value: stats.draftCount, icon: 'ðŸ“„', color: '#64748b' },
                { label: 'Registos Auditados / Validados', value: stats.totalRecords - stats.pendingVerif, icon: 'âœ…', color: GREEN },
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

        {/* â”€â”€ LINHA 3: Leitura Operacional + Disclaimer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>

          {/* Painel 7 â€” Leitura Operacional AutomÃ¡tica */}
          <div style={{ ...cardStyle, background: BLUE_LIGHT, border: `1px solid #BFDBFE` }}>
            <PanelHeader icon={<CheckCircle2 style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Leitura Operacional AutomÃ¡tica" />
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

          {/* Painel 8 â€” Disclaimer */}
          <div style={{ ...cardStyle, background: '#FFF8E1', border: `1px solid #FCD34D`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <AlertTriangle style={{ width: 32, height: 32, color: ORANGE, margin: '0 auto 10px' }} />
              <p style={{ fontSize: 12, fontWeight: 700, color: '#78350F', lineHeight: 1.6, textAlign: 'center' }}>
                Este mÃ³dulo monitora a capacidade operacional, planeamento e<br />
                resposta territorial das forÃ§as e unidades policiais no terreno.
              </p>
            </div>
          </div>
        </div>

        {/* RodapÃ© */}
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 10, color: '#94a3b8' }}>
          Sistema UTIP â€” Unidade TÃ©cnica de InteligÃªncia Policial â€¢ RelatÃ³rio de InteligÃªncia Operacional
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

