import mongoose from 'mongoose'

// Módulo 3 – Inteligência Operacional e Territorial
const OperationalRecordSchema = new mongoose.Schema(
  {
    // Grupo A – Identificação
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
      default: () => new Date().toISOString().slice(0, 10),
    },
    collectionDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },

    // Grupo B – Actividades e execução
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

    // Grupo C – Ocorrências e tendências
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
      default: 'Estável',
    },
    verificationStatus: {
      type: String,
      default: 'Verificado',
    },

    // Grupo D – Coordenação e recursos
    interinstitutionalCoordination: {
      type: String,
      default: 'Adequados',
    },
    availableResources: {
      type: String,
      default: 'Adequados',
    },
    constraints: {
      type: String,
      default: 'Sem constrangimento reportado',
    },

    // Grupo E – Impacto e resposta institucional
    serviceCommunityImpact: {
      type: String,
      default: 'Moderado',
    },
    priorityLevel: {
      type: String,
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
      default: 'Em tratamento',
    },

    // Grupo F – Fontes, análise e controlo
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
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('OperationalRecord', OperationalRecordSchema)
