// Funções de exportação — Excel XLSX e PDF
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { MODULES } from '../constants'

// ── CSV ────────────────────────────────────────────────────────────────────────
export function exportCSV(rows, filename = 'utip_export.csv') {
  if (!rows.length) return
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(';'),
    ...rows.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(';')
    ),
  ]
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, filename)
}

// ── XLSX ───────────────────────────────────────────────────────────────────────
export function exportXLSX(rows, filename = 'utip_export.xlsx', sheetName = 'Dados') {
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, filename)
}

export function exportMultiSheetXLSX(sheets, filename = 'utip_relatorio.xlsx') {
  const wb = XLSX.utils.book_new()
  sheets.forEach(({ name, data }) => {
    const ws = XLSX.utils.json_to_sheet(data)
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31))
  })
  XLSX.writeFile(wb, filename)
}

// ── PDF ────────────────────────────────────────────────────────────────────────
const BLUE = [36, 91, 143]
const NAVY = [22, 58, 95]
const GOLD = [198, 164, 92]
const WHITE = [255, 255, 255]
const LIGHT = [243, 246, 250]

function pdfHeader(doc, title, subtitle, period) {
  // Header bar
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setFillColor(...GOLD)
  doc.rect(0, 28, 210, 2, 'F')

  // Title
  doc.setTextColor(...WHITE)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('UTIP — UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL', 14, 10)
  doc.setFontSize(15)
  doc.text(title, 14, 19)

  if (subtitle) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(subtitle, 14, 25)
  }

  // Date
  const now = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })
  doc.setFontSize(8)
  doc.text(`Gerado em: ${now}${period ? ' | Período: ' + period : ''}`, 210 - 14, 10, { align: 'right' })
  doc.text('DADOS SIMULADOS — NÃO REPRESENTAM ESTATÍSTICAS OFICIAIS', 210 - 14, 25, { align: 'right' })

  return 35
}

function pdfSection(doc, y, label) {
  doc.setFillColor(...BLUE)
  doc.rect(14, y, 182, 7, 'F')
  doc.setTextColor(...WHITE)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(label.toUpperCase(), 16, y + 5)
  doc.setTextColor(30, 41, 59)
  return y + 11
}

function pdfKpi(doc, y, kpis) {
  const w = 182 / kpis.length
  kpis.forEach((k, i) => {
    const x = 14 + i * w
    doc.setFillColor(...LIGHT)
    doc.rect(x, y, w - 2, 16, 'F')
    doc.setTextColor(...NAVY)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(String(k.value), x + w / 2 - 1, y + 9, { align: 'center' })
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text(k.label, x + w / 2 - 1, y + 14, { align: 'center' })
  })
  return y + 20
}

export function exportStrategicPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 1: Inteligência Estratégica', 'Cenários, riscos e ameaças à segurança nacional', period)

  const validated = records.filter((r) => r.status === 'Validado').length
  const pending = records.filter((r) => r.status !== 'Validado' && r.status !== 'Arquivado').length

  y = pdfSection(doc, y, '1. Indicadores gerais')
  y = pdfKpi(doc, y, [
    { label: 'Total de registos', value: records.length },
    { label: 'Validados', value: validated },
    { label: 'Pendentes', value: pending },
    { label: 'Províncias cobertas', value: new Set(records.map((r) => r.province)).size },
  ])

  y = pdfSection(doc, y, '2. Registos por estado')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Província', 'Categoria', 'Tendência', 'Confiança', 'Estado']],
    body: records.map((r) => [r.code, r.province, r.category, r.trend, r.confidence, r.status]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: BLUE, textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 8
  if (y > 250) { doc.addPage(); y = 20 }

  y = pdfSection(doc, y, '3. Recomendações')
  const recs = records.filter((r) => r.recommendation).slice(0, 5)
  recs.forEach((r, i) => {
    doc.setFontSize(8)
    doc.setTextColor(30, 41, 59)
    doc.setFont('helvetica', 'bold')
    doc.text(`${i + 1}. ${r.province} — ${r.category}`, 16, y)
    doc.setFont('helvetica', 'normal')
    const lines = doc.splitTextToSize(r.recommendation, 170)
    doc.text(lines, 16, y + 4)
    y += 4 + lines.length * 4 + 2
    if (y > 270) { doc.addPage(); y = 20 }
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo1_${periodSlug(period)}.pdf`)
}

export function exportCriminalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 2: Inteligência Criminal', 'Ocorrências agregadas por categoria e província', period)

  const validated = records.filter((r) => r.status === 'Validado').length
  const total = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)

  y = pdfSection(doc, y, '1. Indicadores gerais')
  y = pdfKpi(doc, y, [
    { label: 'Registos', value: records.length },
    { label: 'Total ocorrências', value: total.toLocaleString('pt-PT') },
    { label: 'Validados', value: validated },
    { label: 'Províncias', value: new Set(records.map((r) => r.province)).size },
  ])

  y = pdfSection(doc, y, '2. Ocorrências por categoria e província')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Período', 'Província', 'Categoria', 'Ocorrências', 'Confiança', 'Estado']],
    body: records.map((r) => [r.code, r.period, r.province, r.category, r.occurrences, r.confidence, r.status]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [201, 74, 74], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo2_${periodSlug(period)}.pdf`)
}

export function exportOperationalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 3: Inteligência Operacional e Territorial', 'Execução de actividades e cobertura territorial', period)

  const done = records.filter((r) => r.executionState === 'Concluída').length
  const inProgress = records.filter((r) => r.executionState === 'Em curso').length
  const delayed = records.filter((r) => r.executionState === 'Atrasada').length
  const execRate = records.length ? Math.round((done / records.length) * 100) : 0

  y = pdfSection(doc, y, '1. Indicadores de execução')
  y = pdfKpi(doc, y, [
    { label: 'Planeadas', value: records.length },
    { label: 'Concluídas', value: done },
    { label: 'Em curso', value: inProgress },
    { label: 'Taxa de execução', value: execRate + '%' },
  ])

  y = pdfSection(doc, y, '2. Estado das actividades')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Título', 'Província', 'Início', 'Prazo', 'Estado', '% Conclusão']],
    body: records.map((r) => [r.code, r.title.slice(0, 35), r.province, r.startDate, r.deadline, r.executionState, r.completionPct + '%']),
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [33, 134, 91], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo3_${periodSlug(period)}.pdf`)
}

export function exportDigitalPDF(records, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório — Módulo 4: Inteligência Digital, Dados e IA', 'Incidentes digitais, qualidade dos dados e serviços de IA', period)

  const resolved = records.filter((r) => r.state === 'Resolvido').length
  const critical = records.filter((r) => r.impact === 'Crítico').length
  const inProgress = records.filter((r) => r.state === 'Em curso').length

  y = pdfSection(doc, y, '1. Indicadores de incidentes')
  y = pdfKpi(doc, y, [
    { label: 'Total incidentes', value: records.length },
    { label: 'Resolvidos', value: resolved },
    { label: 'Em curso', value: inProgress },
    { label: 'Críticos', value: critical },
  ])

  y = pdfSection(doc, y, '2. Registo de incidentes')
  autoTable(doc, {
    startY: y,
    head: [['Código', 'Categoria', 'Sistema', 'Província', 'Data', 'Estado', 'Impacto']],
    body: records.map((r) => [r.code, r.category, r.system, r.province, r.occurrenceDate, r.state, r.impact]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [124, 58, 237], textColor: WHITE, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: LIGHT },
    margin: { left: 14, right: 14 },
  })

  pdfFooter(doc)
  doc.save(`UTIP_Modulo4_${periodSlug(period)}.pdf`)
}

export function exportNationalPDF(allData, period) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = pdfHeader(doc, 'Relatório Nacional Integrado — UTIP', 'Situação Nacional — Quatro módulos integrados', period)

  const { strategic, criminal, operational, digital } = allData
  const totalOcc = criminal.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const execRate = operational.length
    ? Math.round((operational.filter((r) => r.executionState === 'Concluída').length / operational.length) * 100)
    : 0

  y = pdfSection(doc, y, '1. Resumo executivo nacional')
  y = pdfKpi(doc, y, [
    { label: 'Registos estratégicos', value: strategic.length },
    { label: 'Ocorrências criminais', value: totalOcc.toLocaleString('pt-PT') },
    { label: 'Taxa de execução', value: execRate + '%' },
    { label: 'Incidentes digitais', value: digital.length },
  ])

  doc.setFontSize(9)
  doc.setTextColor(30, 41, 59)
  doc.setFont('helvetica', 'normal')
  const summary = `Este relatório integrado apresenta uma síntese dos quatro módulos do sistema UTIP para o período ${period || 'seleccionado'}. Os indicadores reflectem os dados registados e validados na plataforma. A leitura conjunta visa melhorar a coerência dos registos, identificar lacunas e apoiar a produção de recomendações rastreáveis. Os dados são simulados e não representam a situação oficial de segurança nacional.`
  const lines = doc.splitTextToSize(summary, 180)
  doc.text(lines, 14, y)
  y += lines.length * 4.5 + 6

  MODULES.forEach((mod) => {
    const data = allData[mod.id] || []
    if (!data.length) return
    if (y > 240) { doc.addPage(); y = 20 }
    y = pdfSection(doc, y, `Módulo ${mod.number} — ${mod.title}`)
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(`${data.length} registos | ${data.filter((r) => r.status === 'Validado').length} validados`, 16, y)
    y += 5
  })

  pdfFooter(doc)
  doc.save(`UTIP_Relatorio_Nacional_${periodSlug(period)}.pdf`)
}

function pdfFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(...NAVY)
    doc.rect(0, 285, 210, 12, 'F')
    doc.setTextColor(...WHITE)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text('UTIP — Sistema Integrado de Inteligência Policial | Polícia da República de Moçambique', 14, 292)
    doc.text(`Página ${i} / ${pageCount} | DADOS SIMULADOS`, 196, 292, { align: 'right' })
  }
}

function periodSlug(period) {
  return (period || 'geral').replace(/[^a-zA-Z0-9-]/g, '_')
}

function triggerDownload(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}
