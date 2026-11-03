import mongoose from 'mongoose'

const StrategicRecordSchema = new mongoose.Schema(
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
      default: 'Comando Provincial PRM',
    },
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
      enum: ['Melhoria', 'Estável', 'Agravamento', 'Situação mista', 'Sem dados'],
      default: 'Estável',
    },
    timeHorizon: {
      type: String,
      default: 'Médio Prazo (3-6 meses)',
    },
    impactPotential: {
      type: String,
      enum: ['Crítico', 'Alto', 'Curto prazo', 'Imediato', 'Não avaliado'],
      default: 'Alto',
    },
    strategicRisks: {
      type: String,
    },
    worseningFactors: {
      type: String,
    },
    mitigationFactors: {
      type: String,
    },
    affectedSectors: {
      type: String,
    },
    confidence: {
      type: String,
      enum: ['Muito Alta', 'Alta', 'Média', 'Baixa'],
      default: 'Alta',
    },
    priority: {
      type: String,
      enum: ['Crítica', 'Alta', 'Média', 'Baixa'],
      default: 'Alta',
    },
    likelyScenario: {
      type: String,
    },
    alternativeScenario: {
      type: String,
    },
    recommendation: {
      type: String,
    },
    requiredProduct: {
      type: String,
      default: 'Nota de Informação Estratégica',
    },
    status: {
      type: String,
      enum: ['Rascunho', 'Submetido', 'Em validação', 'Validado', 'Devolvido para correcção', 'Arquivado'],
      default: 'Validado',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Comandante UTIP',
    },
    nextReviewDate: {
      type: String,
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

export default mongoose.model('StrategicRecord', StrategicRecordSchema)
