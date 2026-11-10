import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, AlertCircle, Send } from 'lucide-react'
import {
  PROVINCES,
  MODULES,
  VALIDATION_STATES,
  CONFIDENCE_LEVELS,
  TREND_OPTIONS,
  PRIORITY_OPTIONS,
  STRATEGIC_CATEGORIES,
  STRATEGIC_PERIODICITIES,
  STRATEGIC_TRENDS,
  STRATEGIC_TIME_HORIZONS,
  STRATEGIC_IMPACTS,
  STRATEGIC_VERIFICATION_STATES,
  STRATEGIC_CONFIDENCE_LEVELS,
  STRATEGIC_PRIORITIES,
  STRATEGIC_PRODUCTS,
  STRATEGIC_RECORD_STATES,
  CRIMINAL_CATEGORIES,
  CRIMINAL_PERIODICITIES,
  CRIMINAL_TRENDS,
  CRIMINAL_VERIFICATION_STATES,
  CRIMINAL_RECURRENT_PATTERNS,
  CRIMINAL_COMMUNITY_IMPACTS,
  CRIMINAL_RELIABILITY_LEVELS,
  CRIMINAL_CONFIDENCE_LEVELS,
  CRIMINAL_ANALYTICAL_PRIORITIES,
  CRIMINAL_REQUIRED_PRODUCTS,
  CRIMINAL_RECORD_STATES,
  OPERATIONAL_CATEGORIES,
  OPERATIONAL_PERIODICITIES,
  OPERATIONAL_INCIDENCE_AREAS,
  OPERATIONAL_TRENDS,
  OPERATIONAL_VERIFICATION_STATES,
  OPERATIONAL_COORDINATION_LEVELS,
  OPERATIONAL_AVAILABLE_RESOURCES,
  OPERATIONAL_CONSTRAINTS,
  OPERATIONAL_COMMUNITY_IMPACTS,
  OPERATIONAL_PRIORITIES,
  OPERATIONAL_RESPONSE_STATES,
  OPERATIONAL_RECORD_STATES,
  OPERATIONAL_REQUIRED_PRODUCTS,
  DIGITAL_CATEGORIES,
  DIGITAL_DOMAINS,
  DIGITAL_RECORD_CATEGORIES,
  DIGITAL_SYSTEM_STATES,
  DIGITAL_IMPACT_LEVELS,
  DIGITAL_VERIFICATION_STATES,
  DIGITAL_RISK_CATEGORIES,
  DIGITAL_PRIORITIES,
  DIGITAL_RESPONSE_MEASURES,
  DIGITAL_RESPONSE_STATES,
  DIGITAL_DATA_TYPES,
  DIGITAL_PERSONAL_DATA_OPTIONS,
  DIGITAL_PRIVACY_ASSESSMENTS,
  DIGITAL_AI_USE_OPTIONS,
  DIGITAL_AI_PURPOSES,
  DIGITAL_SUPERVISION_LEVELS,
  DIGITAL_BIAS_RISK_OPTIONS,
  DIGITAL_DATA_QUALITY_OPTIONS,
  DIGITAL_RECORD_STATES,
  DIGITAL_INTELLIGENCE_PRODUCTS,
  EXECUTION_STATES,
  IMPACT_LEVELS,
  SYSTEM_TYPES,
} from '../../constants'

// Schemas Zod por módulo
const strategicSchema = z.object({
  code: z.string().min(1, 'Código obrigatório'),
  periodicity: z.string().optional(),
  period: z.string().optional(),
  referencePeriod: z.string().optional(),
  province: z.string().min(1, 'Província obrigatória'),
  district: z.string().optional(),
  collectionDate: z.string().min(1, 'Data obrigatória'),
  reportingUnit: z.string().optional(),
  category: z.string().min(1, 'Tema obrigatório'),
  description: z.string().min(1, 'Descrição obrigatória'),
  trend: z.string().optional(),
  timeHorizon: z.string().optional(),
  impactPotential: z.string().optional(),
  strategicRisks: z.any().optional(),
  changesFromPreviousPeriod: z.string().optional(),
  worseningFactors: z.string().optional(),
  mitigationFactors: z.string().optional(),
  affectedSectors: z.string().optional(),
  evidenceSources: z.string().optional(),
  verificationStatus: z.string().optional(),
  confidence: z.string().optional(),
  priority: z.string().optional(),
  likelyScenario: z.string().optional(),
  alternativeScenario: z.string().optional(),
  informationGaps: z.string().optional(),
  recommendation: z.string().optional(),
  requiredProduct: z.string().optional(),
  status: z.string().optional(),
  validatedBy: z.string().optional(),
  nextReviewDate: z.string().optional(),
  notes: z.string().optional(),
})

const criminalSchema = z.object({
  code: z.string().min(1, 'Código obrigatório'),
  periodicity: z.string().optional(),
  referencePeriod: z.string().optional(),
  province: z.string().min(1, 'Província obrigatória'),
  district: z.string().optional(),
  collectionDate: z.string().min(1, 'Data de recolha obrigatória'),
  responsibleUnit: z.string().optional(),
  category: z.string().min(1, 'Categoria obrigatória'),
  subcategory: z.string().optional(),
  occurrences: z.coerce.number().min(0, 'Número deve ser >= 0'),
  previousOccurrences: z.coerce.number().optional(),
  variationPct: z.coerce.number().optional(),
  trend: z.string().optional(),
  verificationStatus: z.string().optional(),
  recurrentPatterns: z.string().optional(),
  patternDescription: z.string().optional(),
  temporalDistribution: z.string().optional(),
  geographicDistribution: z.string().optional(),
  communityImpact: z.string().optional(),
  damagesLosses: z.string().optional(),
  casesForwarded: z.coerce.number().optional(),
  casesResolved: z.coerce.number().optional(),
  alertsIssued: z.coerce.number().optional(),
  sourceReference: z.string().optional(),
  sourceReliability: z.string().optional(),
  analysisConfidence: z.string().optional(),
  informationGaps: z.string().optional(),
  analyticalPriority: z.string().optional(),
  requiredProduct: z.string().optional(),
  recommendation: z.string().optional(),
  status: z.string().optional(),
  validatedBy: z.string().optional(),
  nextReviewDate: z.string().optional(),
  notes: z.string().optional(),
})

const operationalSchema = z.object({
  code: z.string().min(1, 'Código obrigatório'),
  referencePeriod: z.string().optional(),
  province: z.string().min(1, 'Província obrigatória'),
  district: z.string().optional(),
  reportingUnit: z.string().optional(),
  registrationDate: z.string().min(1, 'Data do registo obrigatória'),
  category: z.string().min(1, 'Categoria obrigatória'),
  activityType: z.string().optional(),
  incidenceArea: z.string().optional(),
  plannedActivities: z.coerce.number().optional(),
  realizedActivities: z.coerce.number().optional(),
  executionRate: z.coerce.number().optional(),
  occurrences: z.coerce.number().optional(),
  previousOccurrences: z.coerce.number().optional(),
  variationPct: z.coerce.number().optional(),
  trend: z.string().optional(),
  verificationStatus: z.string().optional(),
  interinstitutionalCoordination: z.string().optional(),
  availableResources: z.string().optional(),
  constraints: z.string().optional(),
  serviceCommunityImpact: z.string().optional(),
  priorityLevel: z.string().optional(),
  relevantAlertsSummary: z.string().optional(),
  institutionalResponse: z.string().optional(),
  responseStatus: z.string().optional(),
  authorizedSource: z.string().optional(),
  analyticalConfidence: z.string().optional(),
  informationGaps: z.string().optional(),
  requiredProduct: z.string().optional(),
  recommendation: z.string().optional(),
  status: z.string().optional(),
  validatedBy: z.string().optional(),
  nextReviewDate: z.string().optional(),
  notes: z.string().optional(),
})

const digitalSchema = z.object({
  code: z.string().min(1, 'Código obrigatório'),
  referencePeriod: z.string().optional(),
  province: z.string().min(1, 'Província obrigatória'),
  reportingUnit: z.string().optional(),
  registrationDate: z.string().min(1, 'Data do registo obrigatória'),
  digitalDomain: z.string().optional(),
  recordCategory: z.string().optional(),
  systemType: z.string().optional(),
  systemState: z.string().optional(),
  serviceAvailability: z.coerce.number().optional(),
  incidents: z.coerce.number().optional(),
  previousIncidents: z.coerce.number().optional(),
  variationPct: z.coerce.number().optional(),
  serviceImpact: z.string().optional(),
  verificationStatus: z.string().optional(),
  riskCategory: z.string().optional(),
  priority: z.string().optional(),
  responseMeasure: z.string().optional(),
  responseStatus: z.string().optional(),
  technicalSupportNeed: z.string().optional(),
  dataType: z.string().optional(),
  personalDataExists: z.string().optional(),
  privacyAssessment: z.string().optional(),
  aiUse: z.string().optional(),
  aiPurpose: z.string().optional(),
  humanSupervision: z.string().optional(),
  assessmentResult: z.string().optional(),
  biasRisk: z.string().optional(),
  dataQuality: z.string().optional(),
  informationGaps: z.string().optional(),
  authorizedSource: z.string().optional(),
  analyticalConfidence: z.string().optional(),
  recommendation: z.string().optional(),
  status: z.string().optional(),
  validatedBy: z.string().optional(),
  nextReviewDate: z.string().optional(),
  notes: z.string().optional(),
})

export default function RecordModal({
  isOpen,
  onClose,
  module = 'strategic',
  initialData = null,
  onSave,
}) {
  if (!isOpen) return null

  const getResolver = () => {
    switch (module) {
      case 'strategic':
        return zodResolver(strategicSchema)
      case 'criminal':
        return zodResolver(criminalSchema)
      case 'operational':
        return zodResolver(operationalSchema)
      case 'digital':
        return zodResolver(digitalSchema)
      default:
        return zodResolver(strategicSchema)
    }
  }

  const getDefaultValues = () => {
    if (initialData) return initialData

    const now = new Date()
    const today = now.toISOString().split('T')[0]

    switch (module) {
      case 'strategic':
        return {
          code: 'MOD1-2026-' + Date.now().toString().slice(-3),
          periodicity: 'Mensal',
          period: 'Outubro 2026',
          referencePeriod: 'Outubro 2026',
          province: 'Cidade de Maputo',
          district: 'Área provincial agregada',
          collectionDate: today,
          reportingUnit: 'Unidade Provincial UTIP',
          category: STRATEGIC_CATEGORIES[0] || 'Segurança e estabilidade pública',
          trend: 'Estável',
          timeHorizon: 'Curto prazo',
          impactPotential: 'Moderado',
          description: '',
          strategicRisks: 1,
          changesFromPreviousPeriod: '',
          worseningFactors: '',
          mitigationFactors: '',
          affectedSectors: 'Segurança Pública',
          evidenceSources: 'Comando Provincial PRM',
          verificationStatus: 'Em análise',
          confidence: 'Alta',
          priority: 'Normal',
          likelyScenario: '',
          alternativeScenario: '',
          informationGaps: '',
          recommendation: '',
          requiredProduct: 'Relatório de situação estratégica',
          status: 'Em análise',
          validatedBy: 'Comandante UTIP',
          nextReviewDate: today,
          notes: '',
        }
      case 'criminal':
        return {
          code: 'MOD2-2026-' + Date.now().toString().slice(-3),
          periodicity: 'Mensal',
          referencePeriod: 'Outubro 2026',
          province: 'Cidade de Maputo',
          district: 'Área provincial agregada',
          collectionDate: today,
          responsibleUnit: 'Unidade Provincial de Inteligência Criminal',
          category: CRIMINAL_CATEGORIES[0] || 'Crimes contra a pessoa',
          subcategory: '',
          occurrences: 1,
          previousOccurrences: 0,
          variationPct: 0,
          trend: 'Estável',
          verificationStatus: 'Em análise',
          recurrentPatterns: 'Por determinar',
          patternDescription: '',
          temporalDistribution: 'Distribuição mensal agregada',
          geographicDistribution: 'Área provincial agregada',
          communityImpact: 'Moderado',
          damagesLosses: '',
          casesForwarded: 0,
          casesResolved: 0,
          alertsIssued: 0,
          sourceReference: 'Fonte institucional autorizada',
          sourceReliability: 'Média',
          analysisConfidence: 'Alta',
          informationGaps: '',
          analyticalPriority: 'Prioritária',
          requiredProduct: 'Relatório estatístico',
          recommendation: '',
          status: 'Em análise',
          validatedBy: 'Chefe de Secção Criminal UTIP',
          nextReviewDate: today,
          notes: '',
        }
      case 'operational':
        return {
          code: 'MOD3-2026-' + Date.now().toString().slice(-3),
          referencePeriod: 'Outubro 2026',
          province: 'Cidade de Maputo',
          district: 'Área provincial agregada',
          reportingUnit: 'Unidade Provincial de Inteligência Operacional',
          registrationDate: today,
          category: OPERATIONAL_CATEGORIES[0] || 'Planeamento e coordenação',
          activityType: 'Actividade agregada de patrulhamento e prevenção',
          incidenceArea: 'Urbana',
          plannedActivities: 10,
          realizedActivities: 10,
          executionRate: 100,
          occurrences: 0,
          previousOccurrences: 0,
          variationPct: 0,
          trend: 'Estável',
          verificationStatus: 'Verificado',
          interinstitutionalCoordination: 'Articulação regular com a liderança comunitária local',
          availableResources: 'Adequados',
          constraints: '',
          serviceCommunityImpact: 'Moderado',
          priorityLevel: 'Média',
          relevantAlertsSummary: '',
          institutionalResponse: '',
          responseStatus: 'Em curso',
          authorizedSource: 'Comando Provincial PRM',
          analyticalConfidence: 'Alta',
          informationGaps: '',
          requiredProduct: 'Relatório de desempenho',
          recommendation: '',
          status: 'Validado',
          validatedBy: 'Comandante de Operações UTIP',
          nextReviewDate: today,
          notes: '',
        }
      case 'digital':
        return {
          code: 'MOD4-2026-' + Date.now().toString().slice(-3),
          referencePeriod: 'Outubro 2026',
          province: 'Cidade de Maputo',
          reportingUnit: 'Divisão de Cibersegurança e Tecnologia PRM',
          registrationDate: today,
          digitalDomain: DIGITAL_DOMAINS[0] || 'Sistemas de informação',
          recordCategory: DIGITAL_RECORD_CATEGORIES[0] || 'Incidente',
          systemType: 'Sistema Integrado de Gestão Policial (SIGP)',
          systemState: 'Operacional',
          serviceAvailability: 99.5,
          incidents: 0,
          previousIncidents: 0,
          variationPct: 0,
          serviceImpact: 'Baixo',
          verificationStatus: 'Verificado',
          riskCategory: 'Baixo',
          priority: 'Média',
          responseMeasure: 'Monitorização contínua de segurança',
          responseStatus: 'Concluída',
          technicalSupportNeed: 'Não',
          dataType: 'Dados agregados',
          personalDataExists: 'Não',
          privacyAssessment: 'Não necessária',
          aiUse: 'Não',
          aiPurpose: 'Não aplicável',
          humanSupervision: 'Não aplicável',
          assessmentResult: '',
          biasRisk: 'Não identificado',
          dataQuality: 'Boa',
          informationGaps: '',
          authorizedSource: 'Divisão de Cibersegurança PRM',
          analyticalConfidence: 'Alta',
          recommendation: '',
          status: 'Validado',
          validatedBy: 'Chefe de Divisão de Tecnologia e IA',
          nextReviewDate: today,
          notes: '',
        }
      default:
        return {}
    }
  }

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: getResolver(),
    defaultValues: getDefaultValues(),
  })

  useEffect(() => {
    if (isOpen) {
      reset(getDefaultValues())
    }
  }, [isOpen, initialData, module])

  // Auto-calculate variationPct for criminal module
  const criminalOccurrences = watch('occurrences')
  const criminalPrevious = watch('previousOccurrences')
  useEffect(() => {
    if (module === 'criminal') {
      const curr = parseFloat(criminalOccurrences) || 0
      const prev = parseFloat(criminalPrevious) || 0
      if (prev !== 0) {
        setValue('variationPct', parseFloat(((curr - prev) / prev * 100).toFixed(2)))
      } else {
        setValue('variationPct', 0)
      }
    }
  }, [criminalOccurrences, criminalPrevious, module])

  // Auto-calculate executionRate and variationPct for operational module
  const opPlanned = watch('plannedActivities')
  const opRealized = watch('realizedActivities')
  const opOccurrences = watch('occurrences')
  const opPrevOccurrences = watch('previousOccurrences')
  useEffect(() => {
    if (module === 'operational') {
      const planned = parseFloat(opPlanned) || 0
      const realized = parseFloat(opRealized) || 0
      if (planned > 0) {
        setValue('executionRate', parseFloat((realized / planned * 100).toFixed(2)))
      } else {
        setValue('executionRate', 0)
      }
      const curr = parseFloat(opOccurrences) || 0
      const prev = parseFloat(opPrevOccurrences) || 0
      if (prev !== 0) {
        setValue('variationPct', parseFloat(((curr - prev) / prev * 100).toFixed(2)))
      } else {
        setValue('variationPct', 0)
      }
    }
  }, [opPlanned, opRealized, opOccurrences, opPrevOccurrences, module])

  // Auto-calculate variationPct for digital module
  const digIncidents = watch('incidents')
  const digPrevIncidents = watch('previousIncidents')
  useEffect(() => {
    if (module === 'digital') {
      const curr = parseFloat(digIncidents) || 0
      const prev = parseFloat(digPrevIncidents) || 0
      if (prev !== 0) {
        setValue('variationPct', parseFloat(((curr - prev) / prev * 100).toFixed(2)))
      } else {
        setValue('variationPct', 0)
      }
    }
  }, [digIncidents, digPrevIncidents, module])

  const onSubmit = async (data) => {
    try {
      await onSave(data)
      onClose()
    } catch (err) {
      console.error('Erro ao submeter formulário:', err)
    }
  }

  const handleSaveDraft = async (data) => {
    try {
      await onSave({ ...data, status: 'Rascunho' })
      onClose()
    } catch (err) {
      console.error('Erro ao guardar rascunho:', err)
    }
  }

  const handleSubmitForValidation = async (data) => {
    try {
      await onSave({ ...data, status: 'Submetido' })
      onClose()
    } catch (err) {
      console.error('Erro ao submeter para validação:', err)
    }
  }

  const modInfo = MODULES.find((m) => m.id === module) || MODULES[0]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#0f1f35] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-700 my-8">
        {/* Header */}
        <div
          className="p-5 flex items-center justify-between text-white"
          style={{ backgroundColor: modInfo.color }}
        >
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold opacity-90">
              Módulo {modInfo.number} · {modInfo.title}
            </div>
            <h2 className="text-lg font-bold">
              {initialData ? 'Editar Registo' : 'Novo Registo Institucional'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Security Warning Notice */}
        <div className="bg-amber-900/40 border-b border-amber-700/40 px-5 py-2.5 flex items-start gap-2 text-xs text-amber-300">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-400" />
          <span>
            <strong>Aviso Institucional:</strong> Utilize apenas informação agregada e não classificada. Não introduza identidades civis sensíveis, itinerários tácticos ou credenciais.
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-slate-200">
          {/* MÓDULO 1: INTELIGÊNCIA ESTRATÉGICA — 29 CAMPOS OFICIAIS (GRUPOS A A F) */}
          {module === 'strategic' && (
            <div className="space-y-5">
              {/* Grupo A — Identificação e localização */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo A — Identificação e Localização (Campos 1 a 6)</span>
                  <span className="text-[10px] text-[#C6A45C]">Georreferência Oficial</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">1. Código de Identificação (ID)</label>
                    <input
                      {...register('code')}
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100 font-mono font-bold"
                    />
                    {errors.code && <p className="text-xs text-red-400">{errors.code.message}</p>}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">2. Periodicidade de Recolha</label>
                    <select {...register('periodicity')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100">
                      {STRATEGIC_PERIODICITIES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">2b. Período de Referência</label>
                    <input
                      {...register('period')}
                      placeholder="Ex: Outubro 2026"
                      className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium"
                    />
                    {errors.period && <p className="text-xs text-red-400">{errors.period.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">3. Província (11 Unidades)</label>
                    <select {...register('province')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-bold text-[#163A5F]">
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">4. Distrito / Área Agregada</label>
                    <input
                      {...register('district')}
                      placeholder="Ex: Área provincial agregada"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">5. Data de Recolha</label>
                    <input
                      type="date"
                      {...register('collectionDate')}
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                    {errors.collectionDate && <p className="text-xs text-red-400">{errors.collectionDate.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">6. Unidade Responsável</label>
                  <input
                    {...register('reportingUnit')}
                    placeholder="Ex: Unidade Provincial UTIP / Comando Provincial PRM"
                    className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                  />
                </div>
              </div>

              {/* Grupo B — Situação estratégica */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo B — Situação Estratégica (Campos 7 a 11)</span>
                  <span className="text-[10px] text-[#C6A45C]">Classificação Analítica</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">7. Tema Estratégico Principal</label>
                    <select {...register('category')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium">
                      {STRATEGIC_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">9. Tendência da Situação</label>
                    <select {...register('trend')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-bold">
                      {STRATEGIC_TRENDS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">10. Horizonte Temporal</label>
                    <select {...register('timeHorizon')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100">
                      {STRATEGIC_TIME_HORIZONS.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">11. Impacto Potencial</label>
                    <select {...register('impactPotential')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-bold">
                      {STRATEGIC_IMPACTS.map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">8. Descrição da Situação</label>
                  <textarea
                    {...register('description')}
                    rows={2}
                    placeholder="Descrição analítica circunstanciada da situação estratégica observada..."
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                  />
                  {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
                </div>
              </div>

              {/* Grupo C — Análise de riscos */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo C — Análise de Riscos e Factores (Campos 12 a 16)</span>
                  <span className="text-[10px] text-[#C6A45C]">Dinâmica de Risco</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">12. Riscos Estratégicos Identificados</label>
                    <input
                      {...register('strategicRisks')}
                      placeholder="Ex: 2, ou descrição de vulnerabilidade"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">16. Mudanças Face ao Período Anterior</label>
                    <input
                      {...register('changesFromPreviousPeriod')}
                      placeholder="Ex: Sem alteração significativa, Aumento de fluxo"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">13. Factores de Agravamento</label>
                    <input
                      {...register('worseningFactors')}
                      placeholder="Ex: Limitações logísticas, pressão sobre serviços"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">14. Factores de Mitigação / Resiliência</label>
                    <input
                      {...register('mitigationFactors')}
                      placeholder="Ex: Coordenação interinstitucional, canais comunitários"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">15. Sectores Potencialmente Afectados</label>
                  <input
                    {...register('affectedSectors')}
                    placeholder="Ex: Serviços públicos, mobilidade, infra-estruturas"
                    className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                  />
                </div>
              </div>

              {/* Grupo D — Evidências e credibilidade */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo D — Evidências e Credibilidade (Campos 17 a 19)</span>
                  <span className="text-[10px] text-[#C6A45C]">Rigor & Fontes</span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">17. Evidências e Fontes Autorizadas</label>
                  <input
                    {...register('evidenceSources')}
                    placeholder="Ex: Relatórios administrativos agregados, síntese documental autorizada"
                    className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">18. Estado de Verificação</label>
                    <select {...register('verificationStatus')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium">
                      {STRATEGIC_VERIFICATION_STATES.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">19. Confiança da Análise</label>
                    <select {...register('confidence')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium">
                      {STRATEGIC_CONFIDENCE_LEVELS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Grupo E — Planeamento e recomendações */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo E — Planeamento Prospectivo e Decisão (Campos 20 a 25)</span>
                  <span className="text-[10px] text-[#C6A45C]">Cenários & Acção</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">20. Prioridade Institucional</label>
                    <select {...register('priority')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-bold">
                      {STRATEGIC_PRIORITIES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">25. Produto de Inteligência Requerido</label>
                    <select {...register('requiredProduct')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium">
                      {STRATEGIC_PRODUCTS.map((prod) => (
                        <option key={prod} value={prod}>{prod}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">21. Cenário Provável</label>
                    <textarea
                      {...register('likelyScenario')}
                      rows={2}
                      placeholder="Projecção do cenário mais provável no horizonte temporal..."
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">22. Cenário Alternativo</label>
                    <textarea
                      {...register('alternativeScenario')}
                      rows={2}
                      placeholder="Projecção de cenários alternativos ou contingenciais..."
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">23. Lacunas de Informação</label>
                    <input
                      {...register('informationGaps')}
                      placeholder="Ex: Séries temporais distritais comparáveis"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">24. Recomendação Estratégica</label>
                    <input
                      {...register('recommendation')}
                      placeholder="Directiva estratégica proposta para a liderança..."
                      className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Grupo F — Controlo e acompanhamento */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700 space-y-3">
                <div className="text-[11px] font-bold text-[#C6A45C] uppercase tracking-wider flex items-center justify-between border-b border-slate-700 pb-1.5">
                  <span>Grupo F — Controlo, Validação e Auditoria (Campos 26 a 29)</span>
                  <span className="text-[10px] text-[#C6A45C]">Governação</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">26. Estado do Registo</label>
                    <select {...register('status')} className="w-full px-3 py-1.5 border rounded-lg text-xs bg-white font-bold text-[#163A5F]">
                      {STRATEGIC_RECORD_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">27. Responsável pela Validação</label>
                    <input
                      {...register('validatedBy')}
                      placeholder="Ex: Comandante UTIP"
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">28. Data da Próxima Revisão</label>
                    <input
                      type="date"
                      {...register('nextReviewDate')}
                      className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">29. Observações Institucionais</label>
                  <textarea
                    {...register('notes')}
                    rows={2}
                    placeholder="Notas adicionais de validação, rastreabilidade ou ressalvas analíticas..."
                    className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-xs bg-[#0d1b2e] text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MÓDULO 2: INTELIGÊNCIA CRIMINAL — 33 CAMPOS OFICIAIS (GRUPOS A A F) */}
          {module === 'criminal' && (
            <div className="space-y-6">
              {/* Aviso de Protecção de Dados */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong>PROTEÇÃO DE DADOS AGREGADOS:</strong> Esta recolha trabalha exclusivamente com dados estatísticos e analíticos agregados. É expressamente proibido inserir nomes de suspeitos ou vítimas, contactos pessoais, moradas ou informações operacionais restritas.
                </div>
              </div>

              {/* GRUPO A: Identificação e Localização */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">A</span>
                  Identificação e Localização Territorial
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">1. ID / Código</label>
                    <input {...register('code')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-mono" />
                    {errors.code && <p className="text-xs text-red-400 mt-0.5">{errors.code.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">2. Periodicidade</label>
                    <select {...register('periodicity')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_PERIODICITIES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">3. Período de Referência</label>
                    <input {...register('referencePeriod')} placeholder="ex: Outubro 2026" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                    {errors.referencePeriod && <p className="text-xs text-red-400 mt-0.5">{errors.referencePeriod.message}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">4. Província</label>
                    <select {...register('province')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">5. Distrito / Área Agregada</label>
                    <input {...register('district')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">6. Data de Recolha</label>
                    <input type="date" {...register('collectionDate')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">7. Unidade Responsável</label>
                  <input {...register('responsibleUnit')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                </div>
              </div>

              {/* GRUPO B: Caracterização Criminal */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">B</span>
                  Caracterização Criminal e Ocorrências
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">8. Categoria Criminal</label>
                    <select {...register('category')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">9. Subcategoria / Descrição Agregada</label>
                    <input {...register('subcategory')} placeholder="Breve descrição da tipologia criminosa" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">10. Ocorrências Actuais</label>
                    <input type="number" min="0" {...register('occurrences', {
                      onChange: (e) => {
                        const cur = Number(e.target.value) || 0;
                        const prev = Number(watch('previousOccurrences')) || 0;
                        const calc = prev > 0 ? Number((((cur - prev) / prev) * 100).toFixed(1)) : 0;
                        setValue('variationPct', calc);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">11. Período Anterior</label>
                    <input type="number" min="0" {...register('previousOccurrences', {
                      onChange: (e) => {
                        const prev = Number(e.target.value) || 0;
                        const cur = Number(watch('occurrences')) || 0;
                        const calc = prev > 0 ? Number((((cur - prev) / prev) * 100).toFixed(1)) : 0;
                        setValue('variationPct', calc);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">12. Variação (%) [Auto]</label>
                    <input type="number" step="0.1" readOnly {...register('variationPct')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900/50 text-[#C6A45C] font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">13. Tendência</label>
                    <select {...register('trend')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_TRENDS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* GRUPO C: Padrões Criminais */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">C</span>
                  Padrões Criminais e Modus Operandi
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">14. Estado de Verificação</label>
                    <select {...register('verificationStatus')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_VERIFICATION_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">15. Padrões Recorrentes Confirmados</label>
                    <select {...register('recurrentPatterns')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_RECURRENT_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">16. Descrição do Padrão Agregado</label>
                  <textarea rows={2} {...register('patternDescription')} placeholder="Identificação de métodos, horários e alvos recorrentes..." className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">17. Distribuição Temporal Agregada</label>
                    <input {...register('temporalDistribution')} placeholder="ex: Nocturno (22h-04h), fins-de-semana" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">18. Distribuição Geográfica Agregada</label>
                    <input {...register('geographicDistribution')} placeholder="ex: Eixos rodoviários principais e periferias" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
              </div>

              {/* GRUPO D: Impacto e Resultados */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">D</span>
                  Impacto Comunitário e Encaminhamento
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">19. Impacto sobre a Comunidade</label>
                    <select {...register('communityImpact')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_COMMUNITY_IMPACTS.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">20. Danos / Prejuízos Agregados</label>
                    <input {...register('damagesLosses')} placeholder="ex: Perdas materiais avaliadas em bens comerciais" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">21. Casos Encaminhados (Investigação)</label>
                    <input type="number" min="0" {...register('casesForwarded')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">22. Casos Concluídos / Resolvidos</label>
                    <input type="number" min="0" {...register('casesResolved')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white text-green-400 font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">23. Alertas Analíticos Emitidos</label>
                    <input type="number" min="0" {...register('alertsIssued')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white text-red-400 font-bold" />
                  </div>
                </div>
              </div>

              {/* GRUPO E: Fontes e Análise */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">E</span>
                  Fontes, Confiança e Recomendações
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">24. Fonte Autorizada / Referência</label>
                    <input {...register('sourceReference')} placeholder="ex: Relatórios do Comando Provincial PRM" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">25. Confiabilidade da Fonte</label>
                    <select {...register('sourceReliability')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_RELIABILITY_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">26. Confiança da Análise</label>
                    <select {...register('analysisConfidence')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_CONFIDENCE_LEVELS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">27. Lacunas de Informação</label>
                    <input {...register('informationGaps')} placeholder="Necessidade de confirmação ou novos dados..." className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">28. Prioridade Analítica</label>
                    <select {...register('analyticalPriority')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_ANALYTICAL_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">29. Produto de Inteligência Requerido</label>
                    <select {...register('requiredProduct')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_REQUIRED_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">30. Recomendação / Encaminhamento</label>
                    <input {...register('recommendation')} placeholder="Medida proposta para mitigação ou resposta" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
              </div>

              {/* GRUPO F: Controlo e Acompanhamento */}
              <div className="border border-slate-700/60 rounded-xl p-4 bg-slate-800/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A45C] border-b border-slate-700/60 pb-2">
                  <span className="w-5 h-5 rounded-full bg-[#C6A45C]/20 flex items-center justify-center text-[10px]">F</span>
                  Controlo, Validação e Próxima Revisão
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">31. Estado do Registo</label>
                    <select {...register('status')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {CRIMINAL_RECORD_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">32. Responsável pela Validação</label>
                    <input {...register('validatedBy')} placeholder="Oficial designado" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">33. Data da Próxima Revisão</label>
                    <input type="date" {...register('nextReviewDate')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Observações Gerais</label>
                  <textarea rows={2} {...register('notes')} placeholder="Notas adicionais sobre a recolha criminal..." className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                </div>
              </div>
            </div>
          )}

          {/* MÓDULO 3: INTELIGÊNCIA OPERACIONAL E TERRITORIAL */}
          {module === 'operational' && (
            <>
              {/* Aviso de Segurança Institucional */}
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200/90 leading-relaxed">
                  <span className="font-bold text-amber-300">AVISO DE SEGURANÇA E PROTECÇÃO DE DADOS (MÓDULO 3):</span>
                  {' '}Registar apenas dados agregados e validados. <strong className="text-white">NÃO INSERIR</strong> nomes de agentes, informadores ou suspeitos, coordenadas exactas, itinerários, horários operacionais, planos tácticos ou informação operacional classificada.
                </div>
              </div>

              {/* GRUPO A — IDENTIFICAÇÃO */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-[#1890FF]" />
                  <h4 className="text-sm font-bold text-[#1890FF] uppercase tracking-wider">Grupo A — Identificação</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">1. ID do Registo *</label>
                    <input {...register('code')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-mono" />
                    {errors.code && <p className="text-xs text-red-400 mt-1">{errors.code.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">2. Período de Referência *</label>
                    <input {...register('referencePeriod')} placeholder="Ex: Outubro 2026" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">3. Província *</label>
                    <select {...register('province')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">4. Distrito / Área Agregada</label>
                    <input {...register('district')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">5. Unidade / Serviço Reportante *</label>
                    <input {...register('reportingUnit')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">6. Data do Registo *</label>
                    <input type="date" {...register('registrationDate')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
              </div>

              {/* GRUPO B — ACTIVIDADES E EXECUÇÃO */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Grupo B — Actividades e Execução</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">7. Categoria Operacional *</label>
                    <select {...register('category')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">9. Área de Incidência (Geral)</label>
                    <select {...register('incidenceArea')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_INCIDENCE_AREAS.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">8. Tipo de Actividade (Agregada)</label>
                    <input {...register('activityType')} placeholder="Ex: Patrulhamento preventivo e visibilidade policial em áreas prioritárias" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">10. N.º Actividades Planeadas</label>
                    <input type="number" min="0" {...register('plannedActivities', {
                      onChange: (e) => {
                        const planned = Number(e.target.value) || 0;
                        const real = Number(watch('realizedActivities')) || 0;
                        const rate = planned > 0 ? Number(((real / planned) * 100).toFixed(1)) : 0;
                        setValue('executionRate', rate);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">11. N.º Actividades Realizadas</label>
                    <input type="number" min="0" {...register('realizedActivities', {
                      onChange: (e) => {
                        const real = Number(e.target.value) || 0;
                        const planned = Number(watch('plannedActivities')) || 0;
                        const rate = planned > 0 ? Number(((real / planned) * 100).toFixed(1)) : 0;
                        setValue('executionRate', rate);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">12. Taxa de Execução (%) [Auto]</label>
                    <input type="number" step="0.1" readOnly {...register('executionRate')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900/50 text-emerald-400 font-mono font-bold" />
                  </div>
                </div>
              </div>

              {/* GRUPO C — OCORRÊNCIAS E TENDÊNCIAS */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider">Grupo C — Ocorrências e Tendências</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">13. N.º Ocorrências Actuais</label>
                    <input type="number" min="0" {...register('occurrences', {
                      onChange: (e) => {
                        const cur = Number(e.target.value) || 0;
                        const prev = Number(watch('previousOccurrences')) || 0;
                        const calc = prev > 0 ? Number((((cur - prev) / prev) * 100).toFixed(1)) : 0;
                        setValue('variationPct', calc);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">14. N.º Ocorrências Período Anterior</label>
                    <input type="number" min="0" {...register('previousOccurrences', {
                      onChange: (e) => {
                        const prev = Number(e.target.value) || 0;
                        const cur = Number(watch('occurrences')) || 0;
                        const calc = prev > 0 ? Number((((cur - prev) / prev) * 100).toFixed(1)) : 0;
                        setValue('variationPct', calc);
                      }
                    })} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">15. Variação (%) [Auto]</label>
                    <input type="number" step="0.1" readOnly {...register('variationPct')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900/50 text-[#C6A45C] font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">16. Tendência Observada</label>
                    <select {...register('trend')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_TRENDS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">17. Estado de Verificação</label>
                    <select {...register('verificationStatus')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_VERIFICATION_STATES.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* GRUPO D — COORDENAÇÃO E RECURSOS */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider">Grupo D — Coordenação e Recursos</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">18. Coordenação Interinstitucional</label>
                    <select {...register('interinstitutionalCoordination')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_COORDINATION_LEVELS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">19. Recursos Disponíveis (Nível Geral)</label>
                    <select {...register('availableResources')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_AVAILABLE_RESOURCES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">20. Constrangimentos (Categoria Geral)</label>
                    <select {...register('constraints')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_CONSTRAINTS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* GRUPO E — IMPACTO E RESPOSTA INSTITUCIONAL */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-rose-400" />
                  <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wider">Grupo E — Impacto e Resposta Institucional</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">21. Impacto no Serviço/Comunidade</label>
                    <select {...register('serviceCommunityImpact')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_COMMUNITY_IMPACTS.map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">22. Nível de Prioridade</label>
                    <select {...register('priorityLevel')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_PRIORITIES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">25. Estado da Resposta</label>
                    <select {...register('responseStatus')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_RESPONSE_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">23. Alertas / Incidentes Relevantes (Resumo Não Sensível)</label>
                    <input {...register('relevantAlertsSummary')} placeholder="Ex: Sem incidentes críticos registados; necessidade de reforço em pontos focais" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">24. Encaminhamento / Resposta Institucional</label>
                    <input {...register('institutionalResponse')} placeholder="Ex: Reforço dos dispositivos móveis e coordenação com entidades locais" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
              </div>

              {/* GRUPO F — FONTES, ANÁLISE E CONTROLO */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
                  <div className="w-2 h-2 rounded-full bg-[#C6A45C]" />
                  <h4 className="text-sm font-bold text-[#C6A45C] uppercase tracking-wider">Grupo F — Fontes, Análise e Controlo</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">26. Referência da Fonte Autorizada *</label>
                    <input {...register('authorizedSource')} placeholder="Ex: Relatório Mensal de Operações" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">27. Grau de Confiança Analítica</label>
                    <select {...register('analyticalConfidence')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {['Alta', 'Média', 'Baixa', 'Não avaliada'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">29. Produto de Inteligência Pretendido</label>
                    <select {...register('requiredProduct')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white">
                      {OPERATIONAL_REQUIRED_PRODUCTS.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">28. Lacunas de Informação</label>
                    <input {...register('informationGaps')} placeholder="Ex: Desagregação temporal pendente de consolidação" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">30. Recomendação / Medida Proposta</label>
                    <input {...register('recommendation')} placeholder="Ex: Manter patrulhamento e consolidar partilha interinstitucional" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">31. Estado do Registo</label>
                    <select {...register('status')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white font-bold text-emerald-400">
                      {OPERATIONAL_RECORD_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">32. Responsável pela Validação</label>
                    <input {...register('validatedBy')} placeholder="Ex: Comandante de Operações" className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">33. Data da Próxima Revisão</label>
                    <input type="date" {...register('nextReviewDate')} className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">34. Observações (Não Inserir Detalhes Tácticos)</label>
                    <textarea rows={2} {...register('notes')} placeholder="Observações institucionais adicionais..." className="w-full px-3 py-1.5 border border-slate-700 rounded-lg text-sm bg-slate-900 text-white" />
                  </div>
                </div>
              </div>
            </>
          )}

          {module === 'digital' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Código Incidente</label>
                  <input {...register('code')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-mono bg-slate-50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Categoria</label>
                  <select {...register('category')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    {DIGITAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Sistema Afectado</label>
                  <select {...register('system')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    {SYSTEM_TYPES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Província</label>
                  <select {...register('province')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Data Ocorrência</label>
                  <input type="date" {...register('occurrenceDate')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Data Resolução</label>
                  <input type="date" {...register('resolutionDate')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estado</label>
                  <select {...register('state')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    <option value="Em curso">Em curso</option>
                    <option value="Resolvido">Resolvido</option>
                    <option value="Em análise">Em análise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Impacto</label>
                  <select {...register('impact')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    {IMPACT_LEVELS.map((i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estado Validação</label>
                  <select {...register('status')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100">
                    {VALIDATION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Descrição Técnica</label>
                <textarea {...register('description')} rows={2} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100" />
                {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Medida Correctiva</label>
                <textarea {...register('corrective')} rows={2} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Responsável Técnico</label>
                <input {...register('responsible')} className="w-full px-3 py-1.5 border border-slate-600 rounded-lg text-sm bg-[#0d1b2e] text-slate-100" />
              </div>
            </>
          )}

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-600 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-700 transition"
            >
              Cancelar
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit(handleSaveDraft)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-500 text-slate-200 hover:bg-slate-700 transition flex items-center gap-2"
              >
                <Save size={15} />
                Guardar Rascunho
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit(handleSubmitForValidation)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-500 text-white transition flex items-center gap-2"
              >
                <Send size={15} />
                Submeter para Validação
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white shadow-sm flex items-center gap-2 transition hover:opacity-95"
                style={{ backgroundColor: modInfo.color }}
              >
                <Save size={16} />
                {initialData ? 'Actualizar Registo' : 'Guardar Registo'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
