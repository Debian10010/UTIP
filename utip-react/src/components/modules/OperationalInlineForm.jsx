import React, { useState } from 'react'
import {
  PlusCircle, Save, Check, RefreshCw, AlertCircle, FileSpreadsheet, ShieldCheck,
} from 'lucide-react'
import {
  PROVINCES,
  OPERATIONAL_CATEGORIES,
  OPERATIONAL_INCIDENCE_AREAS,
  OPERATIONAL_TRENDS,
  OPERATIONAL_COORDINATION_LEVELS,
  OPERATIONAL_AVAILABLE_RESOURCES,
  OPERATIONAL_CONSTRAINTS,
  OPERATIONAL_PRIORITIES,
  OPERATIONAL_RESPONSE_STATES,
} from '../../constants'
import { getDistrictsForProvince, getUnitsForDistrict } from '../../constants/institutionalHierarchy'
import { useAuth } from '../../hooks/useAuth'
import { demoOperational } from '../../services/demoData'

export default function OperationalInlineForm({ onSave, onCancel }) {
  const { user } = useAuth()
  const initialProvince = user?.province && user?.province !== 'Nacional' ? user.province : 'Cidade de Maputo'
  const initialDistrict = user?.district || (getDistrictsForProvince(initialProvince)[0] || 'KaMpfumo')
  const initialStation = user?.station || user?.unit || (getUnitsForDistrict(initialProvince, initialDistrict, 'PRM')[0] || '1.ª Esquadra da PRM')

  const [formData, setFormData] = useState({
    code: `MOD3-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
    institution: 'PRM',
    periodicity: 'Mensal',
    period: 'Outubro 2026',
    referencePeriod: '01 – 31 Outubro 2026',
    province: initialProvince,
    district: initialDistrict,
    reportingUnit: initialStation,
    responsibleUnit: initialStation,
    collectionDate: new Date().toISOString().slice(0, 10),
    category: 'prevenção e sensibilização',
    activityType: 'Sessões de sensibilização comunitária e fiscalização preventiva',
    incidenceArea: 'Urbana',
    plannedActivities: 12,
    realizedActivities: 10,
    executionRate: 83.3,
    occurrences: 5,
    previousOccurrences: 6,
    variationPct: -16.7,
    trend: 'Melhoria',
    interinstitutionalCoordination: 'Adequada',
    resourceAvailability: 'Parcialmente adequada',
    constraints: 'Material de apoio; disponibilidade de pessoal',
    communityImpact: 'Baixo',
    priority: 'Média',
    alertsSummary: 'Registos administrativos de acompanhamento regular',
    institutionalResponse: 'Consolidar relatório de execução com serviços de patrulhamento',
    responseState: 'Em tratamento',
    sourceReference: 'SIM-M3-FONTE-001',
    verificationStatus: 'Pendente',
    confidence: 'Média',
    analyticalPriority: 'Prioritária',
    recommendation: 'Regularizar comprovativos administrativos e rever logística.',
    requiredProduct: 'Relatório',
    status: 'Rascunho',
    notes: '',
  })

  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const updated = { ...prev, [name]: value }
      if (name === 'plannedActivities' || name === 'realizedActivities') {
        const planned = Number(name === 'plannedActivities' ? value : prev.plannedActivities) || 0
        const realized = Number(name === 'realizedActivities' ? value : prev.realizedActivities) || 0
        updated.executionRate = planned > 0 ? Math.round((realized / planned) * 1000) / 10 : 0
      }
      return updated
    })
  }

  const handleLoadExcelDemo = (index = 0) => {
    if (demoOperational[index]) {
      setFormData({
        ...demoOperational[index],
        code: `SIM-M3-${String(index + 1).padStart(3, '0')}`,
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (onSave) {
        await onSave({
          ...formData,
          id: formData.id || `opr-${Date.now()}`,
          plannedActivities: Number(formData.plannedActivities) || 0,
          realizedActivities: Number(formData.realizedActivities) || 0,
          occurrences: Number(formData.occurrences) || 0,
          previousOccurrences: Number(formData.previousOccurrences) || 0,
          executionRate: Number(formData.executionRate) || 0,
          updatedAt: new Date().toISOString(),
        })
      }
      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 4000)
    } catch (err) {
      console.error('Erro ao gravar registo operacional:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-[#0b213f] border border-[#0e2d54] rounded-2xl shadow-xl overflow-hidden text-slate-100">
      {/* Cabeçalho do Formulário Integrado */}
      <div className="bg-gradient-to-r from-[#0A2E1D] via-[#003B78] to-[#075CB5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#0e2d54]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Módulo 3 — Inteligência Operacional e Territorial
            </div>
            <h2 className="text-lg font-black text-white">
              Novo Registo de Inteligência Operacional (Formulário Direto)
            </h2>
            <p className="text-xs text-slate-200">
              Preenchimento direto no módulo sem janelas flutuantes • Planeamento, Meios e Constrangimentos
            </p>
          </div>
        </div>

        {/* Botões de Carga Rápida */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#B9DEFA] font-semibold">Exemplos Excel:</span>
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleLoadExcelDemo(idx)}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer border border-white/15"
              title={`Carregar dados de ${demoOperational[idx]?.province || `Ficha ${idx + 1}`}`}
            >
              Ficha {idx + 1} ({demoOperational[idx]?.province?.slice(0, 6) || `M3-${idx + 1}`})
            </button>
          ))}
        </div>
      </div>

      {savedSuccess && (
        <div className="m-5 p-3.5 bg-emerald-950/80 border border-emerald-500 rounded-xl flex items-center gap-3 text-emerald-200 text-sm animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          <span><strong>Registo Operacional guardado com sucesso!</strong> A taxa de execução e cobertura territorial foram recalculadas.</span>
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Grupo 1: Identificação */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">A</span>
            Identificação da Unidade e Período
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Código</label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Província *</label>
              <select
                name="province"
                value={formData.province}
                onChange={(e) => {
                  const prov = e.target.value
                  const dists = getDistrictsForProvince(prov)
                  const dist = dists[0] || ''
                  const units = getUnitsForDistrict(prov, dist, 'PRM')
                  setFormData((prev) => ({
                    ...prev,
                    province: prov,
                    district: dist,
                    reportingUnit: units[0] || '',
                    responsibleUnit: units[0] || '',
                  }))
                }}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Distrito *</label>
              <select
                name="district"
                value={formData.district}
                onChange={(e) => {
                  const dist = e.target.value
                  const units = getUnitsForDistrict(formData.province, dist, 'PRM')
                  setFormData((prev) => ({
                    ...prev,
                    district: dist,
                    reportingUnit: units[0] || '',
                    responsibleUnit: units[0] || '',
                  }))
                }}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white"
              >
                <option value="">-- Distrito --</option>
                {getDistrictsForProvince(formData.province).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Esquadra da PRM *</label>
              <select
                name="reportingUnit"
                value={formData.reportingUnit}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    reportingUnit: e.target.value,
                    responsibleUnit: e.target.value,
                  }))
                }
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white"
              >
                {getUnitsForDistrict(formData.province, formData.district, 'PRM').map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Área de Incidência</label>
              <select
                name="incidenceArea"
                value={formData.incidenceArea}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white"
              >
                {OPERATIONAL_INCIDENCE_AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Data da Recolha</label>
              <input
                type="date"
                name="collectionDate"
                value={formData.collectionDate}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-2.5 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Grupo 2: Operações e Execução */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">B</span>
            Execução de Actividades e Recursos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Categoria Operacional *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {OPERATIONAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Actividades Planeadas *</label>
              <input
                type="number"
                name="plannedActivities"
                min="0"
                value={formData.plannedActivities}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Actividades Realizadas *</label>
              <input
                type="number"
                name="realizedActivities"
                min="0"
                value={formData.realizedActivities}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-bold text-emerald-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Taxa de Realização</label>
              <div className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-bold flex items-center justify-between">
                <span>{formData.executionRate}%</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${formData.executionRate >= 80 ? 'bg-emerald-900/60 text-emerald-300' : 'bg-orange-900/60 text-orange-300'}`}>
                  {formData.executionRate >= 80 ? 'Conforme' : 'Atenção'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Coordenação Interinstitucional</label>
              <select
                name="interinstitutionalCoordination"
                value={formData.interinstitutionalCoordination}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {OPERATIONAL_COORDINATION_LEVELS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Disponibilidade de Recursos</label>
              <select
                name="resourceAvailability"
                value={formData.resourceAvailability}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {OPERATIONAL_AVAILABLE_RESOURCES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Estado da Resposta</label>
              <select
                name="responseState"
                value={formData.responseState}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {OPERATIONAL_RESPONSE_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grupo 3: Constrangimentos e Encaminhamento */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">C</span>
            Constrangimentos e Encaminhamento
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Constrangimentos Operacionais</label>
              <textarea
                name="constraints"
                value={formData.constraints}
                onChange={handleChange}
                rows={2}
                placeholder="Logística, comunicações, efectivos disponíveis..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Encaminhamento / Resposta Institucional</label>
              <textarea
                name="institutionalResponse"
                value={formData.institutionalResponse}
                onChange={handleChange}
                rows={2}
                placeholder="Reforço de efectivos, articulação interinstitucional..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Barra de Ações */}
        <div className="flex items-center justify-between pt-4 border-t border-[#0e2d54]">
          <div className="text-xs text-slate-400">
            * Campos obrigatórios para gravação institucional
          </div>
          <div className="flex items-center gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-[#075CB5] hover:bg-[#054C96] disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'A gravar...' : 'Guardar Registo Operacional'}</span>
            </button>
          </div>
        </div>

      </form>
    </div>
  )
}
