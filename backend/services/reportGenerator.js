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

  // Sheet 3: Províncias e Hotspots
  if (analysis?.highRiskProvinces) {
    const wsProv = xlsx.utils.json_to_sheet(
      analysis.highRiskProvinces.map((p, i) => ({
        'Ranking': i + 1,
        'Província': p.name,
        'Score ICRP': p.score,
        'Nível': p.level,
        'Crime Mais Comum': p.dominantCrime,
        'Ocorrências': p.occurrences,
        'Défice Policial (%)': `${p.policeDeficitPct}%`,
        'Prioridade de Intervenção': p.interventionPriority,
      }))
    )
    xlsx.utils.book_append_sheet(wb, wsProv, 'Cartografia e Risco')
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
