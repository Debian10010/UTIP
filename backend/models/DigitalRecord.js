import mongoose from 'mongoose'

const DigitalRecordSchema = new mongoose.Schema(
  {
    // Campo 1 — ID do Registo
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    // Campo 2 — Período de Referência
    referencePeriod: {
      type: String,
      default: 'Outubro 2026',
    },
    // Campo 3 — Província
    province: {
      type: String,
      required: true,
      index: true,
    },
    // Campo 4 — Unidade/Serviço Reportante
    reportingUnit: {
      type: String,
      default: 'Divisão de Cibersegurança e Tecnologia PRM',
    },
    // Campo 5 — Data do Registo
    registrationDate: {
      type: String,
      default: '',
    },
    // Campo 6 — Domínio Digital
    digitalDomain: {
      type: String,
      default: 'Sistemas de informação',
      index: true,
    },
    // Campo 7 — Categoria do Registo
    recordCategory: {
      type: String,
      default: 'Incidente',
      index: true,
    },
    // Campo 8 — Tipo de Sistema/Activo
    systemType: {
      type: String,
      default: '',
    },
    // Campo 9 — Estado Geral do Sistema
    systemState: {
      type: String,
      enum: ['Operacional', 'Degradado', 'Indisponível', 'Em manutenção', 'Não avaliado', 'Não aplicável'],
      default: 'Operacional',
      index: true,
    },
    // Campo 10 — Disponibilidade do Serviço (%)
    serviceAvailability: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    // Campo 11 — N.º de Incidentes Digitais Registados
    incidents: {
      type: Number,
      default: 0,
    },
    // Campo 12 — N.º de Incidentes no Período Anterior
    previousIncidents: {
      type: Number,
      default: 0,
    },
    // Campo 13 — Variação (%)
    variationPct: {
      type: Number,
      default: 0,
    },
    // Campo 14 — Impacto no Serviço
    serviceImpact: {
      type: String,
      enum: ['Baixo', 'Moderado', 'Elevado', 'Crítico', 'Não avaliado'],
      default: 'Não avaliado',
    },
    // Campo 15 — Estado de Verificação
    verificationStatus: {
      type: String,
      enum: ['Não verificado', 'Em verificação', 'Verificado', 'Inconclusivo'],
      default: 'Não verificado',
    },
    // Campo 16 — Categoria de Risco
    riskCategory: {
      type: String,
      enum: ['Baixo', 'Moderado', 'Elevado', 'Crítico', 'Não avaliado'],
      default: 'Não avaliado',
    },
    // Campo 17 — Prioridade
    priority: {
      type: String,
      enum: ['Crítica', 'Alta', 'Média', 'Baixa'],
      default: 'Média',
      index: true,
    },
    // Campo 18 — Medida de Resposta
    responseMeasure: {
      type: String,
      default: 'Não aplicável',
    },
    // Campo 19 — Estado da Resposta
    responseStatus: {
      type: String,
      enum: ['Pendente', 'Em tratamento', 'Encaminhada', 'Concluída', 'Sem resposta registada', 'Não aplicável'],
      default: 'Pendente',
    },
    // Campo 20 — Necessidade de Apoio Técnico
    technicalSupportNeed: {
      type: String,
      enum: ['Sim', 'Não', 'Por determinar'],
      default: 'Por determinar',
    },
    // Campo 21 — Tipo de Dados Envolvidos
    dataType: {
      type: String,
      default: 'Dados agregados',
    },
    // Campo 22 — Existência de Dados Pessoais?
    personalDataExists: {
      type: String,
      enum: ['Sim', 'Não', 'Por determinar'],
      default: 'Não',
    },
    // Campo 23 — Avaliação de Impacto/Privacidade
    privacyAssessment: {
      type: String,
      enum: ['Concluída', 'Pendente', 'Não necessária', 'A avaliar'],
      default: 'Não necessária',
    },
    // Campo 24 — Uso de IA/Automação
    aiUse: {
      type: String,
      enum: ['Sim', 'Não', 'Em avaliação', 'Não aplicável'],
      default: 'Não aplicável',
    },
    // Campo 25 — Finalidade da IA/Automação
    aiPurpose: {
      type: String,
      default: 'Não especificado',
    },
    // Campo 26 — Supervisão Humana
    humanSupervision: {
      type: String,
      enum: ['Obrigatória e documentada', 'Parcial', 'Não confirmada', 'Não aplicável'],
      default: 'Não aplicável',
    },
    // Campo 27 — Resultado da Avaliação
    assessmentResult: {
      type: String,
      default: '',
    },
    // Campo 28 — Risco de Viés/Erro
    biasRisk: {
      type: String,
      enum: ['Identificado', 'Não identificado', 'Por avaliar', 'Não aplicável'],
      default: 'Não aplicável',
    },
    // Campo 29 — Qualidade dos Dados
    dataQuality: {
      type: String,
      enum: ['Boa', 'Suficiente', 'Limitada', 'Não avaliada'],
      default: 'Não avaliada',
    },
    // Campo 30 — Lacunas de Informação
    informationGaps: {
      type: String,
      default: '',
    },
    // Campo 31 — Referência da Fonte Autorizada
    authorizedSource: {
      type: String,
      default: '',
    },
    // Campo 32 — Grau de Confiança Analítica
    analyticalConfidence: {
      type: String,
      default: 'Média',
    },
    // Campo 33 — Recomendação
    recommendation: {
      type: String,
      default: '',
    },
    // Campo 34 — Estado do Registo
    status: {
      type: String,
      enum: ['Rascunho', 'Submetido', 'Em validação', 'Validado', 'Devolvido para correcção'],
      default: 'Validado',
      index: true,
    },
    // Campo 35 — Responsável pela Validação
    validatedBy: {
      type: String,
      default: 'Coordenador de TI e IA',
    },
    // Campo 36 — Data da Próxima Revisão
    nextReviewDate: {
      type: String,
      default: '',
    },
    // Campo 37 — Observações
    notes: {
      type: String,
      default: '',
    },
    simulated: {
      type: Boolean,
      default: true,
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
