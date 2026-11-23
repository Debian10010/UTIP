import React, { useState } from 'react'
import {
  PlusCircle, Save, Check, RefreshCw, AlertCircle, FileSpreadsheet, ShieldAlert,
} from 'lucide-react'
import {
  PROVINCES,
  CRIMINAL_CATEGORIES,
  CRIMINAL_TRENDS,
  CRIMINAL_VERIFICATION_STATES,
  CRIMINAL_COMMUNITY_IMPACTS,
  CRIMINAL_CONFIDENCE_LEVELS,
  CRIMINAL_REQUIRED_PRODUCTS,
} from '../../constants'
import { getDistrictsForProvince, getUnitsForDistrict } from '../../constants/institutionalHierarchy'
import { useAuth } from '../../hooks/useAuth'
import { demoCriminal } from '../../services/demoData'

export default function CriminalInlineForm({ onSave, onCancel }) {
  const { user } = useAuth()
  const userInst = user?.institution === 'SERNIC' ? 'SERNIC' : 'PRM'
  const initialProvince = user?.province && user?.province !== 'Nacional' ? user.province : 'Cidade de Maputo'
  const initialDistrict = user?.district || (getDistrictsForProvince(initialProvince)[0] || 'KaMpfumo')
  const initialUnit = user?.unit || (getUnitsForDistrict(initialProvince, initialDistrict, userInst)[0] || '')

  const [formData, setFormData] = useState({
    code: `MOD2-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
    institution: userInst,
    periodicity: 'Mensal',
    period: 'Outubro 2026',
    referencePeriod: '01 – 31 Outubro 2026',
    province: initialProvince,
    district: initialDistrict,
    reportingUnit: initialUnit,
    responsibleUnit: initialUnit,
    collectionDate: new Date().toISOString().slice(0, 10),
    category: 'crimes contra património',
    subcategory: 'Contagem agregada de ocorrências patrimoniais',
    occurrences: 31,
    previousOccurrences: 26,
    variationPct: 19.2,
    trend: 'Aumentou',
    recurrentPattern: 'Em confirmação',
    patternDescription: 'Variação estatística sazonal em zonas de trânsito',
    temporalDistribution: 'Mensal',
    territorialDistribution: 'Província (nível agregado)',
    communityImpact: 'Moderado',
    damages: '250 000 MZN',
    casesForwarded: 18,
    casesResolved: 12,
    alertsIssued: 2,
    sourceReference: 'SIM-M2-FONTE-001',
    verificationStatus: 'Pendente',
    confidence: 'Média',
    analyticalPriority: 'Prioritária',
    recommendation: 'Conferir a consistência das contagens agregadas.',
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
      if (name === 'occurrences' || name === 'previousOccurrences') {
        const occ = Number(name === 'occurrences' ? value : prev.occurrences) || 0
        const prevOcc = Number(name === 'previousOccurrences' ? value : prev.previousOccurrences) || 0
        if (prevOcc > 0) {
          updated.variationPct = Math.round(((occ - prevOcc) / prevOcc) * 1000) / 10
          updated.trend = occ > prevOcc ? 'Aumentou' : (occ < prevOcc ? 'Diminuiu' : 'Estável')
        }
      }
      return updated
    })
  }

  const handleLoadExcelDemo = (index = 0) => {
    if (demoCriminal[index]) {
      setFormData({
        ...demoCriminal[index],
        code: `SIM-M2-${String(index + 1).padStart(3, '0')}`,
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
          id: formData.id || `crm-${Date.now()}`,
          occurrences: Number(formData.occurrences) || 0,
          previousOccurrences: Number(formData.previousOccurrences) || 0,
          casesForwarded: Number(formData.casesForwarded) || 0,
          casesResolved: Number(formData.casesResolved) || 0,
          alertsIssued: Number(formData.alertsIssued) || 0,
          updatedAt: new Date().toISOString(),
        })
      }
      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 4000)
    } catch (err) {
      console.error('Erro ao gravar recolha criminal:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-[#0b213f] border border-[#0e2d54] rounded-2xl shadow-xl overflow-hidden text-slate-100">
      {/* Cabeçalho do Formulário Integrado */}
      <div className="bg-gradient-to-r from-[#1C0A35] via-[#003B78] to-[#075CB5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#0e2d54]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white">
            <ShieldAlert className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
              Módulo 2 — Inteligência Criminal
            </div>
            <h2 className="text-lg font-black text-white">
              Nova Recolha de Inteligência Criminal (Formulário Direto)
            </h2>
            <p className="text-xs text-slate-200">
              Preenchimento direto no módulo sem janelas flutuantes • Ocorrências, Padrões e Resolução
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
              title={`Carregar dados de ${demoCriminal[idx]?.province || `Ficha ${idx + 1}`}`}
            >
              Ficha {idx + 1} ({demoCriminal[idx]?.province?.slice(0, 6) || `M2-${idx + 1}`})
            </button>
          ))}
        </div>
      </div>

      {savedSuccess && (
        <div className="m-5 p-3.5 bg-emerald-950/80 border border-emerald-500 rounded-xl flex items-center gap-3 text-emerald-200 text-sm animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          <span><strong>Recolha Criminal guardada com sucesso!</strong> Os gráficos de tendências e mapas foram sincronizados.</span>
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Grupo 1: Identificação */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">A</span>
            Identificação Territorial e Período
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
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
              <label className="block text-slate-300 font-semibold mb-1">Origem Institucional *</label>
              <select
                name="institution"
                value={formData.institution}
                onChange={(e) => {
                  const inst = e.target.value
                  const units = getUnitsForDistrict(formData.province, formData.district, inst)
                  setFormData((prev) => ({
                    ...prev,
                    institution: inst,
                    reportingUnit: units[0] || '',
                    responsibleUnit: units[0] || '',
                  }))
                }}
                className={`w-full font-bold border rounded-lg px-2.5 py-2 text-white ${
                  formData.institution === 'SERNIC'
                    ? 'bg-red-950/80 border-red-500'
                    : 'bg-blue-950/80 border-blue-500'
                }`}
              >
                <option value="PRM">PRM (Esquadra)</option>
                <option value="SERNIC">SERNIC (Unidade)</option>
              </select>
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
                  const units = getUnitsForDistrict(prov, dist, formData.institution)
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
                  const units = getUnitsForDistrict(formData.province, dist, formData.institution)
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
              <label className="block text-slate-300 font-semibold mb-1">
                {formData.institution === 'SERNIC' ? 'Unidade SERNIC *' : 'Esquadra PRM *'}
              </label>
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
                {getUnitsForDistrict(formData.province, formData.district, formData.institution).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grupo 2: Ocorrências e Tipologias */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">B</span>
            Estatísticas Criminais e Variação
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Categoria Criminal Agregada *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {CRIMINAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Ocorrências no Período *</label>
              <input
                type="number"
                name="occurrences"
                min="0"
                value={formData.occurrences}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Ocorrências no Período Anterior</label>
              <input
                type="number"
                name="previousOccurrences"
                min="0"
                value={formData.previousOccurrences}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Variação Calculada</label>
              <div className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-bold flex items-center justify-between">
                <span>{formData.variationPct > 0 ? `+${formData.variationPct}%` : `${formData.variationPct}%`}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${formData.variationPct > 0 ? 'bg-red-900/60 text-red-300' : 'bg-emerald-900/60 text-emerald-300'}`}>
                  {formData.trend}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Casos Encaminhados</label>
              <input
                type="number"
                name="casesForwarded"
                min="0"
                value={formData.casesForwarded}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Casos Concluídos / Resolvidos</label>
              <input
                type="number"
                name="casesResolved"
                min="0"
                value={formData.casesResolved}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-semibold text-emerald-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Alertas Analíticos Emitidos</label>
              <input
                type="number"
                name="alertsIssued"
                min="0"
                value={formData.alertsIssued}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white text-orange-400 font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Grupo 3: Padrões e Encaminhamento */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">C</span>
            Padrões Analíticos e Encaminhamento Tático
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Descrição do Padrão Agregado</label>
              <textarea
                name="patternDescription"
                value={formData.patternDescription}
                onChange={handleChange}
                rows={2}
                placeholder="Horários, locais e dinâmicas de reincidência..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Recomendação / Encaminhamento Tático</label>
              <textarea
                name="recommendation"
                value={formData.recommendation}
                onChange={handleChange}
                rows={2}
                placeholder="Reforço de patrulhamento, investigações dirigidas..."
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
              <span>{saving ? 'A gravar...' : 'Guardar Recolha Criminal'}</span>
            </button>
          </div>
        </div>

      </form>
    </div>
  )
}
