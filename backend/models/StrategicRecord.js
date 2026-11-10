import mongoose from 'mongoose'

// Módulo 1 – Inteligência Estratégica
// Schema baseado nos 29 campos do Questionário Oficial UTIP
const StrategicRecordSchema = new mongoose.Schema(
  {
    // Grupo A – Identificação e localização
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    periodicity: {
      type: String,
      default: 'Mensal',
    },
    referencePeriod: {
      type: String,
      default: 'Outubro 2026',
      index: true,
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
    collectionDate: {
      type: String,
      required: true,
    },
    reportingUnit: {
      type: String,
      default: 'Unidade Provincial UTIP',
    },

    // Grupo B – Situação estratégica
    category: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    trend: {
      type: String,
      default: 'Estável',
      index: true,
    },
    timeHorizon: {
      type: String,
      default: 'Curto prazo',
    },
    impactPotential: {
      type: String,
      default: 'Moderado',
      index: true,
    },

    // Grupo C – Análise de riscos
    strategicRisks: {
      type: mongoose.Schema.Types.Mixed,
      default: 1,
    },
    worseningFactors: {
      type: String,
      default: '',
    },
    mitigationFactors: {
      type: String,
      default: '',
    },
    affectedSectors: {
      type: String,
      default: '',
    },
    changesFromPreviousPeriod: {
      type: String,
      default: '',
    },

    // Grupo D – Evidências e credibilidade
    evidenceSources: {
      type: String,
      default: '',
    },
    verificationStatus: {
      type: String,
      default: 'Em análise',
      index: true,
    },
    confidence: {
      type: String,
      default: 'Média',
    },

    // Grupo E – Planeamento e recomendações
    priority: {
      type: String,
      default: 'Normal',
      index: true,
    },
    likelyScenario: {
      type: String,
      default: '',
    },
    alternativeScenario: {
      type: String,
      default: '',
    },
    informationGaps: {
      type: String,
      default: '',
    },
    recommendation: {
      type: String,
      default: '',
    },
    requiredProduct: {
      type: String,
      default: 'Relatório de situação estratégica',
    },

    // Grupo F – Controlo e acompanhamento
    status: {
      type: String,
      default: 'Em análise',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Comandante UTIP',
    },
    nextReviewDate: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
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

export default mongoose.model('StrategicRecord', StrategicRecordSchema)
