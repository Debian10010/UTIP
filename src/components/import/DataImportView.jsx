import React, { useState, useRef } from 'react'
import { Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, Loader2, ChevronRight, Info, Database, BrainCircuit, RefreshCw } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const MODULES = [
  {
    id: 1,
    label: 'Módulo 1 — Inteligência Estratégica',
    color: '#3b82f6',
    description: 'Importar registos estratégicos: temas, tendências, riscos, cenários e recomendações por província.',
    fields: ['Província', 'Tema estratégico principal', 'Tendência', 'Impacto potencial', 'Prioridade analítica'],
  },
  {
    id: 2,
    label: 'Módulo 2 — Inteligência Criminal',
    color: '#ef4444',
    description: 'Importar registos criminais: ocorrências, categorias, variações, padrões e distribuição territorial.',
    fields: ['Província', 'Categoria criminal agregada', 'Ocorrências', 'Variação %', 'Tendência observada'],
  },
  {
    id: 3,
    label: 'Módulo 3 — Inteligência Operacional e Territorial',
    color: '#10b981',
    description: 'Importar registos operacionais: actividades, taxas de execução, constrangimentos e resposta.',
    fields: ['Província', 'Categoria operacional', 'Actividades planeadas', 'Taxa de execução', 'Estado da resposta'],
  },
]

export default function DataImportView({ onImportSuccess }) {
  const { isDark } = useTheme()
  const [moduleStates, setModuleStates] = useState({
    1: { status: 'idle', file: null, result: null, error: null },
    2: { status: 'idle', file: null, result: null, error: null },
    3: { status: 'idle', file: null, result: null, error: null },
  })
  const [importingAll, setImportingAll] = useState(false)

  const fileRefs = { 1: useRef(), 2: useRef(), 3: useRef() }

  const handleFileSelect = (modId, file) => {
    if (!file) return
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setModuleStates(prev => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'error', error: 'Formato inválido. Selecione um ficheiro .xlsx ou .xls.' }
      }))
      return
    }
    setModuleStates(prev => ({
      ...prev,
      [modId]: { ...prev[modId], status: 'ready', file, result: null, error: null }
    }))
  }

  const uploadModule = async (modId) => {
    const state = moduleStates[modId]
    if (!state.file) return

    setModuleStates(prev => ({ ...prev, [modId]: { ...prev[modId], status: 'uploading' } }))

    try {
      const formData = new FormData()
      formData.append('file', state.file)
      formData.append('module', String(modId))

      const token = localStorage.getItem('utip_token')
      const res = await fetch('/api/ingest/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      const data = await res.json()

      if (data.success) {
        setModuleStates(prev => ({
          ...prev,
          [modId]: { ...prev[modId], status: 'success', result: data }
        }))
        if (onImportSuccess) onImportSuccess(modId, data)
      } else {
        throw new Error(data.message || 'Erro desconhecido')
      }
    } catch (err) {
      setModuleStates(prev => ({
        ...prev,
        [modId]: { ...prev[modId], status: 'error', error: err.message }
      }))
    }
  }

  const uploadAll = async () => {
    setImportingAll(true)
    for (const mod of MODULES) {
      if (moduleStates[mod.id].file && moduleStates[mod.id].status === 'ready') {
        await uploadModule(mod.id)
      }
    }
    setImportingAll(false)
  }

  const resetModule = (modId) => {
    setModuleStates(prev => ({
      ...prev,
      [modId]: { status: 'idle', file: null, result: null, error: null }
    }))
    if (fileRefs[modId]?.current) fileRefs[modId].current.value = ''
  }

  const hasAnyReady = Object.values(moduleStates).some(s => s.status === 'ready')

  const bg = isDark ? 'bg-[#061325]' : 'bg-[#F5F7FA]'
  const card = isDark ? 'bg-[#0d1f36] border-[#1a3454]' : 'bg-white border-slate-200'
  const text = isDark ? 'text-white' : 'text-slate-900'
  const sub = isDark ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className={`min-h-screen ${bg} p-6`}>
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1E60AA] to-[#0A2E5C] flex items-center justify-center shadow-lg">
            <Database className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-2xl font-black ${text}`}>Importação de Dados — Módulos 1, 2 e 3</h1>
            <p className={`text-sm ${sub}`}>Importe ficheiros Excel para alimentar o sistema UTIP e gerar relatórios automatizados com IA</p>
          </div>
        </div>

        {/* Info banner */}
        <div className="mb-6 p-4 rounded-xl border border-[#1E60AA]/30 bg-[#1E60AA]/10 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#1E60AA] shrink-0 mt-0.5" />
          <div className={`text-sm ${sub}`}>
            <strong className="text-[#1E60AA]">Formato esperado:</strong> Os ficheiros Excel devem seguir o modelo oficial UTIP com cabeçalhos na linha 4 e dados a partir da linha 5.
            Após a importação, o sistema processará automaticamente os dados com o motor de IA do Módulo 4.
          </div>
        </div>

        {/* Module upload cards */}
        <div className="grid gap-6 mb-6">
          {MODULES.map(mod => {
            const state = moduleStates[mod.id]
            return (
              <div key={mod.id} className={`rounded-2xl border p-6 ${card}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: mod.color + '20' }}>
                      <FileSpreadsheet className="w-5 h-5" style={{ color: mod.color }} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-base ${text}`}>{mod.label}</h3>
                      <p className={`text-xs ${sub} mt-0.5`}>{mod.description}</p>
                    </div>
                  </div>
                  {/* Status badge */}
                  {state.status === 'success' && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                      ✓ {state.result?.ingested} registos importados
                    </span>
                  )}
                  {state.status === 'error' && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                      ✗ Erro
                    </span>
                  )}
                </div>

                {/* Expected fields */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {mod.fields.map(f => (
                    <span key={f} className={`text-xs px-2 py-0.5 rounded-full border ${isDark ? 'border-slate-700 text-slate-400 bg-slate-800/50' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>
                      {f}
                    </span>
                  ))}
                </div>

                {/* Upload area */}
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    state.status === 'ready' ? 'border-[#1E60AA] bg-[#1E60AA]/5' :
                    state.status === 'success' ? 'border-emerald-500 bg-emerald-500/5' :
                    state.status === 'error' ? 'border-red-500 bg-red-500/5' :
                    isDark ? 'border-slate-700 hover:border-[#1E60AA]' : 'border-slate-300 hover:border-[#1E60AA]'
                  }`}
                  onClick={() => fileRefs[mod.id]?.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => {
                    e.preventDefault()
                    const file = e.dataTransfer.files[0]
                    if (file) handleFileSelect(mod.id, file)
                  }}
                >
                  <input
                    ref={fileRefs[mod.id]}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={e => handleFileSelect(mod.id, e.target.files[0])}
                  />
                  {state.status === 'uploading' ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-8 h-8 text-[#1E60AA] animate-spin" />
                      <p className={`text-sm font-medium ${sub}`}>A importar e processar dados…</p>
                    </div>
                  ) : state.status === 'success' ? (
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <p className="text-sm font-bold text-emerald-500">{state.result?.ingested} registos importados com sucesso</p>
                      {state.result?.errors?.length > 0 && (
                        <p className="text-xs text-amber-400">{state.result.errors.length} linha(s) com erros ignorada(s)</p>
                      )}
                    </div>
                  ) : state.status === 'ready' ? (
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="w-8 h-8 text-[#1E60AA]" />
                      <p className={`text-sm font-medium ${text}`}>{state.file.name}</p>
                      <p className={`text-xs ${sub}`}>Pronto para importar — clique para trocar o ficheiro</p>
                    </div>
                  ) : state.status === 'error' ? (
                    <div className="flex flex-col items-center gap-2">
                      <AlertTriangle className="w-8 h-8 text-red-400" />
                      <p className="text-sm font-medium text-red-400">{state.error}</p>
                      <p className={`text-xs ${sub}`}>Clique para tentar novamente</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-slate-400" />
                      <p className={`text-sm font-medium ${text}`}>Arraste o ficheiro aqui ou clique para seleccionar</p>
                      <p className={`text-xs ${sub}`}>Formato: .xlsx ou .xls · Máx. 20 MB</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 mt-4">
                  {(state.status === 'ready' || state.status === 'error') && (
                    <button
                      onClick={() => uploadModule(mod.id)}
                      disabled={state.status !== 'ready'}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white transition-all"
                      style={{ backgroundColor: state.status === 'ready' ? mod.color : '#94a3b8' }}
                    >
                      <BrainCircuit className="w-4 h-4" />
                      Importar e Processar com IA
                    </button>
                  )}
                  {(state.status !== 'idle') && (
                    <button
                      onClick={() => resetModule(mod.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${sub} hover:text-red-400 transition-colors`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reiniciar
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Import All button */}
        {hasAnyReady && (
          <div className="flex justify-end">
            <button
              onClick={uploadAll}
              disabled={importingAll}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#1E60AA] to-[#0A2E5C] shadow-lg hover:opacity-90 transition-opacity"
            >
              {importingAll ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              Importar Todos os Módulos Seleccionados
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
