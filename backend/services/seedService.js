// UTIP — Seed de Inicialização Mínima Institucional
// Regra do Utilizador: Sem dados simulados/mockados — apenas 2 registos de teste e utilizadores essenciais.

import User from '../models/User.js'
import StrategicRecord from '../models/StrategicRecord.js'
import OperationalRecord from '../models/OperationalRecord.js'

export async function seedInitialData() {
  // 1. Utilizadores Institucionais Essenciais (se ainda não existirem)
  const userCount = await User.countDocuments()
  if (userCount === 0) {
    const defaultUsers = [
      {
        username: 'admin.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Comandante UTIP',
        role: 'admin',
        roleTitle: 'Administrador de Sistema',
        department: 'Comando Geral da Polícia',
        permissions: ['all', 'manage_users', 'governance', 'export', 'validate', 'edit', 'delete'],
      },
      {
        username: 'analista.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Analista de Operações',
        role: 'analista',
        roleTitle: 'Analista de Informações',
        department: 'Sala de Análise e Cenários',
        permissions: ['view', 'create', 'edit_own', 'export_reports'],
      },
    ]

    for (const u of defaultUsers) {
      await User.create(u)
    }
    console.log(`✅ ${defaultUsers.length} utilizadores essenciais configurados no MongoDB Atlas.`)
  }

  // 2. Apenas 2 Registos de Teste Iniciais no Total (1 Estratégico + 1 Operacional)
  const stratCount = await StrategicRecord.countDocuments()
  if (stratCount === 0) {
    await StrategicRecord.create({
      code: 'EST-2026-TESTE-01',
      referencePeriod: 'Outubro 2026',
      province: 'Sofala',
      district: 'Área provincial agregada',
      collectionDate: '2026-10-15',
      reportingUnit: 'Secção Provincial de Informação e Estratégia',
      category: 'Segurança e estabilidade pública',
      description: 'Avaliação preliminar da circulação de bens e fluxo rodoviário no corredor estratégico da Beira.',
      trend: 'Estável',
      timeHorizon: 'Curto prazo',
      impactPotential: 'Moderado',
      strategicRisks: 1,
      worseningFactors: 'Nenhum fator crítico imediato',
      mitigationFactors: 'Presença e patrulhamento de eixos rodoviários',
      affectedSectors: 'Transportes e Logística',
      changesFromPreviousPeriod: 'Estabilidade mantida',
      evidenceSources: 'Relatório Oficial de Comando Provincial',
      verificationStatus: 'Verificado',
      confidence: 'Alta',
      informationGaps: 'Sem lacunas assinaladas',
      strategicPriority: 'Média',
      recommendedActions: 'Manter a coordenação regular com as unidades territoriais.',
      responsibleValidator: 'Comandante Provincial',
      validationNotes: 'Registo de teste inicial homologado no MongoDB Atlas.',
      status: 'Validado',
    })
    console.log('✅ Registo de Teste 1 (Estratégico) inserido no MongoDB Atlas.')
  }

  const opCount = await OperationalRecord.countDocuments()
  if (opCount === 0) {
    await OperationalRecord.create({
      code: 'OP-2026-TESTE-02',
      referencePeriod: 'Outubro 2026',
      province: 'Maputo Província',
      district: 'Área provincial agregada',
      collectionDate: '2026-10-20',
      reportingUnit: 'Comando Distrital de Operações',
      registrationDate: '2026-10-20',
      category: 'Planeamento e coordenação',
      activityType: 'Coordenação com estruturas comunitárias',
      incidenceArea: 'Urbana',
      plannedActivities: 10,
      realizedActivities: 9,
      executionRate: 90,
      operationalOccurrences: 4,
      previousOccurrences: 5,
      variationPct: -20,
      trend: 'Decrescente',
      verificationStatus: 'Verificado',
      interinstitutionalCoordination: 'Articulação regular com a liderança comunitária local.',
      resourcesAvailable: 'Adequado',
      constraints: 'Sem constrangimentos operacionais impeditivos.',
      impact: 'Redução de pequenos delitos e aumento da confiança comunitária.',
      priorityLevel: 'Média',
      relevantIncidentsSummary: 'Atividades decorreram em conformidade com o plano.',
      institutionalResponse: 'Patrulhamento preventivo e reforço do diálogo comunitário.',
      responseStatus: 'Concluída',
      authorizedSourceRef: 'Ordem de Serviço Distrital N.º 44/2026',
      analyticalConfidence: 'Elevada',
      intelligenceProduct: 'Relatório de Situação Operacional',
      proposedMeasure: 'Preservar a calendarização dos encontros comunitários no próximo mês.',
      status: 'Validado',
      validatorName: 'Director de Operações Distrital',
      observations: 'Segundo registo de teste inicial no MongoDB Atlas.',
    })
    console.log('✅ Registo de Teste 2 (Operacional) inserido no MongoDB Atlas.')
  }
}
