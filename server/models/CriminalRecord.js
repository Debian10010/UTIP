import mongoose from 'mongoose'

const CriminalRecordSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    referencePeriod: {
      type: String,
      default: '2026-09',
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
    },
    reportingUnit: {
      type: String,
      default: 'Departamento de Investigação Criminal PRM',
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    subcategory: {
      type: String,
    },
    occurrences: {
      type: Number,
      required: true,
      default: 0,
    },
    previousPeriodOccurrences: {
      type: Number,
      default: 0,
    },
    variationPct: {
      type: Number,
      default: 0,
    },
    trend: {
      type: String,
      enum: ['Aumento', 'Estável', 'Redução', 'Flutuação sazonal'],
      default: 'Estável',
    },
    verificationState: {
      type: String,
      default: 'Confirmado por autos e relatórios oficiais',
    },
    recurringPatterns: {
      type: String,
    },
    patternDescription: {
      type: String,
    },
    temporalDistribution: {
      type: String,
    },
    geographicalDistribution: {
      type: String,
    },
    communityImpact: {
      type: String,
      enum: ['Muito Alto', 'Alto', 'Moderado', 'Baixo'],
      default: 'Alto',
    },
    lossesOrDamages: {
      type: String,
    },
    forwardedToInvestigation: {
      type: Number,
      default: 0,
    },
    resolvedCases: {
      type: Number,
      default: 0,
    },
    analyticalAlertsIssued: {
      type: Number,
      default: 0,
    },
    priority: {
      type: String,
      enum: ['Crítica', 'Alta', 'Média', 'Baixa'],
      default: 'Alta',
    },
    recommendation: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Rascunho', 'Submetido', 'Em validação', 'Validado', 'Devolvido para correcção', 'Arquivado'],
      default: 'Validado',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Chefe de Secção Criminal UTIP',
    },
    notes: {
      type: String,
    },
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

export default mongoose.model('CriminalRecord', CriminalRecordSchema)
