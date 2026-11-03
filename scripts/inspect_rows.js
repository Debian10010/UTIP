import xlsx from 'xlsx'

for (const file of ['UTIP_Modulo_3_Questionario_Simulado_Mocambique.xlsx', 'UTIP_Modulo_4_Questionario_Simulado_Mocambique (1).xlsx']) {
  const wb = xlsx.readFile(file)
  const sheet = wb.Sheets[wb.SheetNames[0]]
  const matrix = xlsx.utils.sheet_to_json(sheet, { header: 1 })
  console.log(`\n=== FILE: ${file} ===`)
  console.log('Row 0:', matrix[0]?.slice(0, 5))
  console.log('Row 1:', matrix[1]?.slice(0, 5))
  console.log('Row 2:', matrix[2]?.slice(0, 5))
  console.log('Row 3:', matrix[3]?.slice(0, 5))
}
