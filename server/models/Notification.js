import mongoose from 'mongoose'

const NotificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['alerta_critico', 'inteligencia_estrategica', 'deficit_operacional', 'ciberseguranca', 'sistema'],
      default: 'alerta_critico',
    },
    severity: {
      type: String,
      enum: ['critica', 'alta', 'media', 'informativa'],
      default: 'alta',
    },
    province: {
      type: String,
      default: 'Nacional',
    },
    module: {
      type: String,
      enum: ['strategic', 'criminal', 'operational', 'digital', 'ai'],
      default: 'ai',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    actionRequired: {
      type: String,
    },
    targetRoles: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('Notification', NotificationSchema)
