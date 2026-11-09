import mongoose from 'mongoose'

const OperationalRecordSchema = new mongoose.Schema(
  {
    // Grupo A — Identificação
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    referencePeriod: {
      type: String,
      default: 'Outubro 2026',
    },
    province: {
      type: String,
      required: true,
      index: true,
    },
    district: {
      type: String,
      default: 'Área provincial agregada',
    },
    reportingUnit: {
      type: String,
      default: 'Unidade Provincial de Inteligência Operacional',
    },
    registrationDate: {
      type: String,
      required: true,
    },

    // Grupo B — Actividades e execução
    category: {
      type: String,
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      default: '',
    },
    incidenceArea: {
      type: String,
      enum: ['Urbana', 'Periurbana', 'Rural', 'Mista', 'Não especificada'],
      default: 'Urbana',
    },
    plannedActivities: {
      type: Number,
      default: 0,
    },
    realizedActivities: {
      type: Number,
      default: 0,
    },
    executionRate: {
      type: Number,
      default: 0,
    },

    // Grupo C — Ocorrências e tendências
    occurrences: {
      type: Number,
      default: 0,
    },
    previousOccurrences: {
      type: Number,
      default: 0,
    },
    variationPct: {
      type: Number,
      default: 0,
    },
    trend: {
      type: String,
      enum: ['Agravamento', 'Estável', 'Redução', 'Crescente', 'Decrescente', 'Não aplicável'],
      default: 'Estável',
    },
    verificationStatus: {
      type: String,
      enum: ['Não verificado', 'Em verificação', 'Verificado', 'Inconclusivo'],
      default: 'Verificado',
    },

    // Grupo D — Coordenação e recursos
    interinstitutionalCoordination: {
      type: String,
      default: 'Adequados',
    },
    availableResources: {
      type: String,
      enum: ['Adequados', 'Parcialmente adequados', 'Insuficientes', 'Não avaliados'],
      default: 'Adequados',
    },
    constraints: {
      type: String,
      default: 'Sem constrangimento reportado',
    },

    // Grupo E — Impacto e resposta institucional
    serviceCommunityImpact: {
      type: String,
      enum: ['Sem impacto identificado', 'Baixo', 'Moderado', 'Elevado', 'Não avaliado'],
      default: 'Moderado',
    },
    priorityLevel: {
      type: String,
      enum: ['Crítica', 'Alta', 'Média', 'Baixa'],
      default: 'Média',
      index: true,
    },
    relevantAlertsSummary: {
      type: String,
      default: '',
    },
    institutionalResponse: {
      type: String,
      default: '',
    },
    responseStatus: {
      type: String,
      enum: ['Pendente', 'Em tratamento', 'Encaminhada', 'Concluída', 'Sem resposta registada', 'Não aplicável'],
      default: 'Em tratamento',
    },

    // Grupo F — Fontes, análise e controlo
    authorizedSource: {
      type: String,
      default: 'Comando Provincial PRM',
    },
    analyticalConfidence: {
      type: String,
      default: 'Alta',
    },
    informationGaps: {
      type: String,
      default: '',
    },
    requiredProduct: {
      type: String,
      default: 'Relatório de desempenho',
    },
    recommendation: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Rascunho', 'Submetido', 'Em validação', 'Validado', 'Devolvido para correcção'],
      default: 'Em validação',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Comandante de Operações UTIP',
    },
    nextReviewDate: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },

    // Controlo de sistema
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    simulated: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('OperationalRecord', OperationalRecordSchema)
