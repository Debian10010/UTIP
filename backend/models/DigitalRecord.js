import mongoose from 'mongoose'

// Módulo 4 – Inteligência Digital, Dados e IA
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
      default: 'Outubro 2026',
    },
    province: {
      type: String,
      default: 'Maputo Cidade',
      index: true,
    },
    reportingUnit: {
      type: String,
      default: 'Divisão de Cibersegurança e Tecnologia PRM',
    },
    registrationDate: {
      type: String,
      default: '',
    },
    digitalDomain: {
      type: String,
      default: 'Sistemas de informação',
      index: true,
    },
    recordCategory: {
      type: String,
      default: 'Incidente',
      index: true,
    },
    systemType: {
      type: String,
      default: '',
    },
    systemState: {
      type: String,
      default: 'Operacional',
      index: true,
    },
    serviceAvailability: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    incidents: {
      type: Number,
      default: 0,
    },
    previousIncidents: {
      type: Number,
      default: 0,
    },
    variationPct: {
      type: Number,
      default: 0,
    },
    serviceImpact: {
      type: String,
      default: 'Não avaliado',
    },
    verificationStatus: {
      type: String,
      default: 'Não verificado',
    },
    riskCategory: {
      type: String,
      default: 'Não avaliado',
    },
    priority: {
      type: String,
      default: 'Média',
      index: true,
    },
    responseMeasure: {
      type: String,
      default: 'Não aplicável',
    },
    responseStatus: {
      type: String,
      default: 'Pendente',
    },
    technicalSupportNeed: {
      type: String,
      default: 'Por determinar',
    },
    dataType: {
      type: String,
      default: 'Dados agregados',
    },
    personalDataExists: {
      type: String,
      default: 'Não',
    },
    privacyAssessment: {
      type: String,
      default: 'Não necessária',
    },
    aiUse: {
      type: String,
      default: 'Não aplicável',
    },
    aiPurpose: {
      type: String,
      default: 'Não especificado',
    },
    humanSupervision: {
      type: String,
      default: 'Não aplicável',
    },
    assessmentResult: {
      type: String,
      default: '',
    },
    biasRisk: {
      type: String,
      default: 'Não aplicável',
    },
    dataQuality: {
      type: String,
      default: 'Não avaliada',
    },
    informationGaps: {
      type: String,
      default: '',
    },
    authorizedSource: {
      type: String,
      default: '',
    },
    analyticalConfidence: {
      type: String,
      default: 'Média',
    },
    recommendation: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      default: 'Validado',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Coordenador de TI e IA',
    },
    nextReviewDate: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    simulated: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('DigitalRecord', DigitalRecordSchema)
