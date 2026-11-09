import xlsx from 'xlsx'
import fs from 'fs'
import path from 'path'
import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'

import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function findExcelPath(filename, rootDir) {
  const candidates = [
    path.join(rootDir, 'data', filename),
    path.join(rootDir, filename),
    path.join(__dirname, '../data', filename),
    path.join(__dirname, '../../', filename),
    path.join(process.cwd(), filename),
    path.join(process.cwd(), 'backend/data', filename),
  ]
  for (const c of candidates) {
    if (fs.existsSync(c)) return c
  }
  return null
}

export async function ingestAllExcelFiles(rootDir = process.cwd()) {
  const results = {
    strategic: 0,
    criminal: 0,
    operational: 0,
    digital: 0,
    errors: [],
  }

  console.log('📂 Iniciando ingestão dos 4 questionários simulados de Moçambique...')

  // 1. MÓDULO 1: INTELIGÊNCIA ESTRATÉGICA
  const fileMod1 = findExcelPath('UTIP_Modulo_1_Questionario_Simulado_Mocambique.xlsx', rootDir)
  if (fileMod1) {
    try {
      const wb = xlsx.readFile(fileMod1)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const rows = xlsx.utils.sheet_to_json(sheet)

      for (const [index, row] of rows.entries()) {
        const prov = row['Província'] || 'Nacional'
        const code = `MOD1-2026-${String(index + 1).padStart(3, '0')}`
        
        await StrategicRecord.findOneAndUpdate(
          { code },
          {
            code,
            periodicity: row['Período de referência'] || 'Mensal',
            referencePeriod: 'Outubro 2026',
            province: prov === 'Maputo Província' ? 'Província de Maputo' : prov,
            district: row['Distrito/Área agregada'] || 'Área provincial agregada',
            collectionDate: '2026-10-29',
            reportingUnit: row['Unidade responsável'] || 'Unidade Provincial UTIP',
            category: row['Tema estratégico principal'] || 'Segurança pública',
            description: row['Descrição da situação'] || 'Monitorização estratégica provincial.',
            trend: row['Tendência'] || 'Estável',
            timeHorizon: row['Horizonte temporal'] || 'Curto prazo',
            impactPotential: row['Impacto potencial'] || 'Moderado',
            strategicRisks: row['Riscos estratégicos identificados'] || 1,
            worseningFactors: row['Factores de agravamento'] || '',
            mitigationFactors: row['Factores de mitigação/resiliência'] || '',
            affectedSectors: row['Sectores potencialmente afectados'] || '',
            changesFromPreviousPeriod: row['Mudanças face ao período anterior'] || '',
            evidenceSources: row['Evidências e fontes autorizadas'] || 'Relatórios administrativos agregados',
            verificationStatus: row['Estado de verificação'] || 'Em análise',
            confidence: row['Confiança da análise'] || 'Média',
            priority: row['Prioridade'] || 'Prioritária',
            likelyScenario: row['Cenário provável'] || '',
            alternativeScenario: row['Cenário alternativo'] || '',
            informationGaps: row['Lacunas de informação'] || '',
            recommendation: row['Recomendação estratégica'] || '',
            requiredProduct: row['Produto de inteligência requerido'] || 'Relatório de situação estratégica',
            status: row['Estado do registo'] || 'Em análise',
            validatedBy: row['Responsável pela validação'] || 'Comandante UTIP',
            nextReviewDate: '2026-11-30',
            notes: row['Observações'] || '',
            simulated: true,
          },
          { upsert: true, new: true }
        )
        results.strategic++
      }
      console.log(`✅ Módulo 1: ${results.strategic} registos estratégicos ingeridos.`)
    } catch (err) {
      console.error('❌ Erro ao ingerir Módulo 1:', err.message)
      results.errors.push(`Módulo 1: ${err.message}`)
    }
  }

  // 2. MÓDULO 2: INTELIGÊNCIA CRIMINAL
  const fileMod2 = findExcelPath('UTIP_Modulo_2_Questionario_Simulado_Mocambique.xlsx', rootDir)
  if (fileMod2) {
    try {
      const wb = xlsx.readFile(fileMod2)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const rows = xlsx.utils.sheet_to_json(sheet)

      for (const [index, row] of rows.entries()) {
        const prov = row['Província'] || 'Nacional'
        const code = `MOD2-2026-${String(index + 1).padStart(3, '0')}`
        const occ = Number(row['Ocorrências registadas']) || 120
        const prevOcc = Number(row['Ocorrências no período anterior']) || 100

        const occ = Number(row['Ocorrências registadas']) || 0
        const prevOcc = Number(row['Ocorrências no período anterior']) || 0
        const varPct = prevOcc > 0 ? Math.round(((occ - prevOcc) / prevOcc) * 100) : 0

        await CriminalRecord.findOneAndUpdate(
          { code },
          {
            code,
            periodicity: row['Período de referência'] || 'Mensal',
            referencePeriod: 'Outubro 2026',
            province: prov,
            district: row['Distrito/Área agregada'] || row['Distrito/Area agregada'] || 'Área provincial agregada',
            collectionDate: excelSerialToDate(row['Data de recolha']) || '2026-10-31',
            responsibleUnit: row['Unidade responsável'] || 'Unidade Provincial de Inteligência Criminal',
            category: row['Categoria criminal'] || 'Crimes contra património',
            subcategory: row['Subcategoria/descrição agregada'] || '',
            occurrences: occ,
            previousOccurrences: prevOcc,
            variationPct: Number(row['Variação (%)']) || varPct,
            trend: row['Tendência'] || 'Estável',
            verificationStatus: row['Estado de verificação'] || 'Em análise',
            recurrentPatterns: row['Padrões recorrentes confirmados'] || 'Por determinar',
            patternDescription: row['Descrição do padrão agregado'] || '',
            temporalDistribution: row['Distribuição temporal agregada'] || 'Distribuição mensal agregada',
            geographicDistribution: row['Distribuição geográfica agregada'] || 'Área provincial agregada',
            communityImpact: row['Impacto sobre a comunidade'] || 'Moderado',
            damagesLosses: row['Danos/prejuízos agregados'] || 'Não quantificado',
            casesForwarded: Number(row['Casos encaminhados para investigação']) || 0,
            casesResolved: Number(row['Casos concluídos/resolvidos']) || 0,
            alertsIssued: Number(row['Alertas analíticos emitidos']) || 0,
            sourceReference: row['Fonte autorizada/referência'] || 'Fonte institucional autorizada',
            sourceReliability: row['Confiabilidade da fonte'] || 'Média',
            analysisConfidence: row['Confiança da análise'] || 'Média',
            informationGaps: row['Lacunas de informação'] || '',
            analyticalPriority: row['Prioridade analítica'] || 'Prioritária',
            requiredProduct: row['Produto de inteligência requerido'] || 'Relatório estatístico',
            recommendation: row['Recomendação/encaminhamento'] || '',
            status: row['Estado do registo'] || 'Em análise',
            validatedBy: row['Responsável pela validação'] || '',
            nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
            notes: row['Observações'] || '',
            simulated: true,
          },
          { upsert: true, new: true }
        )
        results.criminal++
      }
      console.log(`✅ Módulo 2: ${results.criminal} registos criminais ingeridos.`)
    } catch (err) {
      console.error('❌ Erro ao ingerir Módulo 2:', err.message)
      results.errors.push(`Módulo 2: ${err.message}`)
    }
  }

  // 3. MÓDULO 3: INTELIGÊNCIA OPERACIONAL E TERRITORIAL (34 Campos Oficiais)
  const fileMod3 = path.join(rootDir, 'UTIP_Modulo_3_Questionario_Simulado_Mocambique.xlsx')
  if (fs.existsSync(fileMod3)) {
    try {
      const wb = xlsx.readFile(fileMod3)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const matrix = xlsx.utils.sheet_to_json(sheet, { header: 1 })
      
      // Header is at row index 2
      const headers = matrix[2] || []
      const dataRows = matrix.slice(3)

      for (const [index, rowArr] of dataRows.entries()) {
        if (!rowArr || rowArr.length === 0 || !rowArr[2]) continue
        
        const row = {}
        headers.forEach((h, i) => {
          if (h) row[String(h).trim()] = rowArr[i]
        })

        const code = row['ID do Registo'] || `UTIP-OP-${String(index + 1).padStart(4, '0')}`
        const prov = row['Província'] || 'Nacional'
        const planned = Number(row['N.º de Actividades Planeadas']) || 0
        const realized = Number(row['N.º de Actividades Realizadas']) || 0
        const execRate = planned > 0 ? Number(((realized / planned) * 100).toFixed(1)) : (Number(row['Taxa de Execução (%)']) || 0)
        
        const occ = Number(row['N.º de Ocorrências Operacionais Registadas']) || 0
        const prevOcc = Number(row['N.º de Ocorrências no Período Anterior']) || 0
        const varPct = prevOcc > 0 ? Number((((occ - prevOcc) / prevOcc) * 100).toFixed(1)) : 0

        // Parse date helper
        const parseDate = (d) => {
          if (!d) return '2026-10-31'
          if (typeof d === 'number') {
            const date = new Date(Math.round((d - 25569) * 86400 * 1000))
            return date.toISOString().split('T')[0]
          }
          return String(d)
        }

        await OperationalRecord.findOneAndUpdate(
          { code },
          {
            code,
            referencePeriod: row['Período de Referência'] || 'Outubro 2026',
            province: prov,
            district: row['Distrito/Área Agregada'] || 'Área provincial agregada',
            reportingUnit: row['Unidade/Serviço Reportante'] || 'Unidade Provincial de Inteligência Operacional',
            registrationDate: parseDate(row['Data do Registo']),

            category: row['Categoria Operacional'] || 'Patrulhamento e vigilância territorial',
            activityType: row['Tipo de Actividade (agregada)'] || 'Patrulhamento preventivo e visibilidade policial',
            incidenceArea: row['Área de Incidência (geral)'] || 'Mista',
            plannedActivities: planned,
            realizedActivities: realized,
            executionRate: execRate,

            occurrences: occ,
            previousOccurrences: prevOcc,
            variationPct: varPct,
            trend: row['Tendência Observada'] || 'Estável',
            verificationStatus: row['Estado de Verificação'] || 'Verificado',

            interinstitutionalCoordination: row['Coordenação Interinstitucional'] || 'Adequada',
            availableResources: row['Recursos Disponíveis (nível geral)'] || 'Adequados',
            constraints: row['Constrangimentos (categoria geral)'] || 'Nenhum relevante',

            serviceCommunityImpact: row['Impacto no Serviço/Comunidade'] || 'Moderado',
            priorityLevel: row['Nível de Prioridade'] || 'Média',
            relevantAlertsSummary: row['Alertas/Incidentes Relevantes (resumo não sensível)'] || 'Sem incidentes críticos registados no período.',
            institutionalResponse: row['Encaminhamento/Resposta Institucional'] || 'Reforço operacional e coordenação contínua.',
            responseStatus: row['Estado da Resposta'] || 'Em curso',

            authorizedSource: row['Referência da Fonte Autorizada'] || 'Relatório de Operações Integradas',
            analyticalConfidence: row['Grau de Confiança Analítica'] || 'Alta',
            informationGaps: row['Lacunas de Informação'] || 'Nenhuma lacuna crítica identificada.',
            requiredProduct: row['Produto de Inteligência Pretendido'] || 'Relatório de Situação',
            recommendation: row['Recomendação/Medida Proposta'] || 'Manter o dispositivo e monitorar pontos críticos.',
            status: row['Estado do Registo'] || 'Validado',
            validatedBy: row['Responsável pela Validação'] || 'Comandante de Operações',
            nextReviewDate: parseDate(row['Data da Próxima Revisão']),
            notes: row['Observações'] || 'Dados agregados para inteligência operacional e territorial.',
            simulated: true,
          },
          { upsert: true, new: true }
        )
        results.operational++
      }
      console.log(`✅ Módulo 3: ${results.operational} registos operacionais ingeridos.`)
    } catch (err) {
      console.error('❌ Erro ao ingerir Módulo 3:', err.message)
      results.errors.push(`Módulo 3: ${err.message}`)
    }
  }

  // 4. MÓDULO 4: INTELIGÊNCIA DIGITAL, DADOS E IA
  const fileMod4 = findExcelPath('UTIP_Modulo_4_Questionario_Simulado_Mocambique (1).xlsx', rootDir)
  if (fileMod4) {
    try {
      const wb = xlsx.readFile(fileMod4)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const matrix = xlsx.utils.sheet_to_json(sheet, { header: 1 })
      
      const headers = matrix[2] || []
      const dataRows = matrix.slice(3)

      for (const [index, rowArr] of dataRows.entries()) {
        if (!rowArr || rowArr.length === 0 || !rowArr[2]) continue
        
        const row = {}
        headers.forEach((h, i) => {
          if (h) row[String(h).trim()] = rowArr[i]
        })

        const code = row['ID do Registo'] || `MOD4-2026-${String(index + 1).padStart(3, '0')}`
        const prov = row['Província'] || 'Nacional'
        const sys = row['Sistema Afectado'] || row['Sistema'] || 'SGPS — Sistema de Gestão Policial'
        const cat = row['Categoria do Incidente'] || row['Categoria'] || 'Tentativa de Acesso Indevido'

        await DigitalRecord.findOneAndUpdate(
          { code },
          {
            code,
            referencePeriod: '2026-09',
            province: prov,
            reportingUnit: row['Unidade/Serviço Reportante'] || 'Divisão de Cibersegurança e Tecnologia PRM',
            category: cat,
            system: sys,
            severity: row['Gravidade'] || (index % 3 === 0 ? 'Alta' : 'Média'),
            status: 'Validado',
            description: row['Descrição do Incidente'] || 'Tentativa de exploração de vulnerabilidade mitigada pelos controlos perimetrais.',
            affectedUsersOrDevices: Number(row['Dispositivos/Contas Afectadas']) || (1 + index % 5),
            resolutionTimeHours: Number(row['Tempo de Resolução (h)']) || (2 + (index * 2) % 12),
            mitigationActions: row['Medidas de Mitigação Adoptadas'] || 'Isolamento de nó, reforço de regras de firewall e auditoria de credenciais.',
            aiModelStatus: 'Operacional',
            modelAccuracyPct: 94.2,
            validatedBy: 'Coordenador de TI e IA',
            responsible: 'Analista de Segurança Digital',
            notes: row['Observações'] || '',
            simulated: true,
          },
          { upsert: true, new: true }
        )
        results.digital++
      }
      console.log(`✅ Módulo 4: ${results.digital} registos digitais ingeridos.`)
    } catch (err) {
      console.error('❌ Erro ao ingerir Módulo 4:', err.message)
      results.errors.push(`Módulo 4: ${err.message}`)
    }
  }

  return results
}
