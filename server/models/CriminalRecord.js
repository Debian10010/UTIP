import mongoose from 'mongoose'

const CriminalRecordSchema = new mongoose.Schema(
  {
    // Grupo A — Identificação e localização
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    periodicity: {
      type: String,
      enum: ['Diário', 'Semanal', 'Mensal', 'Trimestral'],
      default: 'Mensal',
    },
    referencePeriod: {
      type: String,
      default: 'Outubro 2026',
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
    responsibleUnit: {
      type: String,
      default: 'Unidade Provincial de Inteligência Criminal',
    },

    // Grupo B — Caracterização criminal
    category: {
      type: String,
      required: true,
      index: true,
    },
    subcategory: {
      type: String,
      default: '',
    },
    occurrences: {
      type: Number,
      required: true,
      default: 0,
    },
    previousOccurrences: {
      type: Number,
      default: 0,
    },
    variationPct: {
      type: Number,
      default: 0,
    },
    trend: {
      type: String,
      enum: [
        'Aumentou',
        'Estável',
        'Diminuiu',
        'Mista',
        'Sem dados suficientes',
        'Agravamento',
        'Redução',
      ],
      default: 'Estável',
    },

    // Grupo C — Padrões criminais
    verificationStatus: {
      type: String,
      enum: ['Pendente', 'Em análise', 'Verificado'],
      default: 'Em análise',
    },
    recurrentPatterns: {
      type: String,
      enum: ['Sim', 'Não', 'Em confirmação', 'Por determinar'],
      default: 'Por determinar',
    },
    patternDescription: {
      type: String,
      default: '',
    },
    temporalDistribution: {
      type: String,
      default: 'Distribuição mensal agregada',
    },
    geographicDistribution: {
      type: String,
      default: 'Área provincial agregada',
    },

    // Grupo D — Impacto e resultados
    communityImpact: {
      type: String,
      enum: ['Baixo', 'Moderado', 'Alto', 'Crítico', 'Não avaliado'],
      default: 'Moderado',
    },
    damagesLosses: {
      type: String,
      default: 'Não quantificado',
    },
    casesForwarded: {
      type: Number,
      default: 0,
    },
    casesResolved: {
      type: Number,
      default: 0,
    },
    alertsIssued: {
      type: Number,
      default: 0,
    },

    // Grupo E — Fontes e análise
    sourceReference: {
      type: String,
      default: 'Fonte institucional autorizada',
    },
    sourceReliability: {
      type: String,
      enum: ['Baixa', 'Média', 'Alta', 'Não avaliada'],
      default: 'Média',
    },
    analysisConfidence: {
      type: String,
      enum: ['Baixa', 'Média', 'Alta', 'Não avaliada'],
      default: 'Média',
    },
    informationGaps: {
      type: String,
      default: '',
    },
    analyticalPriority: {
      type: String,
      enum: ['Rotina', 'Prioritária', 'Urgente'],
      default: 'Prioritária',
    },
    requiredProduct: {
      type: String,
      default: 'Relatório estatístico',
    },
    recommendation: {
      type: String,
      default: '',
    },

    // Grupo F — Controlo e acompanhamento
    status: {
      type: String,
      enum: ['Pendente', 'Em análise', 'Validado', 'Rejeitado'],
      default: 'Em análise',
      index: true,
    },
    validatedBy: {
      type: String,
      default: 'Chefe de Secção Criminal UTIP',
    },
    nextReviewDate: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },

    // Controlo de sistema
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
