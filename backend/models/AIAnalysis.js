import mongoose from 'mongoose'

const AIAnalysisSchema = new mongoose.Schema(
  {
    version: {
      type: String,
      default: 'v1.0-MERN-PROD',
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
        title: String,
        province: String,
        predictedCrime: String,
        preventiveAction: String,
        confidencePct: Number,
        urgency: String,
      },
    ],
    prospectiveScenarios: [
      {
        name: String,
        probabilityPct: Number,
        horizon: String,
        description: String,
        triggers: [String],
        impactArea: String,
      },
    ],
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
      enum: ['local_statistical_engine', 'gemini_api_hybrid'],
      default: 'local_statistical_engine',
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
