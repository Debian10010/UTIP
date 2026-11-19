import mongoose from 'mongoose'

const AIAnalysisSchema = new mongoose.Schema(
  {
    version: {
      type: String,
      default: 'v2.0-UTIP-AI-INTEGRATED',
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    referencePeriod: {
      type: String,
      default: '2026-09',
    },
    overallRiskScore: {
      type: Number,
      default: 68.4,
    },
    overallRiskLevel: {
      type: String,
      enum: ['Baixo', 'Moderado', 'Elevado', 'Crítico'],
      default: 'Elevado',
    },
    summaryText: {
      type: String,
      required: true,
    },
    highRiskProvinces: [
      {
        name: String,
        score: Number,
        level: String,
        dominantCrime: String,
        occurrences: Number,
        policeDeficitPct: Number,
        interventionPriority: String,
      },
    ],
    crimeRankings: [
      {
        category: String,
        occurrences: Number,
        sharePct: Number,
        trend: String,
        color: String,
      },
    ],
    operationalDeficits: [
      {
        province: String,
        demandScore: Number,
        responseCapacity: Number,
        deficitPct: Number,
        urgency: String,
      },
    ],
    predictivePolicingGuidelines: [
      {
        type: mongoose.Schema.Types.Mixed,
      },
    ],
    prospectiveScenarios: [
      {
        type: mongoose.Schema.Types.Mixed,
      },
    ],
    // 4 Capacidades Distintas da IA (Prompt Secção 4)
    analyticalPatterns: {
      type: mongoose.Schema.Types.Mixed,
    },
    comparativeAnalysis: {
      type: mongoose.Schema.Types.Mixed,
    },
    executiveSynthesis: {
      type: mongoose.Schema.Types.Mixed,
    },
    inputMetrics: {
      strategicCount: Number,
      criminalCount: Number,
      operationalCount: Number,
      digitalCount: Number,
      totalOccurrences: Number,
      totalOperations: Number,
    },
    provider: {
      type: String,
      enum: [
        'local_statistical_engine',
        'gemini_api_hybrid',
        'utip_four_pillar_ai_engine',
        'claude_ai_engine',
      ],
      default: 'utip_four_pillar_ai_engine',
    },
    rawAiOutput: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('AIAnalysis', AIAnalysisSchema)
