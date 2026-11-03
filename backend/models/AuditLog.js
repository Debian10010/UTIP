import mongoose from 'mongoose'

const AuditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    username: {
      type: String,
      default: 'sistema.auto',
    },
    userRole: {
      type: String,
      default: 'sistema',
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    module: {
      type: String,
      required: true,
      index: true,
    },
    targetId: {
      type: String,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },
    status: {
      type: String,
      enum: ['SUCESSO', 'AVISO', 'ERRO'],
      default: 'SUCESSO',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('AuditLog', AuditLogSchema)
