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
      enum: [
        'alerta_critico',
        'inteligencia_estrategica',
        'deficit_operacional',
        'ciberseguranca',
        'sistema',
        'qualidade_dados',
        'aumento_estatistico',
        'lacuna_critica',
      ],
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
      default: 'Apreciação institucional',
    },
    targetRoles: [
      {
        type: String,
      },
    ],
    // Controlo e Validação Humana Institucional (Requisito Secção 8)
    validationStatus: {
      type: String,
      enum: ['Pendente', 'Homologado', 'Rejeitado', 'Arquivado'],
      default: 'Pendente',
    },
    validatedBy: {
      type: String,
      default: '',
    },
    validatedAt: {
      type: Date,
    },
    sourceType: {
      type: String,
      default: 'Motor de IA Analítica UTIP',
    },
    evidenceIndicators: [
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
