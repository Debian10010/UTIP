import React, { useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList,
} from 'recharts'
import {
  Brain, Shield, ShieldAlert, ShieldCheck, TrendingUp, AlertTriangle,
  CheckCircle2, FileSpreadsheet, Printer, Info, Database, MapPin, Activity,
  Server, Cpu, Lock, Layers,
} from 'lucide-react'
import { exportModule4FullExcel, exportXLSX, exportInfographicPDF } from '../../services/exportService'

// â”€â”€â”€ Paleta institucional â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const BLUE_DARK  = '#0A2E5C'
const BLUE_MID   = '#1E60AA'
const BLUE_LIGHT = '#E8F0FB'
const RED        = '#D01B28'
const GREEN      = '#10B981'
const ORANGE     = '#F59E0B'
const GREY_LINE  = '#E2E8F0'

export default function Module4InfographicReport({ records = [], allData = {} }) {
  const printRef = useRef(null)

  // Desestruturar todos os mÃ³dulos com seguranÃ§a
  const strategic = allData.strategic || []
  const criminal = allData.criminal || []
  const operational = allData.operational || []
  const digital = records.length > 0 ? records : (allData.digital || [])

  const stats = useMemo(() => {
    // â”€â”€â”€ 1. MÃ³dulo 1 (EstratÃ©gico) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const m1Total = strategic.length
    const m1Agrav = strategic.filter(r => (r.trend || r.tendencia || '').toLowerCase().includes('agrav')).length
    const m1HighRisk = strategic.filter(r => {
      const imp = (r.impactPotential || r.impacto || '').toLowerCase()
      return imp.includes('alt') || imp.includes('crit')
    }).length
    const m1Pending = strategic.filter(r => !r.verificationStatus || r.verificationStatus === 'Pendente').length

    // â”€â”€â”€ 2. MÃ³dulo 2 (Criminal) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const m2Occ = criminal.reduce((s, r) => s + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
    const m2PrevOcc = criminal.reduce((s, r) => s + (Number(r.previousOccurrences) || Number(r.ocorrenciasAnterior) || 0), 0)
    const m2Var = m2PrevOcc > 0 ? Math.round(((m2Occ - m2PrevOcc) / m2PrevOcc) * 100) : 0
    const m2Alerts = criminal.reduce((s, r) => s + (Number(r.alertsIssued) || Number(r.alertasEmitidos) || 0), 0)
    const m2CasesFwd = criminal.reduce((s, r) => s + (Number(r.casesForwarded) || Number(r.casosEncaminhados) || 0), 0)
    const m2CasesRes = criminal.reduce((s, r) => s + (Number(r.casesResolved) || Number(r.casosConcluidos) || 0), 0)
    const m2Pending = criminal.filter(r => !r.verificationStatus || r.verificationStatus === 'Pendente').length

    // â”€â”€â”€ 3. MÃ³dulo 3 (Operacional) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const m3Planned = operational.reduce((s, r) => s + (Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0), 0)
    const m3Realized = operational.reduce((s, r) => s + (Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0), 0)
    // Taxa de execuÃ§Ã£o global agregada: (Total Realizadas / Total Planeadas) * 100
    const m3ExecRate = m3Planned > 0 ? Math.round((m3Realized / m3Planned) * 100) : 0
    const m3Occ = operational.reduce((s, r) => s + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
    const m3Pending = operational.filter(r => !r.verificationStatus || r.verificationStatus === 'Pendente').length

    // â”€â”€â”€ 4. MÃ³dulo 4 (Digital & GovernanÃ§a) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const m4Total = digital.length
    const m4Incidents = digital.reduce((s, r) => s + (Number(r.incidents) || 0), 0)
    const recAvail = digital.filter(r => r.serviceAvailability !== undefined && r.serviceAvailability !== null && r.serviceAvailability !== '')
    const m4AvgAvail = recAvail.length > 0
      ? (recAvail.reduce((s, r) => s + Number(r.serviceAvailability), 0) / recAvail.length).toFixed(1)
      : '99.2'
    const m4Pending = digital.filter(r => !r.status || r.status === 'Rascunho' || r.status === 'draft').length

    // â”€â”€â”€ Cruzamento Provincial Integrado (M1 + M2 + M3 + M4) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const allProvinces = Array.from(new Set([
      ...strategic.map(r => r.province || r.provincia),
      ...criminal.map(r => r.province || r.provincia),
      ...operational.map(r => r.province || r.provincia),
      ...digital.map(r => r.province || r.provincia),
    ].filter(Boolean)))

    const provincialCross = allProvinces.map(prov => {
      const pM1 = strategic.filter(r => (r.province || r.provincia) === prov)
      const pM2 = criminal.filter(r => (r.province || r.provincia) === prov)
      const pM3 = operational.filter(r => (r.province || r.provincia) === prov)
      const pM4 = digital.filter(r => (r.province || r.provincia) === prov)

      const m1Risks = pM1.length
      const m1HasHigh = pM1.some(r => {
        const imp = (r.impactPotential || r.impacto || '').toLowerCase()
        return imp.includes('alt') || imp.includes('crit')
      })
      const m2OccCount = pM2.reduce((s, r) => s + (Number(r.occurrences) || Number(r.ocorrencias) || 0), 0)
      const m2Weight = m2Occ > 0 ? Math.round((m2OccCount / m2Occ) * 100) : 0
      const m3Plan = pM3.reduce((s, r) => s + (Number(r.plannedActivities) || Number(r.actividadesPlaneadas) || 0), 0)
      const m3Real = pM3.reduce((s, r) => s + (Number(r.realizedActivities) || Number(r.actividadesRealizadas) || 0), 0)
      const m3Rate = m3Plan > 0 ? Math.round((m3Real / m3Plan) * 100) : 0

      // Ãndice de Risco Combinado (Alto / Moderado / Controlado)
      let riskLevel = 'Controlado'
      let riskColor = GREEN
      if (m1HasHigh || m2Weight >= 25 || (m3Rate < 60 && m3Plan > 0)) {
        riskLevel = 'Alto'
        riskColor = RED
      } else if (m1Risks > 0 || m2Weight >= 15 || m3Rate < 80) {
        riskLevel = 'Moderado'
        riskColor = ORANGE
      }

      return {
        province: prov,
        shortName: prov.replace('ProvÃ­ncia de ', '').replace('Cidade de ', 'Mpto.Cd.'),
        m1Risks,
        m2OccCount,
        m2Weight,
        m3Rate,
        m4Count: pM4.length,
        riskLevel,
        riskColor,
      }
    }).sort((a, b) => b.m2OccCount - a.m2OccCount)

    // Totais Globais
    const totalAllRecords = m1Total + criminal.length + operational.length + m4Total
    const totalPending = m1Pending + m2Pending + m3Pending + m4Pending
    const totalValidated = totalAllRecords - totalPending

    // Leitura Integrada por IA
    const highRiskProvs = provincialCross.filter(p => p.riskLevel === 'Alto').map(p => p.province)
    const reading = []
    if (highRiskProvs.length > 0) {
      reading.push(`<strong>ProvÃ­ncias PrioritÃ¡rias para IntervenÃ§Ã£o Integrada:</strong> ${highRiskProvs.join(', ')} apresentam confluÃªncia de risco estratÃ©gico, elevada concentraÃ§Ã£o criminal e constrangimentos operacionais.`)
    }
    reading.push(`<strong>InteligÃªncia Criminal vs Operacional:</strong> Registaram-se ${m2Occ.toLocaleString('pt-MZ')} ocorrÃªncias criminais nacionais (${m2Var > 0 ? '+' : ''}${m2Var}% de variaÃ§Ã£o), suportadas por uma taxa de execuÃ§Ã£o operacional de ${m3ExecRate}% (${m3Realized.toLocaleString('pt-MZ')} actividades realizadas de ${m3Planned.toLocaleString('pt-MZ')} planeadas).`)
    if (m1Agrav > 0) {
      reading.push(`<strong>TendÃªncia EstratÃ©gica:</strong> ${m1Agrav} ficha(s) indicam agravamento de riscos sÃ³cio-seguranÃ§a, com ${m1HighRisk} identificadas de alto impacto potencial.`)
    }
    reading.push(`<strong>Qualidade e ValidaÃ§Ã£o Global:</strong> De um total de ${totalAllRecords} registos integrados, ${totalValidated} encontram-se validados/auditados e ${totalPending} pendentes de validaÃ§Ã£o formal.`)

    return {
      m1Total, m1Agrav, m1HighRisk, m1Pending,
      m2Occ, m2PrevOcc, m2Var, m2Alerts, m2CasesFwd, m2CasesRes, m2Pending,
      m3Planned, m3Realized, m3ExecRate, m3Occ, m3Pending,
      m4Total, m4Incidents, m4AvgAvail, m4Pending,
      provincialCross, totalAllRecords, totalPending, totalValidated,
      reading,
    }
  }, [strategic, criminal, operational, digital])

  const referencePeriod = strategic[0]?.referencePeriod || criminal[0]?.referencePeriod || operational[0]?.referencePeriod || digital[0]?.referencePeriod || 'Outubro 2026'

  return (
    <div ref={printRef} style={{ fontFamily: 'Inter, Arial, sans-serif', backgroundColor: '#F5F7FA', borderRadius: 16, overflow: 'hidden' }}>

      {/* â”€â”€ CABEÃ‡ALHO INSTITUCIONAL UTIP â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ background: `linear-gradient(135deg, ${BLUE_DARK} 0%, #173867 40%, ${BLUE_MID} 100%)`, padding: '22px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 60, height: 60, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Brain style={{ width: 34, height: 34, color: '#fff' }} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>MÃ“DULO 4 â€” INTELIGÃŠNCIA INTEGRADA & RELATÃ“RIO GERAL</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>RELATÃ“RIO INFOGRÃFICO INTEGRADO â€” SIIP / UTIP</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>IntegraÃ§Ã£o AutomÃ¡tica: InteligÃªncia EstratÃ©gica (M1) â€¢ Criminal (M2) â€¢ Operacional (M3) â€¢ Digital (M4)</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#fff' }}>
            PerÃ­odo: {referencePeriod}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => exportModule4FullExcel(digital, allData, null, `UTIP_Relatorio_Infografico_Integrado_${new Date().toISOString().slice(0,10)}.xlsx`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: '#10B981', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <FileSpreadsheet style={{ width: 14, height: 14 }} /> Baixar em Excel (.xlsx)
            </button>
            <button
              onClick={() => exportInfographicPDF(printRef.current, `UTIP_Infografico_Modulo4_${new Date().toISOString().slice(0,10)}.pdf`)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: 8, border: 'none', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              <Printer style={{ width: 14, height: 14 }} /> Imprimir
            </button>
          </div>
        </div>
      </div>

      {/* â”€â”€ FAIXA INSTITUCIONAL DE AVISO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ background: '#FEF3C7', borderLeft: `4px solid ${ORANGE}`, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info style={{ width: 18, height: 18, color: ORANGE, flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>
          SÃNTESE EXECUTIVA DE INTELIGÃŠNCIA INTEGRADA â€” DADOS AGREGADOS AUTOMATICAMENTE DOS MÃ“DULOS 1, 2, 3 E 4
        </span>
      </div>

      {/* â”€â”€ CONTEÃšDO PRINCIPAL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ padding: '20px 24px' }}>

        {/* â”€â”€ RESUMO EXECUTIVO: 4 GRANDES CARDS INTEGRADOS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 14, marginBottom: 16 }}>

          {/* Card M1 â€” EstratÃ©gico */}
          <div style={{ ...cardStyle, borderLeft: `4px solid ${BLUE_MID}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: BLUE_MID, textTransform: 'uppercase' }}>M1. EstratÃ©gico</span>
              <Shield style={{ width: 16, height: 16, color: BLUE_MID }} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: BLUE_DARK }}>{stats.m1Total} fichas</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Agravamento: <strong style={{ color: ORANGE }}>{stats.m1Agrav}</strong> â€¢ Alto Impacto: <strong style={{ color: RED }}>{stats.m1HighRisk}</strong>
            </div>
          </div>

          {/* Card M2 â€” Criminal */}
          <div style={{ ...cardStyle, borderLeft: `4px solid ${RED}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: RED, textTransform: 'uppercase' }}>M2. Criminal</span>
              <ShieldAlert style={{ width: 16, height: 16, color: RED }} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: RED }}>{stats.m2Occ.toLocaleString('pt-MZ')}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              VariaÃ§Ã£o: <strong style={{ color: stats.m2Var > 0 ? RED : GREEN }}>{stats.m2Var > 0 ? '+' : ''}{stats.m2Var}%</strong> â€¢ Alertas: <strong>{stats.m2Alerts}</strong>
            </div>
          </div>

          {/* Card M3 â€” Operacional */}
          <div style={{ ...cardStyle, borderLeft: `4px solid ${GREEN}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: GREEN, textTransform: 'uppercase' }}>M3. Operacional</span>
              <ShieldCheck style={{ width: 16, height: 16, color: GREEN }} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: GREEN }}>{stats.m3ExecRate}% taxa</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Realizadas: <strong>{stats.m3Realized}</strong> / Planeadas: <strong>{stats.m3Planned}</strong>
            </div>
          </div>

          {/* Card M4 â€” Digital & GovernanÃ§a */}
          <div style={{ ...cardStyle, borderLeft: `4px solid #8B5CF6` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#8B5CF6', textTransform: 'uppercase' }}>M4. GovernanÃ§a Digital</span>
              <Cpu style={{ width: 16, height: 16, color: '#8B5CF6' }} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: BLUE_DARK }}>{stats.m4Total} sistemas</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Disp. MÃ©dia: <strong style={{ color: GREEN }}>{stats.m4AvgAvail}%</strong> â€¢ Incidentes: <strong>{stats.m4Incidents}</strong>
            </div>
          </div>
        </div>

        {/* â”€â”€ LINHA 2: 3 GRÃFICOS INTEGRADOS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>

          {/* GrÃ¡fico 1 â€” OcorrÃªncias Criminais por ProvÃ­ncia (M2) */}
          <div style={cardStyle}>
            <PanelHeader icon={<ShieldAlert style={{ width: 15, height: 15, color: RED }} />} title="IncidÃªncia Criminal por ProvÃ­ncia (M2)" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={stats.provincialCross} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="shortName" tick={{ fontSize: 9, fill: '#64748b' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip formatter={(v) => [`${v} ocorrÃªncias`, 'OcorrÃªncias']} />
                <Bar dataKey="m2OccCount" fill={RED} radius={[3, 3, 0, 0]}>
                  <LabelList dataKey="m2OccCount" position="top" style={{ fontSize: 9, fontWeight: 700, fill: RED }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* GrÃ¡fico 2 â€” ExecuÃ§Ã£o Operacional por ProvÃ­ncia (M3) */}
          <div style={cardStyle}>
            <PanelHeader icon={<Activity style={{ width: 15, height: 15, color: GREEN }} />} title="Taxa de ExecuÃ§Ã£o por ProvÃ­ncia (M3)" />
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={stats.provincialCross} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GREY_LINE} />
                <XAxis dataKey="shortName" tick={{ fontSize: 9, fill: '#64748b' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} unit="%" domain={[0, 100]} />
                <Tooltip formatter={(v) => [`${v}%`, 'Taxa de ExecuÃ§Ã£o']} />
                <Bar dataKey="m3Rate" fill={GREEN} radius={[3, 3, 0, 0]}>
                  <LabelList dataKey="m3Rate" position="top" formatter={(v) => `${v}%`} style={{ fontSize: 9, fontWeight: 700, fill: GREEN }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* GrÃ¡fico 3 â€” ValidaÃ§Ã£o & Qualidade Global dos Dados */}
          <div style={cardStyle}>
            <PanelHeader icon={<Database style={{ width: 15, height: 15, color: BLUE_MID }} />} title="ValidaÃ§Ã£o e Qualidade Global" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {[
                { label: 'Total de Registos Integrados (M1-M4)', value: stats.totalAllRecords, color: BLUE_DARK },
                { label: 'Registos Validados / Auditados', value: stats.totalValidated, color: GREEN },
                { label: 'Registos Pendentes de ValidaÃ§Ã£o', value: stats.totalPending, color: ORANGE },
                { label: 'Taxa Global de Integridade', value: stats.totalAllRecords > 0 ? `${Math.round((stats.totalValidated / stats.totalAllRecords) * 100)}%` : '100%', color: BLUE_MID },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 3 ? `1px solid ${GREY_LINE}` : 'none' }}>
                  <span style={{ fontSize: 10, color: '#374151', fontWeight: 600 }}>{item.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 900, color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* â”€â”€ LINHA 3: TABELA DE CRUZAMENTO PROVINCIAL INTEGRADO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ ...cardStyle, marginBottom: 16, overflow: 'hidden' }}>
          <PanelHeader icon={<Layers style={{ width: 15, height: 15, color: BLUE_MID }} />} title="Matriz de Cruzamento Provincial Integrado (MÃ³dulos 1, 2, 3 e 4)" />
          <div style={{ overflowX: 'auto', marginTop: 10 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead>
                <tr style={{ background: BLUE_LIGHT, borderBottom: `2px solid ${BLUE_MID}` }}>
                  <th style={{ textAlign: 'left', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>ProvÃ­ncia</th>
                  <th style={{ textAlign: 'center', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>M1. Riscos EstratÃ©gicos</th>
                  <th style={{ textAlign: 'center', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>M2. OcorrÃªncias (Peso %)</th>
                  <th style={{ textAlign: 'center', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>M3. Taxa ExecuÃ§Ã£o</th>
                  <th style={{ textAlign: 'center', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>M4. Sistemas</th>
                  <th style={{ textAlign: 'center', padding: '8px 12px', color: BLUE_DARK, fontWeight: 800 }}>NÃ­vel de Risco Combinado</th>
                </tr>
              </thead>
              <tbody>
                {stats.provincialCross.map((p, i) => (
                  <tr key={p.province} style={{ borderBottom: `1px solid ${GREY_LINE}`, background: i % 2 === 0 ? '#fff' : '#F8FAFC' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 700, color: BLUE_DARK }}>{p.province}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', color: p.m1Risks > 0 ? ORANGE : '#64748b', fontWeight: 700 }}>
                      {p.m1Risks} ficha{p.m1Risks !== 1 ? 's' : ''}
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700 }}>
                      <span style={{ color: RED }}>{p.m2OccCount.toLocaleString('pt-MZ')}</span>{' '}
                      <span style={{ fontSize: 9, color: '#64748b' }}>({p.m2Weight}%)</span>
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700, color: p.m3Rate >= 70 ? GREEN : ORANGE }}>
                      {p.m3Rate}%
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', color: '#64748b' }}>
                      {p.m4Count}
                    </td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                      <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 12, fontSize: 10, fontWeight: 800, background: p.riskLevel === 'Alto' ? '#FEE2E2' : p.riskLevel === 'Moderado' ? '#FEF3C7' : '#DCFCE7', color: p.riskColor }}>
                        {p.riskLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* â”€â”€ LINHA 4: SÃNTESE ANALÃTICA INTEGRADA & AVISO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 16 }}>

          {/* Painel SÃ­ntese AnalÃ­tica */}
          <div style={{ ...cardStyle, background: BLUE_LIGHT, border: `1px solid #BFDBFE` }}>
            <PanelHeader icon={<CheckCircle2 style={{ width: 15, height: 15, color: BLUE_MID }} />} title="SÃ­ntese AnalÃ­tica Integrada Produzida por IA" />
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {stats.reading.map((line, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <CheckCircle2 style={{ width: 14, height: 14, color: GREEN, flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: 11, color: BLUE_DARK, lineHeight: 1.5 }}
                    dangerouslySetInnerHTML={{ __html: line }} />
                </div>
              ))}
            </div>
          </div>

          {/* Painel Disclaimer */}
          <div style={{ ...cardStyle, background: '#FFF8E1', border: `1px solid #FCD34D`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <AlertTriangle style={{ width: 32, height: 32, color: ORANGE, margin: '0 auto 10px' }} />
              <p style={{ fontSize: 12, fontWeight: 700, color: '#78350F', lineHeight: 1.6, textAlign: 'center' }}>
                Este relatÃ³rio resulta da integraÃ§Ã£o automÃ¡tica dos 4 mÃ³dulos.<br />
                Todos os dados obedecem Ã  classificaÃ§Ã£o institucional de seguranÃ§a.
              </p>
            </div>
          </div>
        </div>

        {/* RodapÃ© */}
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 10, color: '#94a3b8' }}>
          Unidade TÃ©cnica de InteligÃªncia Policial (UTIP) â€¢ PolÃ­cia da RepÃºblica de MoÃ§ambique (PRM)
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

