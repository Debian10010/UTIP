import xlsx from 'xlsx'

const files = [
  'UTIP_Modulo_1_Questionario_Simulado_Mocambique.xlsx',
  'UTIP_Modulo_2_Questionario_Simulado_Mocambique.xlsx',
  'UTIP_Modulo_3_Questionario_Simulado_Mocambique.xlsx',
  'UTIP_Modulo_4_Questionario_Simulado_Mocambique (1).xlsx'
]

for (const file of files) {
  try {
    const wb = xlsx.readFile(file)
    console.log(`\n=== FILE: ${file} ===`)
    console.log(`Sheets: ${wb.SheetNames.join(', ')}`)
    const firstSheet = wb.Sheets[wb.SheetNames[0]]
    const rows = xlsx.utils.sheet_to_json(firstSheet)
    console.log(`Row count: ${rows.length}`)
    if (rows.length > 0) {
      console.log('Sample keys:', Object.keys(rows[0]))
      console.log('Sample row 0:', JSON.stringify(rows[0]).slice(0, 200))
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message)
  }
}
