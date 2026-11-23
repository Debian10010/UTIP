import React, { useState } from 'react'
import {
  PlusCircle, Save, Check, RefreshCw, AlertCircle, FileSpreadsheet, Shield, ArrowLeft,
} from 'lucide-react'
import {
  PROVINCES,
  STRATEGIC_CATEGORIES,
  STRATEGIC_TRENDS,
  STRATEGIC_TIME_HORIZONS,
  STRATEGIC_IMPACTS,
  STRATEGIC_PRIORITIES,
  STRATEGIC_VERIFICATION_STATES,
  STRATEGIC_CONFIDENCE_LEVELS,
  STRATEGIC_PRODUCTS,
} from '../../constants'
import { getDistrictsForProvince } from '../../constants/institutionalHierarchy'
import { useAuth } from '../../hooks/useAuth'
import { demoStrategic } from '../../services/demoData'

export default function StrategicInlineForm({ onSave, onCancel }) {
  const { user } = useAuth()
  const initialProvince = user?.province && user?.province !== 'Nacional' ? user.province : 'Maputo Cidade'
  const initialDistrict = user?.district || (getDistrictsForProvince(initialProvince)[0] || 'KaMpfumo')

  const [formData, setFormData] = useState({
    code: `MOD1-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
    periodicity: 'Mensal',
    period: 'Outubro 2026',
    referencePeriod: '01 – 31 Outubro 2026',
    province: initialProvince,
    district: initialDistrict,
    reportingUnit: user?.unit || 'Comando Distrital da PRM',
    collectionDate: new Date().toISOString().slice(0, 10),
    category: 'Segurança pública',
    description: '',
    trend: 'Agravamento',
    timeHorizon: 'Curto prazo',
    impactPotential: 'Moderado',
    strategicRisks: '',
    worseningFactors: '',
    mitigationFactors: '',
    affectedSectors: '',
    changesFromPreviousPeriod: '',
    likelyScenario: '',
    alternativeScenario: '',
    evidenceSources: '',
    verificationStatus: 'Pendente',
    sourceConfidence: 'Não avaliada',
    confidence: 'Média',
    priority: 'Prioritária',
    informationGaps: '',
    recommendation: '',
    requiredProduct: 'Relatório',
    status: 'Rascunho',
    notes: '',
  })

  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Preencher rapidamente com um dos registos do Excel de referência
  const handleLoadExcelDemo = (index = 0) => {
    if (demoStrategic[index]) {
      setFormData({
        ...demoStrategic[index],
        code: `SIM-M1-${String(index + 1).padStart(3, '0')}`,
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
          id: formData.id || `str-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        })
      }
      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 4000)
    } catch (err) {
      console.error('Erro ao gravar recolha estratégica:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-[#0b213f] border border-[#0e2d54] rounded-2xl shadow-xl overflow-hidden text-slate-100">
      {/* Cabeçalho do Formulário Integrado */}
      <div className="bg-gradient-to-r from-[#00224A] via-[#003B78] to-[#075CB5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#0e2d54]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white">
            <PlusCircle className="w-6 h-6 text-[#B9DEFA]" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B9DEFA]">
              Módulo 1 — Inteligência Estratégica
            </div>
            <h2 className="text-lg font-black text-white">
              Nova Recolha de Informação Estratégica (Formulário Direto)
            </h2>
            <p className="text-xs text-slate-200">
              Preenchimento direto no módulo sem janelas flutuantes • Conforme modelo oficial
            </p>
          </div>
        </div>

        {/* Botão de Carga Rápida de Dados Excel */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#B9DEFA] font-semibold">Exemplos Excel:</span>
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleLoadExcelDemo(idx)}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer border border-white/15"
              title={`Carregar dados de ${demoStrategic[idx]?.province || `Ficha ${idx + 1}`}`}
            >
              Ficha {idx + 1} ({demoStrategic[idx]?.province?.slice(0, 6) || `M1-${idx + 1}`})
            </button>
          ))}
        </div>
      </div>

      {savedSuccess && (
        <div className="m-5 p-3.5 bg-emerald-950/80 border border-emerald-500 rounded-xl flex items-center gap-3 text-emerald-200 text-sm animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          <span><strong>Recolha guardada com sucesso!</strong> Os indicadores, tabelas e infográficos foram atualizados em tempo real.</span>
        </div>
      )}

      {/* Formulário Principal */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Grupo 1: Identificação Institucional */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">A</span>
            Identificação da Ficha e Território
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Código do Registo</label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Província *</label>
              <select
                name="province"
                value={formData.province}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Distrito (Comando Distrital) *</label>
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                <option value="">-- Seleccionar Distrito --</option>
                {getDistrictsForProvince(formData.province).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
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
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Grupo 2: Avaliação Estratégica */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">B</span>
            Conteúdo e Dinâmicas Estratégicas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tema Estratégico Principal *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tendência Face ao Período Anterior</label>
              <select
                name="trend"
                value={formData.trend}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_TRENDS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Impacto Potencial</label>
              <select
                name="impactPotential"
                value={formData.impactPotential}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_IMPACTS.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Prioridade Analítica</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Descrição da Situação (Resumo Agregado) *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                required
                placeholder="Descreva as tendências e riscos estratégicos observados..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Riscos Estratégicos Identificados</label>
              <textarea
                name="strategicRisks"
                value={formData.strategicRisks}
                onChange={handleChange}
                rows={3}
                placeholder="Categorias de riscos e vulnerabilidades críticas..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Grupo 3: Cenários e Recomendações */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B9DEFA] flex items-center gap-2 border-b border-[#0e2d54] pb-2">
            <span className="w-5 h-5 rounded-full bg-[#075CB5] text-white flex items-center justify-center text-[10px]">C</span>
            Cenários Prospectivos e Encaminhamento
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Cenário Mais Provável</label>
              <textarea
                name="likelyScenario"
                value={formData.likelyScenario}
                onChange={handleChange}
                rows={2}
                placeholder="Evolução previsível a curto/médio prazo..."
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
                placeholder="Ações recomendadas para o Comando Geral e escalões provinciais..."
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Estado de Verificação</label>
              <select
                name="verificationStatus"
                value={formData.verificationStatus}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_VERIFICATION_STATES.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Confiança da Análise</label>
              <select
                name="confidence"
                value={formData.confidence}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_CONFIDENCE_LEVELS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Produto Pretendido</label>
              <select
                name="requiredProduct"
                value={formData.requiredProduct}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                {STRATEGIC_PRODUCTS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Estado da Ficha</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-[#071527] border border-[#0e2d54] rounded-lg px-3 py-2 text-white"
              >
                <option value="Rascunho">Rascunho</option>
                <option value="Em análise">Em análise</option>
                <option value="Validado">Validado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Barra de Ações do Formulário */}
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
              <span>{saving ? 'A gravar...' : 'Guardar Recolha Estratégica'}</span>
            </button>
          </div>
        </div>

      </form>
    </div>
  )
}
