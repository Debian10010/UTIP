import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, AlertCircle } from 'lucide-react'
import {
  PROVINCES,
  MODULES,
  VALIDATION_STATES,
  CONFIDENCE_LEVELS,
  TREND_OPTIONS,
  PRIORITY_OPTIONS,
  STRATEGIC_CATEGORIES,
  CRIMINAL_CATEGORIES,
  OPERATIONAL_CATEGORIES,
  DIGITAL_CATEGORIES,
  EXECUTION_STATES,
  IMPACT_LEVELS,
  SYSTEM_TYPES,
} from '../../constants'

// Schemas Zod por módulo
const strategicSchema = z.object({
  code: z.string().min(2, 'Código obrigatório'),
  period: z.string().min(4, 'Período obrigatório (ex: 2026-09)'),
  province: z.string().min(1, 'Província obrigatória'),
  category: z.string().min(1, 'Categoria obrigatória'),
  description: z.string().min(5, 'Descrição deve ter no mínimo 5 caracteres'),
  indicator: z.string().min(2, 'Indicador obrigatório'),
  value: z.string().min(1, 'Valor obrigatório'),
  trend: z.string().min(1, 'Tendência obrigatória'),
  confidence: z.string().min(1, 'Nível de confiança obrigatório'),
  source: z.string().min(2, 'Fonte obrigatória'),
  collectionDate: z.string().min(4, 'Data obrigatória'),
  responsible: z.string().min(2, 'Responsável obrigatório'),
  status: z.string().min(1, 'Estado obrigatório'),
  recommendation: z.string().optional(),
  notes: z.string().optional(),
})

const criminalSchema = z.object({
  code: z.string().min(2, 'Código obrigatório'),
  period: z.string().min(4, 'Período obrigatório'),
  province: z.string().min(1, 'Província obrigatória'),
  category: z.string().min(1, 'Categoria obrigatória'),
  occurrences: z.coerce.number().min(0, 'Número deve ser >= 0'),
  source: z.string().min(2, 'Fonte obrigatória'),
  updateDate: z.string().min(4, 'Data de actualização obrigatória'),
  confidence: z.string().min(1, 'Nível de confiança obrigatório'),
  responsible: z.string().min(2, 'Responsável obrigatório'),
  status: z.string().min(1, 'Estado obrigatório'),
  notes: z.string().optional(),
})

const operationalSchema = z.object({
  code: z.string().min(2, 'Código obrigatório'),
  title: z.string().min(3, 'Título obrigatório'),
  description: z.string().min(5, 'Descrição obrigatória'),
  unit: z.string().min(2, 'Unidade obrigatória'),
  province: z.string().min(1, 'Província obrigatória'),
  period: z.string().min(4, 'Período obrigatório'),
  startDate: z.string().min(4, 'Data de início obrigatória'),
  deadline: z.string().min(4, 'Prazo obrigatório'),
  executionState: z.string().min(1, 'Estado de execução obrigatório'),
  completionPct: z.coerce.number().min(0).max(100, 'Percentagem de 0 a 100'),
  resources: z.string().optional(),
  constraints: z.string().optional(),
  corrective: z.string().optional(),
  responsible: z.string().min(2, 'Responsável obrigatório'),
  status: z.string().min(1, 'Estado obrigatório'),
  notes: z.string().optional(),
})

const digitalSchema = z.object({
  code: z.string().min(2, 'Código obrigatório'),
  category: z.string().min(1, 'Categoria obrigatória'),
  system: z.string().min(1, 'Sistema afectado obrigatório'),
  province: z.string().min(1, 'Província obrigatória'),
  occurrenceDate: z.string().min(4, 'Data de ocorrência obrigatória'),
  resolutionDate: z.string().nullable().optional(),
  state: z.string().min(1, 'Estado obrigatório'),
  impact: z.string().min(1, 'Impacto obrigatório'),
  description: z.string().min(5, 'Descrição técnica obrigatória'),
  corrective: z.string().optional(),
  responsible: z.string().min(2, 'Responsável obrigatório'),
  status: z.string().min(1, 'Estado obrigatório'),
  notes: z.string().optional(),
})

export default function RecordModal({
  isOpen,
  onClose,
  module = 'strategic', // 'strategic' | 'criminal' | 'operational' | 'digital'
  initialData = null,
  onSave,
}) {
  if (!isOpen) return null

  const getResolver = () => {
    switch (module) {
      case 'strategic': return zodResolver(strategicSchema)
      case 'criminal': return zodResolver(criminalSchema)
      case 'operational': return zodResolver(operationalSchema)
      case 'digital': return zodResolver(digitalSchema)
      default: return zodResolver(strategicSchema)
    }
  }

  const getDefaultValues = () => {
    const today = new Date().toISOString().slice(0, 10)
    const currentMonth = new Date().toISOString().slice(0, 7)

    if (initialData) return initialData

    switch (module) {
      case 'strategic':
        return {
          code: `MOD1-${Date.now().toString().slice(-4)}`,
          period: currentMonth,
          province: 'Cidade de Maputo',
          category: STRATEGIC_CATEGORIES[0],
          description: '',
          indicator: 'Nível de risco',
          value: 'Moderado',
          trend: 'Estável',
          confidence: 'Média',
          source: 'Questionário UTIP — Módulo 1',
          collectionDate: today,
          responsible: 'Analista UTIP',
          status: 'Em validação',
          recommendation: '',
          notes: '',
        }
      case 'criminal':
        return {
          code: `MOD2-${Date.now().toString().slice(-4)}`,
          period: currentMonth,
          province: 'Cidade de Maputo',
          category: CRIMINAL_CATEGORIES[0],
          occurrences: 1,
          source: 'Questionário UTIP — Módulo 2',
          updateDate: today,
          confidence: 'Média',
          responsible: 'Analista Criminal',
          status: 'Em validação',
          notes: '',
        }
      case 'operational':
        return {
          code: `MOD3-${Date.now().toString().slice(-4)}`,
          title: '',
          description: '',
          unit: 'Comando Provincial',
          province: 'Cidade de Maputo',
          period: currentMonth,
          startDate: today,
          deadline: today,
          executionState: 'Em curso',
          completionPct: 10,
          resources: 'Efectivos e meios disponíveis',
          constraints: '',
          corrective: '',
          responsible: 'Comandante Operacional',
          status: 'Em validação',
          notes: '',
        }
      case 'digital':
        return {
          code: `INC-${Date.now().toString().slice(-4)}`,
          category: DIGITAL_CATEGORIES[0],
          system: SYSTEM_TYPES[0],
          province: 'Cidade de Maputo',
          occurrenceDate: today,
          resolutionDate: '',
          state: 'Em curso',
          impact: 'Médio',
          description: '',
          corrective: '',
          responsible: 'TI-Centro',
          status: 'Em validação',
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
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: getResolver(),
    defaultValues: getDefaultValues(),
  })

  useEffect(() => {
    reset(getDefaultValues())
  }, [initialData, module])

  const onSubmit = (data) => {
    onSave(data)
    onClose()
  }

  const modInfo = MODULES.find((m) => m.id === module) || MODULES[0]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 my-8">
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
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-start gap-2 text-xs text-amber-800">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
          <span>
            <strong>Aviso Institucional:</strong> Utilize apenas informação agregada e não classificada. Não introduza identidades civis sensíveis, itinerários tácticos ou credenciais.
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* MÓDULO 1: INTELIGÊNCIA ESTRATÉGICA */}
          {module === 'strategic' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código</label>
                  <input
                    {...register('code')}
                    className="w-full px-3 py-1.5 border rounded-lg text-sm bg-slate-50 font-mono"
                  />
                  {errors.code && <p className="text-xs text-red-500">{errors.code.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Período</label>
                  <input
                    type="month"
                    {...register('period')}
                    className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  />
                  {errors.period && <p className="text-xs text-red-500">{errors.period.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Província</label>
                  <select {...register('province')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria Temática</label>
                  <select {...register('category')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {STRATEGIC_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Indicador / Medida</label>
                  <input
                    {...register('indicator')}
                    placeholder="Ex: Nível de risco, Tensão social"
                    className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Valor / Classificação</label>
                  <input
                    {...register('value')}
                    placeholder="Ex: Alto, Crítico, 72%"
                    className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tendência</label>
                  <select {...register('trend')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {TREND_OPTIONS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nível de Confiança</label>
                  <select {...register('confidence')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {CONFIDENCE_LEVELS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição Analítica</label>
                <textarea
                  {...register('description')}
                  rows={3}
                  placeholder="Síntese da informação estratégica agregada..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
                {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Recomendação Estratégica</label>
                <textarea
                  {...register('recommendation')}
                  rows={2}
                  placeholder="Medidas prioritárias de prevenção e resposta..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fonte da Informação</label>
                  <input {...register('source')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Responsável</label>
                  <input {...register('responsible')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado de Validação</label>
                  <select {...register('status')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-medium">
                    {VALIDATION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* MÓDULO 2: INTELIGÊNCIA CRIMINAL */}
          {module === 'criminal' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código</label>
                  <input
                    {...register('code')}
                    className="w-full px-3 py-1.5 border rounded-lg text-sm bg-slate-50 font-mono"
                  />
                  {errors.code && <p className="text-xs text-red-500">{errors.code.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Período</label>
                  <input type="month" {...register('period')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                  {errors.period && <p className="text-xs text-red-500">{errors.period.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Província</label>
                  <select {...register('province')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria Criminal</label>
                  <select {...register('category')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {CRIMINAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Número de Ocorrências</label>
                  <input
                    type="number"
                    min="0"
                    {...register('occurrences')}
                    className="w-full px-3 py-1.5 border rounded-lg text-sm font-bold text-slate-800"
                  />
                  {errors.occurrences && <p className="text-xs text-red-500">{errors.occurrences.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fonte</label>
                  <input {...register('source')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nível de Confiança</label>
                  <select {...register('confidence')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {CONFIDENCE_LEVELS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado de Validação</label>
                  <select {...register('status')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-medium">
                    {VALIDATION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Data de Actualização</label>
                  <input type="date" {...register('updateDate')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Responsável</label>
                  <input {...register('responsible')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Observações / Padrões Detectados</label>
                <textarea
                  {...register('notes')}
                  rows={2}
                  placeholder="Informações adicionais ou notas de validação..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </>
          )}

          {/* MÓDULO 3: INTELIGÊNCIA OPERACIONAL E TERRITORIAL */}
          {module === 'operational' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código da Actividade</label>
                  <input {...register('code')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-mono bg-slate-50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Província</label>
                  <select {...register('province')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unidade Responsável</label>
                  <input {...register('unit')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título da Actividade</label>
                <input {...register('title')} placeholder="Ex: Patrulhamento reforçado — Zona Centro" className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição</label>
                <textarea {...register('description')} rows={2} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Data Início</label>
                  <input type="date" {...register('startDate')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Prazo / Término</label>
                  <input type="date" {...register('deadline')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado Execução</label>
                  <select {...register('executionState')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {EXECUTION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">% Conclusão</label>
                  <input type="number" min="0" max="100" {...register('completionPct')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Recursos Administrativos / Meios</label>
                  <input {...register('resources')} placeholder="Efectivos, viaturas, rádio..." className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Constrangimentos</label>
                  <input {...register('constraints')} placeholder="Limitações logísticas, meteorologia..." className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Medidas Correctivas</label>
                <input {...register('corrective')} placeholder="Acções correctivas aplicadas..." className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Responsável</label>
                  <input {...register('responsible')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado de Validação</label>
                  <select {...register('status')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {VALIDATION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* MÓDULO 4: DIGITAL, DADOS E IA */}
          {module === 'digital' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código Incidente</label>
                  <input {...register('code')} className="w-full px-3 py-1.5 border rounded-lg text-sm font-mono bg-slate-50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria</label>
                  <select {...register('category')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {DIGITAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sistema Afectado</label>
                  <select {...register('system')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {SYSTEM_TYPES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Província</label>
                  <select {...register('province')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Data Ocorrência</label>
                  <input type="date" {...register('occurrenceDate')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Data Resolução</label>
                  <input type="date" {...register('resolutionDate')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
                  <select {...register('state')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    <option value="Em curso">Em curso</option>
                    <option value="Resolvido">Resolvido</option>
                    <option value="Em análise">Em análise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Impacto</label>
                  <select {...register('impact')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {IMPACT_LEVELS.map((i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado Validação</label>
                  <select {...register('status')} className="w-full px-3 py-1.5 border rounded-lg text-sm">
                    {VALIDATION_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descrição Técnica</label>
                <textarea {...register('description')} rows={2} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Medida Correctiva</label>
                <textarea {...register('corrective')} rows={2} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Responsável Técnico</label>
                <input {...register('responsible')} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>
            </>
          )}

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg text-sm font-medium text-white shadow-sm flex items-center gap-2 transition hover:opacity-95"
              style={{ backgroundColor: modInfo.color }}
            >
              <Save size={16} />
              Guardar Registo
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
