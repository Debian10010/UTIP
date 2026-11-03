import mongoose from 'mongoose'

const OperationalRecordSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
    },
    unit: {
      type: String,
      default: 'Comando de Operações PRM',
    },
    activityType: {
      type: String,
      required: true,
      index: true,
    },
    executionState: {
      type: String,
      enum: ['Planeada', 'Realizada', 'Em curso', 'Não iniciada'],
      default: 'Realizada',
      index: true,
    },
    plannedDate: {
      type: String,
    },
    completionPct: {
      type: Number,
      default: 100,
    },
    deployedPersonnel: {
      type: Number,
      default: 0,
    },
    vehiclesUsed: {
      type: Number,
      default: 0,
    },
    criticalIncidents: {
      type: Number,
      default: 0,
    },
    territorialCoveragePct: {
      type: Number,
      default: 85,
    },
    resultsSummary: {
      type: String,
    },
    logisticalConstraints: {
      type: String,
    },
    jointOperation: {
      type: Boolean,
      default: false,
    },
    jointEntities: {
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
      default: 'Comandante de Operações',
    },
    responsible: {
      type: String,
      default: 'Chefe de Operações',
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

export default mongoose.model('OperationalRecord', OperationalRecordSchema)
