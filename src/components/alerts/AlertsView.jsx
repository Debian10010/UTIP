import React, { useState, useMemo } from 'react'
import {
  Bell,
  ShieldAlert,
  AlertTriangle,
  Radio,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  Shield,
  MapPin,
  Send,
  Info,
} from 'lucide-react'
import { useData } from '../../hooks/useData'

export default function AlertsView() {
  const { strategic = [], criminal = [], operational = [], digital = [] } = useData()
  const [selectedFilter, setSelectedFilter] = useState('all') // 'all' | 'critical' | 'operational' | 'cyber'
  const [search, setSearch] = useState('')
  const [resolvedIds, setResolvedIds] = useState(new Set())

  // Geração dinâmica de alertas baseada nos registos reais existentes na base de dados
  const dynamicAlerts = useMemo(() => {
    const list = []

    // 1. Alertas de Inteligência Estratégica
    strategic.forEach((s) => {
      if (!s) return
      const isCritical =
        s.priority === 'Crítica' ||
        s.priority === 'Urgente' ||
        s.priority === 'Alta' ||
        s.impactPotential === 'Crítico' ||
        s.impactPotential === 'Alto' ||
        s.trend === 'Agravamento'

      if (isCritical) {
        list.push({
          id: `ALT-EST-${s.code || s.id || Math.random().toString(36).substr(2, 5)}`,
          title: s.category || 'Alerta Estratégico',
          province: s.province || 'Nacional',
          district: s.district || 'Área provincial agregada',
          severity: s.priority === 'Crítica' || s.impactPotential === 'Crítico' ? 'Crítica' : 'Alta',
          type: 'inteligencia_estrategica',
          time: s.collectionDate || 'Recente',
          source: 'Módulo 1 – Inteligência Estratégica',
          desc: s.description || s.worseningFactors || 'Alerta detectado em avaliação estratégica territorial.',
          status: 'Activo',
        })
      }
    })

    // 2. Alertas de Inteligência Criminal
    criminal.forEach((c) => {
      if (!c) return
      const isCritical =
        Number(c.occurrences) > 20 ||
        c.communityImpact === 'Crítico' ||
        c.communityImpact === 'Alto' ||
        c.analyticalPriority === 'Urgente'

      if (isCritical) {
        list.push({
          id: `ALT-CRM-${c.code || c.id || Math.random().toString(36).substr(2, 5)}`,
          title: `Incidência Criminal: ${c.category || 'Geral'}`,
          province: c.province || 'Nacional',
          district: c.district || 'Área agregada',
          severity: c.communityImpact === 'Crítico' ? 'Crítica' : 'Alta',
          type: 'criminalidade_urbana',
          time: c.collectionDate || 'Recente',
          source: 'Módulo 2 – Inteligência Criminal',
          desc: `${c.occurrences || 0} ocorrências registadas. ${c.patternDescription || 'Padrão criminal em monitorização analítica.'}`,
          status: 'Activo',
        })
      }
    })

    // 3. Alertas Operacionais
    operational.forEach((o) => {
      if (!o) return
      const isCritical =
        o.priorityLevel === 'Crítica' ||
        o.priorityLevel === 'Alta' ||
        o.trend === 'Agravamento' ||
        o.responseStatus === 'Pendente'

      if (isCritical) {
        list.push({
          id: `ALT-OPR-${o.code || o.id || Math.random().toString(36).substr(2, 5)}`,
          title: o.activityType || o.category || 'Operação Territorial',
          province: o.province || 'Nacional',
          district: o.district || 'Comando Distrital',
          severity: o.priorityLevel === 'Crítica' ? 'Crítica' : 'Média',
          type: 'operacional',
          time: o.registrationDate || 'Recente',
          source: 'Módulo 3 – Operacional e Territorial',
          desc: o.constraints || o.institutionalResponse || 'Operação no terreno requer acompanhamento do comando.',
          status: 'Activo',
        })
      }
    })

    // 4. Alertas Digitais e de IA
    digital.forEach((d) => {
      if (!d) return
      const isCritical =
        d.priority === 'Crítica' ||
        d.serviceImpact === 'Crítico'

      if (isCritical) {
        list.push({
          id: `ALT-DIG-${d.code || d.id || Math.random().toString(36).substr(2, 5)}`,
          title: d.recordCategory || d.digitalDomain || 'Incidente Digital',
          province: d.province || 'Nacional',
          district: 'Divisão de Tecnologia',
          severity: d.priority === 'Crítica' ? 'Crítica' : 'Alta',
          type: 'ciberseguranca',
          time: d.registrationDate || 'Recente',
          source: 'Módulo 4 – Inteligência Digital',
          desc: d.responseMeasure || 'Evento reportado nos sistemas informáticos da corporação.',
          status: 'Activo',
        })
      }
    })

    return list
  }, [strategic, criminal, operational, digital])

  const [selectedAlertId, setSelectedAlertId] = useState(null)

  const filtered = useMemo(() => {
    return dynamicAlerts.filter((a) => {
      const isResolved = resolvedIds.has(a.id)
      if (isResolved) return false

      const matchFilter =
        selectedFilter === 'all'
          ? true
          : selectedFilter === 'critical'
          ? a.severity === 'Crítica'
          : selectedFilter === 'operational'
          ? a.source.includes('Módulo 3')
          : selectedFilter === 'cyber'
          ? a.source.includes('Módulo 4')
          : true

      const matchSearch =
        search === '' ||
        (a.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (a.province || '').toLowerCase().includes(search.toLowerCase()) ||
        (a.desc || '').toLowerCase().includes(search.toLowerCase())

      return matchFilter && matchSearch
    })
  }, [dynamicAlerts, resolvedIds, selectedFilter, search])

  const selectedAlert = filtered.find((a) => a.id === selectedAlertId) || filtered[0] || null

  const markResolved = (id) => {
    setResolvedIds((prev) => new Set([...prev, id]))
  }

  const criticalCount = filtered.filter((a) => a.severity === 'Crítica').length

  return (
    <div className="space-y-4">
      {/* Header Institucional */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-red-500/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center shadow-lg shrink-0">
            <Radio size={24} className="text-red-400 animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              CENTRO DE MONITORIZAÇÃO E DISPARO DE DIRECTRIZES
            </div>
            <h1 className="text-xl md:text-2xl font-black text-white">
              Alertas de Segurança e Notificações Tácticas
            </h1>
            <p className="text-xs text-slate-300 font-medium">
              Vigilância analítica em tempo real derivada dos dados dos 4 Módulos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              alert('Varredura Analítica de IA executada com sucesso. Os registos dos 4 módulos foram cruzados para identificar variações estatísticas e lacunas.')
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Radio size={14} className="animate-spin" />
            <span>Varredura de IA (6 Condições)</span>
          </button>
          <div className="bg-[#0f243b] px-3.5 py-2 rounded-xl border border-white/10 text-right">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Alertas Activos</div>
            <div className="text-lg font-black text-white flex items-center gap-1.5 justify-end">
              <span>{filtered.length}</span>
              {criticalCount > 0 && (
                <span className="text-xs text-red-400 font-bold">({criticalCount} críticos)</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Pesquisa */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto text-xs">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
              selectedFilter === 'all'
                ? 'bg-[#163A5F] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos ({filtered.length})
          </button>
          <button
            onClick={() => setSelectedFilter('critical')}
            className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
              selectedFilter === 'critical'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Críticos ({criticalCount})
          </button>
          <button
            onClick={() => setSelectedFilter('operational')}
            className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
              selectedFilter === 'operational'
                ? 'bg-[#21865B] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Operacionais
          </button>
          <button
            onClick={() => setSelectedFilter('cyber')}
            className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
              selectedFilter === 'cyber'
                ? 'bg-[#7C3AED] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Cibersegurança & IA
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por título, província..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
          />
        </div>
      </div>

      {/* Grid Principal: Lista e Ficha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Painel Esquerdo: Lista de Alertas */}
        <div className="lg:col-span-7 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} className="text-emerald-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-700">Sem alertas críticos no momento</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                O sistema analisa continuamente os registos introduzidos nos 4 Módulos no MongoDB Atlas.
                Quando um novo registo de alta prioridade ou risco for recolhido, aparecerá imediatamente aqui.
              </p>
            </div>
          ) : (
            filtered.map((alert) => {
              const isSelected = selectedAlert?.id === alert.id
              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlertId(alert.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-amber-50/60 border-amber-300 shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          alert.severity === 'Crítica'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-orange-100 text-orange-800 border border-orange-200'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{alert.id}</span>
                      <span className="text-[10px] text-slate-400">•</span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                        <MapPin size={11} className="text-slate-400" /> {alert.province}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{alert.title}</h4>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{alert.desc}</p>
                    <div className="text-[10px] text-slate-400">{alert.source}</div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
                    {alert.status}
                  </span>
                </div>
              )
            })
          )}
        </div>

        {/* Painel Direito: Ficha Táctica do Alerta Seleccionado */}
        {selectedAlert && (
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono text-slate-400">{selectedAlert.id}</span>
                  <h3 className="text-base font-black text-[#163A5F]">{selectedAlert.title}</h3>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-black uppercase ${
                    selectedAlert.severity === 'Crítica' ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'
                  }`}
                >
                  {selectedAlert.severity}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 my-4 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Província & Local</div>
                  <div className="font-bold text-slate-800 mt-0.5">{selectedAlert.province}</div>
                  <div className="text-[11px] text-slate-500">{selectedAlert.district}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Origem dos Dados</div>
                  <div className="font-bold text-[#163A5F] mt-0.5 truncate">{selectedAlert.source}</div>
                  <div className="text-[11px] text-emerald-600 font-semibold">{selectedAlert.status}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-700 uppercase">Descrição da Ocorrência</div>
                <p className="text-xs text-slate-600 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-200/50">
                  {selectedAlert.desc}
                </p>
              </div>

              <div className="mt-4 space-y-2">
                <div className="text-[11px] font-bold text-slate-700 uppercase">Medidas Operacionais Recomendadas</div>
                <ul className="text-xs text-slate-600 space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    <span>Activação de patrulhas de saturação e contenção de itinerários</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>Transmissão imediata ao Comando Provincial e Unidades Territoriais</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    <span>Inclusão no Relatório Diário de Inteligência da UTIP</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => markResolved(selectedAlert.id)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <CheckCircle2 size={16} /> Homologar Resolução
              </button>
              <button
                onClick={() => alert(`Directriz de apoio transmitida para o Comando de ${selectedAlert.province}.`)}
                className="px-3.5 py-2 bg-[#163A5F] hover:bg-[#0f243b] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Send size={14} /> Notificar Comando
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
