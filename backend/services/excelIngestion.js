import xlsx from 'xlsx'
import fs from 'fs'
import path from 'path'
import StrategicRecord from '../models/StrategicRecord.js'
import CriminalRecord from '../models/CriminalRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'
import DigitalRecord from '../models/DigitalRecord.js'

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
  const fileMod1 = path.join(rootDir, 'UTIP_Modulo_1_Questionario_Simulado_Mocambique.xlsx')
  if (fs.existsSync(fileMod1)) {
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
  const fileMod2 = path.join(rootDir, 'UTIP_Modulo_2_Questionario_Simulado_Mocambique.xlsx')
  if (fs.existsSync(fileMod2)) {
    try {
      const wb = xlsx.readFile(fileMod2)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const rows = xlsx.utils.sheet_to_json(sheet)

      for (const [index, row] of rows.entries()) {
        const prov = row['Província'] || 'Nacional'
        const code = `MOD2-2026-${String(index + 1).padStart(3, '0')}`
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

  // 4. MÓDULO 4: INTELIGÊNCIA DIGITAL, DADOS E IA (37 campos oficiais)
  const fileMod4 = path.join(rootDir, 'UTIP_Modulo_4_Questionario_Simulado_Mocambique (1).xlsx')
  if (fs.existsSync(fileMod4)) {
    try {
      const wb = xlsx.readFile(fileMod4)
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const matrix = xlsx.utils.sheet_to_json(sheet, { header: 1 })

      const headers = matrix[2] || []
      const dataRows = matrix.slice(3)

      const parseDate = (d) => {
        if (!d) return ''
        if (typeof d === 'number') {
          return new Date(Math.round((d - 25569) * 86400 * 1000)).toISOString().split('T')[0]
        }
        return String(d)
      }

      for (const [index, rowArr] of dataRows.entries()) {
        if (!rowArr || rowArr.length === 0 || !rowArr[0]) continue

        const row = {}
        headers.forEach((h, i) => {
          if (h) row[String(h).trim()] = rowArr[i]
        })

        const code = row['ID do Registo'] || `MOD4-2026-${String(index + 1).padStart(3, '0')}`
        const prov = row['Província'] || 'Cidade de Maputo'
        const inc = Number(row['N.º de Incidentes Digitais Registados']) || 0
        const prevInc = Number(row['N.º de Incidentes no Período Anterior']) || 0
        const varPct = prevInc > 0 ? Number(((inc - prevInc) / prevInc * 100).toFixed(1)) : 0

        await DigitalRecord.findOneAndUpdate(
          { code },
          {
            code,
            referencePeriod: row['Período de Referência'] || 'Outubro 2026',
            province: prov === 'Maputo Cidade' ? 'Cidade de Maputo' : (prov === 'Maputo Província' ? 'Província de Maputo' : prov),
            reportingUnit: row['Unidade/Serviço Reportante'] || 'Divisão de Cibersegurança e Tecnologia PRM',
            registrationDate: parseDate(row['Data do Registo']) || '2026-10-29',
            digitalDomain: row['Domínio Digital'] || 'Sistemas de informação',
            recordCategory: row['Categoria do Registo'] || 'Incidente',
            systemType: row['Tipo de Sistema/Activo'] || '',
            systemState: row['Estado Geral do Sistema'] || 'Operacional',
            serviceAvailability: Number(row['Disponibilidade do Serviço (%)']) || null,
            incidents: inc,
            previousIncidents: prevInc,
            variationPct: Number(row['Variação (%)']) || varPct,
            serviceImpact: row['Impacto no Serviço'] || 'Não avaliado',
            verificationStatus: row['Estado de Verificação'] || 'Não verificado',
            riskCategory: row['Categoria de Risco'] || 'Não avaliado',
            priority: row['Prioridade'] || 'Média',
            responseMeasure: row['Medida de Resposta'] || 'Não aplicável',
            responseStatus: row['Estado da Resposta'] || 'Pendente',
            technicalSupportNeed: row['Necessidade de Apoio Técnico'] || 'Por determinar',
            dataType: row['Tipo de Dados Envolvidos'] || 'Dados agregados',
            personalDataExists: row['Existência de Dados Pessoais?'] || 'Não',
            privacyAssessment: row['Avaliação de Impacto/Privacidade'] || 'Não necessária',
            aiUse: row['Uso de IA/Automação'] || 'Não aplicável',
            aiPurpose: row['Finalidade da IA/Automação'] || 'Não especificado',
            humanSupervision: row['Supervisão Humana'] || 'Não aplicável',
            assessmentResult: row['Resultado da Avaliação'] || '',
            biasRisk: row['Risco de Viés/Erro'] || 'Não aplicável',
            dataQuality: row['Qualidade dos Dados'] || 'Não avaliada',
            informationGaps: row['Lacunas de Informação'] || '',
            authorizedSource: row['Referência da Fonte Autorizada'] || '',
            analyticalConfidence: row['Grau de Confiança Analítica'] || 'Média',
            recommendation: row['Recomendação'] || '',
            status: row['Estado do Registo'] || 'Validado',
            validatedBy: row['Responsável pela Validação'] || 'Coordenador de TI e IA',
            nextReviewDate: parseDate(row['Data da Próxima Revisão']) || '',
            notes: row['Observações'] || '',
            simulated: true,
          },
          { upsert: true, new: true }
        )
        results.digital++
      }
      console.log(`✅ Módulo 4: ${results.digital} registos digitais ingeridos (37 campos).`)
    } catch (err) {
      console.error('❌ Erro ao ingerir Módulo 4:', err.message)
      results.errors.push(`Módulo 4: ${err.message}`)
    }
  }

  return results
}

// ─── HELPER ────────────────────────────────────────────────────
function excelSerialToDate(val) {
  if (!val) return ''
  if (typeof val === 'number') {
    return new Date(Math.round((val - 25569) * 86400 * 1000)).toISOString().split('T')[0]
  }
  return String(val)
}

// ─── UPLOAD INGESTION ────────────────────────────────────────────
export async function ingestUploadedExcel(bufferOrPath, moduleNumber) {
  let wb
  if (Buffer.isBuffer(bufferOrPath)) {
    wb = xlsx.read(bufferOrPath, { type: 'buffer' })
  } else {
    wb = xlsx.readFile(bufferOrPath)
  }

  const sheet = wb.Sheets[wb.SheetNames[0]]
  const matrix = xlsx.utils.sheet_to_json(sheet, { header: 1 })

  // Dynamic header detection (must have at least 4 distinct columns populated)
  let headerIndex = -1
  for (let r = 0; r < Math.min(matrix.length, 10); r++) {
    const row = matrix[r]
    if (!row || !Array.isArray(row)) continue
    const filledCells = row.filter(c => c !== undefined && c !== null && String(c).trim().length > 0)
    if (filledCells.length < 4) continue

    const text = row.map(c => String(c || '').toLowerCase()).join(' ')
    if (text.includes('província') || text.includes('provincia') || text.includes('id do registo') || text.includes('período')) {
      headerIndex = r
      break
    }
  }
  if (headerIndex === -1) headerIndex = 3

  const headers = (matrix[headerIndex] || []).map(h => h ? String(h).trim() : '')
  const dataRows = matrix.slice(headerIndex + 1).filter(r => r && r.length > 0 && r.some(c => c !== undefined && c !== null && c !== ''))

  const results = { count: 0, errors: [] }
  const mod = Number(moduleNumber)

  for (const [index, rowArr] of dataRows.entries()) {
    const row = {}
    headers.forEach((h, i) => { if (h) row[h] = rowArr[i] })

    try {
      if (mod === 1) {
        // ─── MODULE 1: STRATEGIC ───────────────────────────────
        const prov = String(row['Província'] || 'Nacional').trim()
        const code = row['ID do registo'] || `MOD1-UP-${String(index + 1).padStart(4, '0')}`
        await StrategicRecord.findOneAndUpdate(
          { code },
          {
            code,
            periodicity: 'Mensal',
            referencePeriod: `${row['Período de referência — início'] ? excelSerialToDate(row['Período de referência — início']) : '2026-10-01'} a ${row['Período de referência — fim'] ? excelSerialToDate(row['Período de referência — fim']) : '2026-10-31'}`,
            province: prov,
            district: String(row['Distrito / área agregada'] || 'Área provincial agregada'),
            collectionDate: excelSerialToDate(row['Data da recolha']) || '2026-10-31',
            reportingUnit: String(row['Unidade / serviço reportante'] || 'Unidade Provincial UTIP'),
            category: String(row['Tema estratégico principal'] || 'Segurança pública'),
            description: String(row['Descrição da situação (resumo agregado)'] || ''),
            trend: String(row['Tendência face ao período anterior'] || 'Estável'),
            timeHorizon: String(row['Horizonte temporal da avaliação'] || 'Curto prazo'),
            impactPotential: String(row['Impacto potencial'] || 'Moderado'),
            strategicRisks: String(row['Riscos estratégicos identificados (categorias)'] || ''),
            worseningFactors: String(row['Factores de agravamento'] || ''),
            mitigationFactors: String(row['Factores de mitigação / resiliência'] || ''),
            affectedSectors: String(row['Sectores potencialmente afectados'] || ''),
            changesFromPreviousPeriod: String(row['Mudanças observadas face ao período anterior'] || ''),
            likelyScenario: String(row['Cenário provável'] || ''),
            alternativeScenario: String(row['Cenário alternativo'] || ''),
            evidenceSources: String(row['Referência da fonte autorizada'] || ''),
            verificationStatus: String(row['Estado de verificação'] || 'Em análise'),
            sourceReliability: String(row['Confiabilidade da fonte'] || 'Média'),
            confidence: String(row['Confiança da análise'] || 'Média'),
            priority: String(row['Prioridade analítica'] || 'Prioritária'),
            informationGaps: String(row['Lacunas de informação'] || ''),
            recommendation: String(row['Recomendação / encaminhamento'] || ''),
            requiredProduct: String(row['Produto de inteligência pretendido'] || ''),
            status: String(row['Estado do registo'] || 'Em análise'),
            validatedBy: String(row['Responsável pela validação (função/unidade)'] || ''),
            nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
            notes: String(row['Observações não sensíveis'] || ''),
            imported: true,
          },
          { upsert: true, new: true }
        )
        results.count++

      } else if (mod === 2) {
        // ─── MODULE 2: CRIMINAL ───────────────────────────────
        const prov = String(row['Província'] || 'Nacional').trim()
        const code = row['ID do registo'] || `MOD2-UP-${String(index + 1).padStart(4, '0')}`
        const occ = Number(row['Ocorrências registadas no período']) || 0
        const prevOcc = Number(row['Ocorrências registadas no período anterior']) || 0
        const varPct = prevOcc > 0 ? Math.round(((occ - prevOcc) / prevOcc) * 100) : 0

        await CriminalRecord.findOneAndUpdate(
          { code },
          {
            code,
            periodicity: 'Mensal',
            referencePeriod: `${excelSerialToDate(row['Período de referência — início'])} a ${excelSerialToDate(row['Período de referência — fim'])}`,
            province: prov,
            district: String(row['Distrito / área agregada'] || 'Área provincial agregada'),
            collectionDate: excelSerialToDate(row['Data da recolha']) || '2026-10-31',
            responsibleUnit: String(row['Unidade / serviço reportante'] || ''),
            category: String(row['Categoria criminal agregada'] || 'Crimes contra o património'),
            subcategory: String(row['Subcategoria / descrição agregada'] || ''),
            occurrences: occ,
            previousOccurrences: prevOcc,
            variationPct: Number(row['Variação percentual (automática)']) || varPct,
            trend: String(row['Tendência observada'] || 'Estável'),
            recurrentPatterns: String(row['Padrão recorrente confirmado?'] || ''),
            patternDescription: String(row['Descrição do padrão agregado'] || ''),
            temporalDistribution: String(row['Distribuição temporal agregada'] || ''),
            geographicDistribution: String(row['Distribuição territorial agregada'] || ''),
            communityImpact: String(row['Impacto sobre a comunidade'] || 'Moderado'),
            damagesLosses: String(row['Danos / prejuízos agregados'] || ''),
            casesForwarded: Number(row['Casos encaminhados (contagem agregada)']) || 0,
            casesResolved: Number(row['Casos concluídos / resolvidos (contagem)']) || 0,
            alertsIssued: Number(row['Alertas analíticos emitidos (contagem)']) || 0,
            sourceReference: String(row['Referência da fonte autorizada'] || ''),
            verificationStatus: String(row['Estado de verificação'] || 'Em análise'),
            sourceReliability: String(row['Confiabilidade da fonte'] || 'Média'),
            analysisConfidence: String(row['Confiança da análise'] || 'Média'),
            analyticalPriority: String(row['Prioridade analítica'] || ''),
            informationGaps: String(row['Lacunas de informação'] || ''),
            recommendation: String(row['Recomendação / encaminhamento'] || ''),
            requiredProduct: String(row['Produto de inteligência pretendido'] || ''),
            status: String(row['Estado do registo'] || 'Em análise'),
            validatedBy: String(row['Responsável pela validação (função/unidade)'] || ''),
            nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
            notes: String(row['Observações não sensíveis'] || ''),
            imported: true,
          },
          { upsert: true, new: true }
        )
        results.count++

      } else if (mod === 3) {
        // ─── MODULE 3: OPERATIONAL ────────────────────────────
        const prov = String(row['Província'] || 'Nacional').trim()
        const code = row['ID do registo'] || `MOD3-UP-${String(index + 1).padStart(4, '0')}`
        const planned = Number(row['Actividades planeadas (número)']) || 0
        const realized = Number(row['Actividades realizadas (número)']) || 0
        const execRate = planned > 0 ? Number(((realized / planned) * 100).toFixed(1)) : Number(row['Taxa de execução (automática)']) || 0
        const occ = Number(row['Ocorrências operacionais registadas (contagem)']) || 0
        const prevOcc = Number(row['Ocorrências no período anterior']) || 0
        const varPct = prevOcc > 0 ? Number((((occ - prevOcc) / prevOcc) * 100).toFixed(1)) : 0

        await OperationalRecord.findOneAndUpdate(
          { code },
          {
            code,
            referencePeriod: `${excelSerialToDate(row['Período de referência — início'])} a ${excelSerialToDate(row['Período de referência — fim'])}`,
            province: prov,
            district: String(row['Distrito / área agregada'] || 'Área provincial agregada'),
            reportingUnit: String(row['Unidade / serviço reportante'] || ''),
            registrationDate: excelSerialToDate(row['Data da recolha']) || '2026-10-31',
            category: String(row['Categoria operacional'] || ''),
            activityType: String(row['Tipo de actividade (descrição geral)'] || ''),
            incidenceArea: String(row['Área de incidência geral'] || ''),
            plannedActivities: planned,
            realizedActivities: realized,
            executionRate: execRate,
            occurrences: occ,
            previousOccurrences: prevOcc,
            variationPct: varPct,
            trend: String(row['Tendência observada'] || 'Estável'),
            interinstitutionalCoordination: String(row['Coordenação interinstitucional'] || ''),
            availableResources: String(row['Disponibilidade geral de recursos'] || ''),
            constraints: String(row['Constrangimentos (categoria geral)'] || ''),
            serviceCommunityImpact: String(row['Impacto no serviço / comunidade'] || ''),
            priorityLevel: String(row['Prioridade operacional'] || ''),
            relevantAlertsSummary: String(row['Resumo de alertas / incidentes não sensível'] || ''),
            institutionalResponse: String(row['Encaminhamento / resposta institucional'] || ''),
            responseStatus: String(row['Estado da resposta'] || ''),
            authorizedSource: String(row['Referência da fonte autorizada'] || ''),
            verificationStatus: String(row['Estado de verificação'] || 'Em análise'),
            analyticalConfidence: String(row['Confiança da análise'] || 'Média'),
            informationGaps: String(row['Lacunas de informação'] || ''),
            requiredProduct: String(row['Produto de inteligência pretendido'] || ''),
            recommendation: String(row['Recomendação / encaminhamento'] || ''),
            status: String(row['Estado do registo'] || 'Em análise'),
            validatedBy: String(row['Responsável pela validação (função/unidade)'] || ''),
            nextReviewDate: excelSerialToDate(row['Data da próxima revisão']) || '',
            notes: String(row['Observações não sensíveis'] || ''),
            imported: true,
          },
          { upsert: true, new: true }
        )
        results.count++
      }
    } catch (err) {
      results.errors.push(`Row ${index + 2}: ${err.message}`)
    }
  }

  return results
}
