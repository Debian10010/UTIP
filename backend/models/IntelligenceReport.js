import mongoose from 'mongoose'

const IntelligenceReportSchema = new mongoose.Schema(
  {
    reportCode: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      default: 'RELATÓRIO OFICIAL DE APOIO À DECISÃO POLICIAL — 18 SECÇÕES OBRIGATÓRIAS',
    },
    period: {
      type: String,
      default: '2026-09',
    },
    classification: {
      type: String,
      default: 'RESERVADO / USO INTERNO POLICIAL',
    },
    issuingEntity: {
      type: String,
      default: 'POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE — UNIDADE TÉCNICA DE INTELIGÊNCIA POLICIAL (UTIP)',
    },
    sections: [
      {
        sectionNumber: Number,
        title: String,
        content: String,
        dataPoints: [String],
        status: {
          type: String,
          default: 'Homologado',
        },
      },
    ],
    generatedByAI: {
      type: Boolean,
      default: true,
    },
    pdfExportUrl: {
      type: String,
    },
    excelExportUrl: {
      type: String,
    },
    validatedBy: {
      type: String,
      default: 'Direcção Nacional da PRM / Comandante UTIP',
    },
    status: {
      type: String,
      enum: ['Rascunho', 'Validado', 'Homologado', 'Distribuído'],
      default: 'Homologado',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('IntelligenceReport', IntelligenceReportSchema)
