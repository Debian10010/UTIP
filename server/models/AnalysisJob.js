import mongoose from 'mongoose'

const AnalysisJobSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
    },
    triggeredByModule: {
      type: String,
      required: true,
      enum: ['strategic', 'criminal', 'operational', 'digital', 'system_seed', 'manual_request'],
    },
    recordId: {
      type: String,
    },
    action: {
      type: String,
      enum: ['CREATE', 'UPDATE', 'DELETE', 'RECALCULATE'],
      default: 'RECALCULATE',
    },
    status: {
      type: String,
      enum: ['PENDENTE', 'EM_PROCESSAMENTO', 'CONCLUIDO', 'FALHOU'],
      default: 'PENDENTE',
      index: true,
    },
    debounceWindowMs: {
      type: Number,
      default: 3000,
    },
    completedAt: {
      type: Date,
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('AnalysisJob', AnalysisJobSchema)
