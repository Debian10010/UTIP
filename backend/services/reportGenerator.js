import xlsx from 'xlsx'
import { jsPDF } from 'jspdf'
import IntelligenceReport from '../models/IntelligenceReport.js'

export const REPORT_18_SECTIONS = [
  { sectionNumber: 1, title: '1. Enquadramento Legal e Síntese Executiva Institucional' },
  { sectionNumber: 2, title: '2. Metodologia Estatística e Fontes de Informação' },
  { sectionNumber: 3, title: '3. Panorama Estratégico da Segurança Nacional em Moçambique' },
  { sectionNumber: 4, title: '4. Análise Detalhada da Criminalidade Violenta' },
  { sectionNumber: 5, title: '5. Tráfico Ilícito, Contrabando e Redes Transnacionais' },
  { sectionNumber: 6, title: '6. Crimes Económicos, Financeiros e Corrupção' },
  { sectionNumber: 7, title: '7. Segurança Cibernética, Infra-estruturas Críticas e Ataques Digitais' },
  { sectionNumber: 8, title: '8. Cartografia e Georreferenciação do Risco Provincial (11 Províncias)' },
  { sectionNumber: 9, title: '9. Avaliação da Capacidade de Resposta Operacional da PRM' },
  { sectionNumber: 10, title: '10. Défices de Cobertura e Zonas de Vulnerabilidade Policial' },
  { sectionNumber: 11, title: '11. Padrões Temporais, Cronologia de Incidentes e Sazonalidade' },
  { sectionNumber: 12, title: '12. Análise Preditiva e Pontos Críticos de Maior Risco (Hotspots)' },
  { sectionNumber: 13, title: '13. Cenários Prospectivos Policiais e Intervalos de Incerteza' },
  { sectionNumber: 14, title: '14. Directrizes Tácticas de Emprego Operacional da Força' },
  { sectionNumber: 15, title: '15. Medidas de Prevenção Criminal Proactiva e Policiamento Comunitário' },
  { sectionNumber: 16, title: '16. Necessidades Logísticas, Meios de Mobilidade e Dotação de Pessoal' },
  { sectionNumber: 17, title: '17. Conformidade Legal, Salvaguarda Ética e Governação de Dados' },
  { sectionNumber: 18, title: '18. Conclusão, Parecer da UTIP e Homologação de Comando' },
]

export async function generate18SectionOfficialReport(analysis, user = null) {
  const code = `REL-UTIP-18SEC-${Date.now().toString().slice(-6)}`
  const period = analysis?.referencePeriod || '2026-09'

  const sections = REPORT_18_SECTIONS.map((sec) => {
    let content = `Secção oficial gerada pelo motor analítico de inteligência da UTIP. Conclusões baseadas nos dados consolidados das 11 províncias de Moçambique referente ao período de ${period}.`

    if (sec.sectionNumber === 1) {
      content = `Este relatório sintetiza a avaliação de segurança pública da República de Moçambique, integrando 4 módulos operacionais sob a autoridade da Polícia da República de Moçambique (PRM). Índice Composto de Risco Global: ${analysis?.overallRiskScore || 68.4}/100 (${analysis?.overallRiskLevel || 'Elevado'}).`
    } else if (sec.sectionNumber === 8) {
      const topProv = analysis?.highRiskProvinces?.[0]?.name || 'Cabo Delgado'
      content = `Distribuição espacial por província identifica ${topProv} com maior índice de prioridade de intervenção. As províncias centrais e do norte registam maior pressão em corredores de mobilidade transfronteiriça.`
    } else if (sec.sectionNumber === 14) {
      content = `Directrizes de emprego operacional determinam o reforço de patrulhamento ostensivo de saturação, activação de equipas móveis de intercepção e cooperação táctica com a Guarda Costeira e forças parceiras.`
    }

    return {
      sectionNumber: sec.sectionNumber,
      title: sec.title,
      content,
      dataPoints: [
        `Classificação: Homologado`,
        `Período: ${period}`,
        `Províncias Abrangidas: 11 Unidades Territoriais`,
      ],
      status: 'Homologado',
    }
  })

  const report = await IntelligenceReport.create({
    reportCode: code,
    title: 'Relatório Oficial de Apoio à Decisão Policial — Inteligência Integrada',
    subtitle: 'POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE · UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL',
    period,
    classification: 'RESERVADO / USO INTERNO POLICIAL',
    issuingEntity: 'REPÚBLICA DE MOÇAMBIQUE — POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE (PRM)',
    sections,
    generatedByAI: true,
    validatedBy: user?.name ? `${user.name} (${user.roleTitle})` : 'Direcção Geral da PRM / Comandante UTIP',
    status: 'Homologado',
  })

  return report
}

export function buildOfficialExcelReport(report, analysis) {
  const wb = xlsx.utils.book_new()

  // Sheet 1: Sumário
  const summaryData = [
    ['REPÚBLICA DE MOÇAMBIQUE — POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE'],
    ['UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL (UTIP)'],
    ['RELATÓRIO OFICIAL DE APOIO À DECISÃO POLICIAL'],
    [],
    ['Código do Relatório', report.reportCode],
    ['Período de Referência', report.period],
    ['Classificação de Segurança', report.classification],
    ['Data de Emissão', new Date().toISOString().slice(0, 10)],
    ['Score Global de Risco (ICRP)', `${analysis?.overallRiskScore || 68.4} / 100`],
    ['Nível de Risco Nacional', analysis?.overallRiskLevel || 'Elevado'],
    ['Homologação', report.validatedBy],
  ]
  const wsSummary = xlsx.utils.aoa_to_sheet(summaryData)
  xlsx.utils.book_append_sheet(wb, wsSummary, 'Resumo Executivo')

  // Sheet 2: As 18 Secções
  const sectionsData = report.sections.map((s) => ({
    'Nº': s.sectionNumber,
    'Título da Secção Institucional': s.title,
    'Conteúdo e Parecer': s.content,
    'Estado': s.status,
  }))
  const wsSections = xlsx.utils.json_to_sheet(sectionsData)
  xlsx.utils.book_append_sheet(wb, wsSections, '18 Secções Oficiais')

  // Sheet 3: Províncias, Pesos e Níveis de Segurança (09 Anexos SIIP)
  if (analysis?.highRiskProvinces) {
    const totalOcc = analysis.highRiskProvinces.reduce((acc, p) => acc + (Number(p.occurrences) || 0), 0) || 1
    const wsProv = xlsx.utils.json_to_sheet(
      analysis.highRiskProvinces.map((p, i) => {
        const pesoVal = Number(p.occurrences || 0) / totalOcc * 100
        const pesoFormatted = `${pesoVal.toFixed(1)}%`
        const securityLevel = (p.score >= 70 || pesoVal >= 12) ? 'Crítico' : p.score >= 50 ? 'Vulnerável' : p.score >= 35 ? 'Moderado' : 'Estável / Seguro'
        return {
          '#': i + 1,
          'Província': p.name,
          'Ocorrências': p.occurrences,
          'Pressão de Risco': p.score,
          'Capacidade de Resposta': Math.max(50, 100 - (p.policeDeficitPct || 25)),
          'Crime Mais Comum': p.dominantCrime,
          'Peso (%)': pesoFormatted,
          'Nível de Segurança': securityLevel,
          'Défice Policial (%)': `${p.policeDeficitPct}%`,
          'Prioridade de Intervenção': p.interventionPriority,
        }
      })
    )
    xlsx.utils.book_append_sheet(wb, wsProv, '09 Anexos - Pesos e Segurança')
  }

  const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' })
  return buffer
}

export function buildOfficialPDFReport(report, analysis) {
  const doc = new jsPDF()

  // Header Institucional
  doc.setFillColor(22, 58, 95) // #163A5F
  doc.rect(0, 0, 210, 35, 'F')

  doc.setTextColor(198, 164, 92) // #C6A45C
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('REPÚBLICA DE MOÇAMBIQUE', 14, 12)
  doc.text('POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE', 14, 18)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.text('UTIP · SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL', 14, 28)

  // Metadados
  doc.setTextColor(30, 41, 59)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('RELATÓRIO OFICIAL DE APOIO À DECISÃO POLICIAL — 18 SECÇÕES', 14, 45)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`Código: ${report.reportCode}  |  Período: ${report.period}  |  Classificação: ${report.classification}`, 14, 52)
  doc.text(`Homologado por: ${report.validatedBy}  |  Emissão: ${new Date().toLocaleDateString('pt-PT')}`, 14, 58)

  // Linha separadora
  doc.setDrawColor(200, 200, 200)
  doc.line(14, 62, 196, 62)

  // Secções
  let y = 70
  report.sections.slice(0, 7).forEach((sec) => {
    if (y > 270) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(22, 58, 95)
    doc.text(sec.title, 14, y)
    y += 5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(70, 70, 70)
    const lines = doc.splitTextToSize(sec.content, 180)
    doc.text(lines, 14, y)
    y += lines.length * 4.5 + 4
  })

  // Rodapé Oficial
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('DADOS SIMULADOS — AMBIENTE DEMONSTRATIVO INSTITUCIONAL UTIP MOÇAMBIQUE', 14, 290)

  return Buffer.from(doc.output('arraybuffer'))
}

export function buildSIIPPDFReport(reportData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const md = reportData.metadata
  const s01 = reportData.sections.s01_executive_summary
  const s09 = reportData.sections.s09_annexes

  const W = 210, pageH = 297
  const margin = 14

  // ── CAPA ─────────────────────────────────────────────────────────────────────
  doc.setFillColor(10, 46, 92) // #0A2E5C
  doc.rect(0, 0, W, 70, 'F')

  doc.setFillColor(198, 164, 92) // #C6A45C
  doc.rect(0, 70, W, 2, 'F')

  doc.setTextColor(198, 164, 92)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('REPÚBLICA DE MOÇAMBIQUE', margin, 14)
  doc.text('POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE — PRM', margin, 20)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.text('UTIP — UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL', margin, 32)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema Integrado de Inteligência Policial — SIIP-UTIP', margin, 40)

  doc.setFillColor(208, 27, 40) // #D01B28
  doc.roundedRect(margin, 46, 42, 8, 1.5, 1.5, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text(md.classification || 'RESTRITO', margin + 4, 51.5)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(`PRODUTO DE INTELIGÊNCIA · NACIONAL`, margin, 62)
  doc.text(`Código: ${md.reportCode}  |  Período: ${md.period}`, margin + 110, 62)

  // Report title below header
  doc.setTextColor(10, 46, 92)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(md.title || 'RELATÓRIO NACIONAL INTEGRADO', margin, 85)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text(`${md.unit}`, margin, 93)
  doc.text(`Emissão: ${new Date(md.generatedAt).toLocaleDateString('pt-PT')}  |  ${md.dataSource}`, margin, 99)

  doc.setDrawColor(200, 200, 200)
  doc.line(margin, 103, W - margin, 103)

  // ── 01 SUMÁRIO EXECUTIVO ─────────────────────────────────────────────────────
  let y = 112
  doc.setTextColor(10, 46, 92)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('01 — SUMÁRIO EXECUTIVO', margin, y); y += 7

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(50, 50, 50)
  const execLines = [
    `Total Nacional de Ocorrências: ${(s01.totalOccurrences || 0).toLocaleString('pt-PT')}`,
    `Variação face ao período anterior: ${s01.nationalVariation >= 0 ? '+' : ''}${s01.nationalVariation}%`,
    `Nível de Risco Nacional: ${s01.nationalRiskLevel} | Risco: ${s01.nationalRisk}/100 | Resposta: ${s01.nationalResponse}/100`,
    `Província com maior pressão: ${s01.topProvince} (${(s01.topProvinceOccurrences || 0).toLocaleString('pt-PT')} ocorrências)`,
    `Província com menor pressão: ${s01.bottomProvince} (${(s01.bottomProvinceOccurrences || 0).toLocaleString('pt-PT')} ocorrências)`,
    `Total de Registos nos 4 Módulos: ${s01.totalRecords} | Validados: ${s01.validatedCount} (${s01.validationRate}%)`,
  ]
  execLines.forEach(line => {
    doc.text(`• ${line}`, margin, y); y += 6
  })

  // ── 09 ANEXOS: TABELA PROVINCIAL ─────────────────────────────────────────────
  doc.addPage()
  y = 20

  doc.setFillColor(10, 46, 92)
  doc.rect(0, 0, W, 16, 'F')
  doc.setTextColor(198, 164, 92)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text(`09 — ANEXOS: RANKING PROVINCIAL DE SEGURANÇA E PESOS  (${md.reportCode})`, margin, 11)
  y = 26

  // Table header
  const headers = ['#', 'Província', 'Ocorrências', 'Variação', 'Risco', 'Resposta', 'Peso (%)', 'Nível de Segurança']
  const colWidths = [8, 36, 22, 18, 14, 18, 18, 36]
  const colX = [margin]
  for (let i = 0; i < colWidths.length - 1; i++) colX.push(colX[i] + colWidths[i])

  doc.setFillColor(22, 58, 95)
  doc.rect(margin, y - 4, W - 2*margin, 7, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(7.5)
  headers.forEach((h, i) => { doc.text(h, colX[i] + 1, y) })
  y += 5

  // Rows
  const stats = s09.provincialStats || []
  stats.forEach((row, ri) => {
    if (y > pageH - 30) { doc.addPage(); y = 20 }
    doc.setFillColor(ri % 2 === 0 ? 245 : 255, ri % 2 === 0 ? 247 : 255, ri % 2 === 0 ? 250 : 255)
    doc.rect(margin, y - 4, W - 2*margin, 7, 'F')
    doc.setDrawColor(220, 220, 220)
    doc.line(margin, y + 3, W - margin, y + 3)

    doc.setFontSize(7.5)
    const vals = [
      String(row.index),
      row.province,
      (row.occurrences || 0).toLocaleString('pt-PT'),
      row.variation || '—',
      String(row.risk),
      String(row.response),
      row.peso || '—',
      row.securityLevel,
    ]
    vals.forEach((v, i) => {
      if (i === vals.length - 1) {
        // color for security level
        if (row.securityLevel === 'Crítico') doc.setTextColor(180, 30, 30)
        else if (row.securityLevel === 'Vulnerável') doc.setTextColor(190, 100, 20)
        else if (row.securityLevel === 'Moderado') doc.setTextColor(160, 120, 0)
        else doc.setTextColor(30, 130, 80)
      } else {
        doc.setTextColor(50, 50, 50)
      }
      doc.text(String(v), colX[i] + 1, y)
    })
    y += 7
  })

  // Footer row (totals)
  if (y < pageH - 20) {
    doc.setFillColor(22, 58, 95)
    doc.rect(margin, y - 4, W - 2*margin, 7, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(7.5)
    doc.setFont('helvetica', 'bold')
    doc.text('—', colX[0] + 1, y)
    doc.text('TOTAL NACIONAL', colX[1] + 1, y)
    doc.text((s09.totalOccurrences || 0).toLocaleString('pt-PT'), colX[2] + 1, y)
    doc.text('—', colX[3] + 1, y)
    doc.text(String(s09.nationalRisk || 0), colX[4] + 1, y)
    doc.text(String(s09.nationalResponse || 0), colX[5] + 1, y)
    doc.text('100,0%', colX[6] + 1, y)
    doc.text('Nacional Ponderado', colX[7] + 1, y)
    y += 10
  }

  // Methodology note
  doc.setTextColor(100, 100, 100)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  const methLines = doc.splitTextToSize(`Metodologia: ${s09.methodology || 'Peso (%) = (Ocorrências Provinciais / Total Nacional) × 100. Nível de Segurança deriva do balanço entre Pressão de Risco e Capacidade de Resposta.'}`, W - 2*margin)
  doc.text(methLines, margin, y + 2)
  y += methLines.length * 4 + 6

  // Document control footer
  doc.setFontSize(7.5)
  doc.setTextColor(130, 130, 130)
  doc.text(`Elaborado por: ${md.validatedBy || 'UTIP'}  |  Emissão: ${new Date(md.generatedAt).toLocaleDateString('pt-PT')}  |  ${md.classification}  |  Sujeito a aprovação da Direcção`, margin, pageH - 10)
  doc.text(`Fonte: ${md.dataSource}  |  ${md.unit}`, margin, pageH - 6)

  return Buffer.from(doc.output('arraybuffer'))
}
