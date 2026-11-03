import mongoose from 'mongoose'

const RiskAssessmentSchema = new mongoose.Schema(
  {
    province: {
      type: String,
      required: true,
      index: true,
    },
    compositeRiskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    classification: {
      type: String,
      enum: ['Baixo', 'Moderado', 'Elevado', 'Crítico'],
      required: true,
    },
    indicators: {
      violentCrimeIncidence: Number,
      organizedCrimeActivity: Number,
      borderVulnerability: Number,
      criticalInfrastructureExposure: Number,
      socialStabilityIndex: Number,
      policeInterventionDeficit: Number,
    },
    dominantThreats: [String],
    recommendedTacticalFocus: String,
    period: {
      type: String,
      default: '2026-09',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('RiskAssessment', RiskAssessmentSchema)
