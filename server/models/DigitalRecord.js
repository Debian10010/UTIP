import mongoose from 'mongoose'

const DigitalRecordSchema = new mongoose.Schema(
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
    reportingUnit: {
      type: String,
      default: 'Divisão de Cibersegurança e Tecnologia PRM',
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    system: {
      type: String,
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['Crítica', 'Alta', 'Média', 'Baixa'],
      default: 'Média',
      index: true,
    },
    status: {
      type: String,
      enum: ['Rascunho', 'Submetido', 'Em validação', 'Validado', 'Devolvido para correcção', 'Arquivado'],
      default: 'Validado',
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    affectedUsersOrDevices: {
      type: Number,
      default: 1,
    },
    resolutionTimeHours: {
      type: Number,
      default: 4,
    },
    mitigationActions: {
      type: String,
    },
    aiModelStatus: {
      type: String,
      enum: ['Operacional', 'Degradação Ligeira', 'Em Recalibração', 'Falha'],
      default: 'Operacional',
    },
    modelAccuracyPct: {
      type: Number,
      default: 94.2,
    },
    validatedBy: {
      type: String,
      default: 'Coordenador de TI e IA',
    },
    responsible: {
      type: String,
      default: 'Eng. de Sistemas UTIP',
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

export default mongoose.model('DigitalRecord', DigitalRecordSchema)
