import React, { useState } from 'react'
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
} from 'lucide-react'

const DEMO_ALERTS = [
  {
    id: 'ALT-2026-001',
    title: 'Risco de Incursão Armada e Roubo em Vias Secundárias',
    province: 'Cabo Delgado',
    district: 'Mocímboa da Praia / Palma',
    severity: 'Crítica',
    type: 'alerta_critico',
    time: 'Há 18 min',
    source: 'Módulo 1 — Inteligência Estratégica',
    desc: 'Movimentações suspeitas detectadas ao longo do corredor secundário. Recomendada interdição temporária e patrulhamento conjunto PRM/FADM.',
    status: 'Activo',
  },
  {
    id: 'ALT-2026-002',
    title: 'Pico de Furtos e Roubos em Centros Comerciais',
    province: 'Cidade de Maputo',
    district: 'Distrito KaMpfumo',
    severity: 'Alta',
    type: 'criminalidade_urbana',
    time: 'Há 42 min',
    source: 'Módulo 2 — Inteligência Criminal',
    desc: 'Padrão recorrente de acções coordenadas em horário de fecho bancário. Desdobramento de patrulhas motorizadas rápidas em curso.',
    status: 'Activo',
  },
  {
    id: 'ALT-2026-003',
    title: 'Tentativa de Ataque de Força Bruta ao Servidor de Despacho',
    province: 'Nacional',
    district: 'Comando Geral PRM',
    severity: 'Alta',
    type: 'ciberseguranca',
    time: 'Há 1h 15min',
    source: 'Módulo 4 — Inteligência Digital',
    desc: '3.400 tentativas de login anómalo com origem em IPs externos. Regras perimetrais de firewall actualizadas.',
    status: 'Contido',
  },
  {
    id: 'ALT-2026-004',
    title: 'Défice de Meios Auto no Corredor de Sofala',
    province: 'Sofala',
    district: 'Dondo / Nhamatanda',
    severity: 'Média',
    type: 'deficit_operacional',
    time: 'Há 2h 30min',
    source: 'Módulo 3 — Operacional e Territorial',
    desc: '2 viaturas operacionais retidas para manutenção mecânica urgente. Rondas temporariamente asseguradas a pé e por motociclos.',
    status: 'Activo',
  },
  {
    id: 'ALT-2026-005',
    title: 'Intercepção de Carga Suspeita de Entorpecentes na EN1',
    province: 'Nampula',
    district: 'Murrupula',
    severity: 'Crítica',
    type: 'trafico_ilicito',
    time: 'Há 3h 10min',
    source: 'Módulo 2 — Inteligência Criminal',
    desc: 'Apreensão preliminar de substâncias ilícitas em posto de controlo intermitente. Inquérito aberto na PIC/SERNIC.',
    status: 'Em Investigação',
  },
  {
    id: 'ALT-2026-006',
    title: 'Tensão Comunitária em Concessão Mineira',
    province: 'Tete',
    district: 'Moatize',
    severity: 'Alta',
    type: 'inteligencia_estrategica',
    time: 'Há 4h 05min',
    source: 'Módulo 1 — Inteligência Estratégica',
    desc: 'Disputa entre comunidades locais e operadores de transporte de carvão. Activada mediação através do Comando Distrital.',
    status: 'Activo',
  },
  {
    id: 'ALT-2026-007',
    title: 'Fluxo Migratório Anómalo em Ponto Cego de Fronteira',
    province: 'Gaza',
    district: 'Chicualacuala',
    severity: 'Média',
    type: 'fronteiras',
    time: 'Há 5h 20min',
    source: 'Módulo 1 — Inteligência Estratégica',
    desc: 'Cruzamento não autorizado de fronteira identificado por patrulha mista. Reforço de vigias nas passagens tradicionais.',
    status: 'Monitorado',
  },
  {
    id: 'ALT-2026-008',
    title: 'Falha Temporária de Conexão VSAT no Posto Avançado',
    province: 'Niassa',
    district: 'Lago',
    severity: 'Baixa',
    type: 'ciberseguranca',
    time: 'Há 6h 15min',
    source: 'Módulo 4 — Inteligência Digital',
    desc: 'Queda de sinal durante trovoada. Comunicações comutadas para HF/VHF de emergência com sucesso.',
    status: 'Resolvido',
  },
  {
    id: 'ALT-2026-009',
    title: 'Alerta de Cheias e Impacto em Infra-estruturas Críticas',
    province: 'Zambézia',
    district: 'Maganja da Costa',
    severity: 'Alta',
    type: 'desastre_natural',
    time: 'Há 7h 40min',
    source: 'Módulo 1 — Inteligência Estratégica',
    desc: 'Subida do caudal do rio com risco de corte de ponte de acesso. PRM em prontidão de socorro com o INGD.',
    status: 'Activo',
  },
  {
    id: 'ALT-2026-010',
    title: 'Operação Stop Conjunta na Estrada Nacional nº 4',
    province: 'Província de Maputo',
    district: 'Matola / Moamba',
    severity: 'Média',
    type: 'operacional',
    time: 'Há 8h 10min',
    source: 'Módulo 3 — Operacional e Territorial',
    desc: 'Fiscalização de velocidade, viaturas clonadas e condução perigosa. 48 viaturas inspeccionadas, 3 mandados cumpridos.',
    status: 'Concluído',
  },
  {
    id: 'ALT-2026-011',
    title: 'Rede Transnacional de Tráfico de Espécies Protegidas',
    province: 'Manica',
    district: 'Sussundenga',
    severity: 'Alta',
    type: 'crimes_ambientais',
    time: 'Há 9h 00min',
    source: 'Módulo 2 — Inteligência Criminal',
    desc: 'Informação confirmada sobre intermediários em rota transfronteiriça com o Zimbabwe. Vigilância discreta em execução.',
    status: 'Em Investigação',
  },
  {
    id: 'ALT-2026-012',
    title: 'Tentativa de Extorsão Telefónica em Zonas Turísticas',
    province: 'Inhambane',
    district: 'Vilankulo',
    severity: 'Média',
    type: 'cibercrime',
    time: 'Há 11h 30min',
    source: 'Módulo 2 — Inteligência Criminal',
    desc: 'Uso indevido de nomes de entidades oficiais em chamadas falsas. Emissão de aviso público à comunidade e operadores turísticos.',
    status: 'Activo',
  },
]

export default function AlertsView() {
  const [filterSeverity, setFilterSeverity] = useState('')
  const [search, setSearch] = useState('')
  const [filterProvince, setFilterProvince] = useState('')
  const [selectedAlert, setSelectedAlert] = useState(DEMO_ALERTS[0])
  const [alerts, setAlerts] = useState(DEMO_ALERTS)

  const filtered = alerts.filter((a) => {
    const matchSearch =
      !search ||
      `${a.id} ${a.title} ${a.province} ${a.desc} ${a.source}`.toLowerCase().includes(search.toLowerCase())
    const matchSev = !filterSeverity || a.severity === filterSeverity
    const matchProv = !filterProvince || a.province === filterProvince
    return matchSearch && matchSev && matchProv
  })

  const markResolved = (id) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Resolvido' } : a))
    )
    if (selectedAlert?.id === id) {
      setSelectedAlert((prev) => ({ ...prev, status: 'Resolvido' }))
    }
  }

  return (
    <div className="space-y-4">
      {/* Header Institucional */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#C6A45C]/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-red-600 border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
            <Bell size={24} className="text-white animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
              CENTRO DE ALERTA RÁPIDO E COMUNICAÇÕES OPERACIONAIS
            </div>
            <h1 className="text-xl md:text-2xl font-black text-white">
              Alertas e Notificações de Segurança Nacional
            </h1>
            <p className="text-xs text-slate-300 font-medium">
              Monitorização contínua de ameaças críticas, desvios operacionais e incidentes nos 4 módulos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-bold flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            <span>12 Alertas Registados</span>
          </div>
        </div>
      </div>

      {/* Grid Principal: Lista de Alertas (7 cols) + Detalhe Táctico (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Painel Esquerdo: Lista */}
        <div className="lg:col-span-7 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col space-y-3">
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar por título, província ou código..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
              />
            </div>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="">Todas as Gravidades</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Média">Média</option>
              <option value="Baixa">Baixa</option>
            </select>
          </div>

          {/* Lista de Alertas */}
          <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
            {filtered.map((alert) => {
              const isSelected = selectedAlert?.id === alert.id
              const isCrit = alert.severity === 'Crítica'
              const isHigh = alert.severity === 'Alta'

              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-50/70 border-[#245B8F] shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isCrit
                          ? 'bg-red-100 text-red-600'
                          : isHigh
                          ? 'bg-orange-100 text-orange-600'
                          : 'bg-blue-100 text-blue-600'
                      }`}
                    >
                      {isCrit ? <ShieldAlert size={18} /> : <AlertTriangle size={18} />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-slate-500">{alert.id}</span>
                        <span
                          className={`text-[9.5px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            isCrit
                              ? 'bg-red-500 text-white'
                              : isHigh
                              ? 'bg-orange-500 text-white'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Clock size={11} /> {alert.time}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900 text-xs truncate mt-0.5">
                        {alert.title}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <MapPin size={12} className="text-[#C6A45C]" />
                        <span className="font-medium text-slate-700">{alert.province}</span>
                        <span className="text-slate-300">·</span>
                        <span className="truncate">{alert.source}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      alert.status === 'Resolvido'
                        ? 'bg-emerald-100 text-emerald-800'
                        : alert.status === 'Em Investigação'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>
              )
            })}
          </div>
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
                    selectedAlert.severity === 'Crítica'
                      ? 'bg-red-600 text-white'
                      : 'bg-orange-500 text-white'
                  }`}
                >
                  {selectedAlert.severity}
                </span>
              </div>

              {/* Informações Tácticas */}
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
                    <span>Transmissão imediata ao Comando Provincial e Unidades Especiais</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    <span>Inclusão no Relatório Diário de Inteligência da UTIP</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Acções de Comando */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => markResolved(selectedAlert.id)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <CheckCircle2 size={16} /> Homologar Resolução
              </button>
              <button
                onClick={() => alert(`Directriz de apoio enviada para ${selectedAlert.province} com prioridade máxima.`)}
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
