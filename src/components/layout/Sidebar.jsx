import React, { useState, useEffect, useMemo } from 'react'
import {
  LayoutDashboard,
  Globe2,
  ShieldAlert,
  ShieldCheck,
  BrainCircuit,
  ClipboardList,
  MapPinned,
  FileBarChart,
  Settings,
  Users,
  LogOut,
  X,
  Shield,
  Database,
  FolderLock,
  Radio,
  Target,
  History,
  HelpCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BarChart2,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  recordCounts,
}) {
  const { logout, user, canAccessModule, hasPermission } = useAuth()

  const userRole = user?.role || user?.functionalProfile || ''
  const userInst = user?.institution || 'PRM'
  const isAdmin =
    userRole === 'ADMINISTRADOR_NACIONAL_UTIP' ||
    userRole === 'admin_nacional' ||
    userRole === 'admin'
  const isExecutiveOrDirector =
    userRole === 'DIRECCAO_UTIP' ||
    userRole === 'dirigente_executivo' ||
    userInst === 'MINT'
  const isAuditor = userRole === 'AUDITOR' || hasPermission('auditoria')
  const isAnalyst =
    userRole.includes('ANALISTA') ||
    userRole === 'analista' ||
    userRole.includes('COMANDO_PROVINCIAL') ||
    userRole.includes('COMANDO_NACIONAL')

  // Estado para recolher a sidebar no computador (260px <-> 72px)
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Submenu do Módulo 4: expandido se estiver numa das páginas do Módulo 4
  const isModule4Active =
    currentPage === 'digital' ||
    currentPage === 'digital-estatisticos' ||
    currentPage === 'digital-analiticos'
  const [module4Expanded, setModule4Expanded] = useState(isModule4Active)

  useEffect(() => {
    if (isModule4Active) {
      setModule4Expanded(true)
    }
  }, [isModule4Active])

  // Itens secundários (6 a 17)
  const secondaryItemIds = useMemo(
    () => [
      'maps',
      'records',
      'analysis',
      'reports',
      'import',
      'database',
      'dossiers',
      'comms',
      'operations',
      'users',
      'settings',
      'governance',
      'audit',
      'help',
    ],
    []
  )

  // Grupo "Mais funcionalidades": começa recolhido, a menos que o utilizador esteja numa dessas páginas
  const isSecondaryActive = secondaryItemIds.includes(currentPage)
  const [secondaryExpanded, setSecondaryExpanded] = useState(isSecondaryActive)

  useEffect(() => {
    if (isSecondaryActive) {
      setSecondaryExpanded(true)
    }
  }, [isSecondaryActive])

  // ── ITENS PRINCIPAIS (SEMPRE VISÍVEIS: 1 A 5) ─────────────────────────────
  const primaryNavItems = [
    {
      id: 'national',
      label: '1. Dashboard Principal',
      tooltip: 'Painel Geral da UTIP',
      icon: LayoutDashboard,
      color: '#38bdf8',
      activeColor: 'bg-[#0b335c] text-white border-l-4 border-[#38bdf8]',
      visible: true,
    },
    {
      id: 'strategic',
      label: '2. Módulo 1 — Estratégico',
      tooltip: 'Inteligência Estratégica (Comando Distrital, Prov. e Nac.)',
      icon: Globe2,
      color: '#3b82f6',
      activeColor: 'bg-[#0A2E5C] text-white border-l-4 border-[#3b82f6]',
      badge: recordCounts?.strategic,
      visible: Boolean(canAccessModule(1)),
    },
    {
      id: 'criminal',
      label: '3. Módulo 2 — Criminal',
      tooltip: 'Inteligência Criminal (PRM Esquadras e SERNIC)',
      icon: ShieldAlert,
      color: '#ef4444',
      activeColor: 'bg-[#7f1d1d] text-white border-l-4 border-[#ef4444]',
      badge: recordCounts?.criminal,
      visible: Boolean(canAccessModule(2)),
    },
    {
      id: 'operational',
      label: '4. Módulo 3 — Operacional',
      tooltip: 'Inteligência Operacional (Esquadras da PRM e Supervisão)',
      icon: ShieldCheck,
      color: '#10b981',
      activeColor: 'bg-[#064e3b] text-white border-l-4 border-[#10b981]',
      badge: recordCounts?.operational,
      visible: Boolean(canAccessModule(3)),
    },
    {
      id: 'digital',
      label: '5. Módulo 4 — Digital e IA',
      tooltip: 'Dados Integrados, Tecnologia e IA',
      icon: BrainCircuit,
      color: '#C6A45C',
      activeColor: 'bg-[#3b2b10] text-white border-l-4 border-[#C6A45C]',
      badge: recordCounts?.digital,
      visible: Boolean(canAccessModule(4)),
      isModule4: true,
    },
  ]

  // ── ITENS SECUNDÁRIOS (6 A 17 — EXPANSÍVEIS NO GRUPO) ─────────────────────
  const secondaryNavItems = [
    {
      id: 'maps',
      label: '6. Mapa Operacional e Criminal',
      tooltip: 'Georreferenciação Nacional e Incidentes',
      icon: MapPinned,
      color: '#38bdf8',
      activeColor: 'bg-[#0b335c] text-white border-l-4 border-[#38bdf8]',
      visible: true,
    },
    {
      id: 'records',
      label: '7. Ocorrências e Registos',
      tooltip: 'Visão Consolidada M1-M4',
      icon: ClipboardList,
      color: '#94a3b8',
      activeColor: 'bg-[#1e293b] text-white border-l-4 border-slate-300',
      badge: recordCounts?.total,
      visible: true,
    },
    {
      id: 'analysis',
      label: '8. Análise e Produção',
      tooltip: 'Matriz e Hipóteses Analíticas',
      icon: Target,
      color: '#C6A45C',
      activeColor: 'bg-[#2a2415] text-white border-l-4 border-[#C6A45C]',
      visible: isAdmin || isExecutiveOrDirector || isAnalyst || userInst === 'UTIP',
    },
    {
      id: 'reports',
      label: '9. Relatórios e Estatísticas',
      tooltip: 'SIIP-UTIP Oficial e Infográficos',
      icon: FileBarChart,
      color: '#38bdf8',
      activeColor: 'bg-[#0b335c] text-white border-l-4 border-[#38bdf8]',
      visible: true,
    },
    {
      id: 'import',
      label: '10. Base de Dados e Integração',
      tooltip: 'Ingestão e Sincronização Excel',
      icon: Database,
      color: '#C6A45C',
      activeColor: 'bg-[#2a2415] text-white border-l-4 border-[#C6A45C]',
      visible:
        isAdmin ||
        isExecutiveOrDirector ||
        userInst === 'UTIP' ||
        hasPermission('insercao') ||
        hasPermission('administracao'),
    },
    {
      id: 'dossiers',
      label: '11. Investigação e Dossiês',
      tooltip: 'Autos e Instrução SERNIC',
      icon: FolderLock,
      color: '#f87171',
      activeColor: 'bg-[#5c1d1d] text-white border-l-4 border-[#f87171]',
      visible:
        userInst === 'SERNIC' ||
        userInst === 'UTIP' ||
        isExecutiveOrDirector ||
        isAdmin,
    },
    {
      id: 'comms',
      label: '12. Comunicação Segura',
      tooltip: 'Difusão Criptografada e Alertas',
      icon: Radio,
      color: '#60a5fa',
      activeColor: 'bg-[#1e3a8a] text-white border-l-4 border-[#60a5fa]',
      visible: true,
    },
    {
      id: 'operations',
      label: '13. Gestão de Operações',
      tooltip: 'Dispositivo e Patrulhamento',
      icon: Shield,
      color: '#34d399',
      activeColor: 'bg-[#064e3b] text-white border-l-4 border-[#34d399]',
      visible:
        userInst === 'PRM' ||
        userInst === 'UTIP' ||
        isExecutiveOrDirector ||
        isAdmin,
    },
    {
      id: 'users',
      label: '14. Utilizadores e Perfis',
      tooltip: 'Gestão Completa de Utilizadores e Perfis',
      icon: Users,
      color: '#C6A45C',
      activeColor: 'bg-[#2a2415] text-white border-l-4 border-[#C6A45C]',
      visible: isAdmin || isExecutiveOrDirector || hasPermission('administracao'),
    },
    {
      id: 'settings',
      label: '15. Configurações do Sistema',
      tooltip: 'Governação e Parâmetros Operacionais',
      icon: Settings,
      color: '#94a3b8',
      activeColor: 'bg-[#1e293b] text-white border-l-4 border-slate-300',
      visible: isAdmin || isExecutiveOrDirector || hasPermission('administracao'),
    },
    {
      id: 'audit',
      label: '16. Auditoria e Histórico',
      tooltip: 'Rastreabilidade e Logs de Actividade',
      icon: History,
      color: '#cbd5e1',
      activeColor: 'bg-[#1e293b] text-white border-l-4 border-slate-300',
      visible: isAuditor || isAdmin || isExecutiveOrDirector,
    },
    {
      id: 'help',
      label: '17. Ajuda e Suporte',
      tooltip: 'Manuais e Piquete UTIP',
      icon: HelpCircle,
      color: '#38bdf8',
      activeColor: 'bg-[#0b335c] text-white border-l-4 border-[#38bdf8]',
      visible: true,
    },
  ]

  const visibleSecondaryItems = secondaryNavItems.filter((i) => i.visible !== false)

  const handleItemClick = (id) => {
    onNavigate(id)
    if (onClose) onClose()
  }

  return (
    <>
      {/* Fundo escurecido em ecrãs móveis */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-2xs transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Contentor da Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 bg-[#0a192c] text-white flex flex-col border-r border-[#1a3454] shadow-2xl transition-all duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-[72px]' : 'lg:w-[260px]'} w-[260px]`}
      >
        {/* Cabeçalho da Sidebar (Sem selo OFICIAL) */}
        <div className="p-3.5 border-b border-[#162f4c] flex items-center justify-between bg-[#081424] h-14">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#163A5F] to-[#0b1c30] border border-[#C6A45C] flex items-center justify-center shadow shrink-0 overflow-hidden p-0.5">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema de Moçambique"
                className="w-full h-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="font-black text-sm tracking-wider leading-none text-white">
                  UTIP
                </div>
                <div className="text-[10px] text-slate-300 font-bold uppercase leading-tight mt-0.5 tracking-wide truncate">
                  Inteligência Policial
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Botão de fechar (mobile) */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
              title="Fechar menu"
              aria-label="Fechar menu"
            >
              <X size={18} />
            </button>

            {/* Botão de recolher/expandir (computador) */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
              title={isCollapsed ? 'Expandir barra lateral' : 'Recolher para ícones'}
              aria-label="Alternar barra lateral"
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
        </div>

        {/* Lista de Navegação com Scroll Interno Próprio */}
        <nav
          className="flex-1 overflow-y-auto py-3 px-2 space-y-1 select-none"
          style={{ scrollbarWidth: 'thin' }}
        >
          {/* ITENS PRINCIPAIS (1 A 5) */}
          {primaryNavItems
            .filter((item) => item.visible !== false)
            .map((item) => {
              const Icon = item.icon
              const isSelected =
                currentPage === item.id ||
                (item.id === 'national' && currentPage === 'ministerio') ||
                (item.isModule4 && isModule4Active)

              return (
                <div key={item.id} className="space-y-0.5">
                  <button
                    onClick={() => {
                      if (item.isModule4) {
                        setModule4Expanded(!module4Expanded)
                        handleItemClick('digital-estatisticos')
                      } else {
                        handleItemClick(item.id)
                      }
                    }}
                    title={item.tooltip || item.label}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer min-h-[44px] ${
                      isSelected
                        ? item.activeColor
                        : 'text-slate-300 hover:bg-[#122842] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        size={18}
                        className="shrink-0"
                        style={{ color: isSelected ? '#ffffff' : item.color }}
                      />
                      {!isCollapsed && (
                        <span className="truncate text-left leading-tight">
                          {item.label}
                        </span>
                      )}
                    </div>

                    {!isCollapsed && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[#163354] text-slate-200 border border-white/10'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.isModule4 && (
                          <ChevronDown
                            size={14}
                            className={`text-slate-400 transition-transform duration-200 ${
                              module4Expanded ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        )}
                      </div>
                    )}
                  </button>

                  {/* SUBMENU DO MÓDULO 4 (SEGUNDO SECÇÃO 5 DO PROMPT) */}
                  {item.isModule4 && module4Expanded && !isCollapsed && (
                    <div className="pl-6 pr-1 py-1 space-y-1 bg-[#071322]/60 rounded-xl border-l-2 border-[#C6A45C]/50 ml-3 my-1">
                      {/* a) Dados integrados estatísticos */}
                      <button
                        onClick={() => handleItemClick('digital-estatisticos')}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer text-left min-h-[38px] ${
                          currentPage === 'digital-estatisticos' || (currentPage === 'digital' && !isSecondaryActive)
                            ? 'bg-[#C6A45C]/20 text-[#C6A45C] font-bold border border-[#C6A45C]/40'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                        title="Indicadores quantitativos consolidados dos módulos 1, 2 e 3"
                      >
                        <BarChart2 size={14} className="shrink-0 text-[#C6A45C]" />
                        <span className="truncate">a) Dados integrados estatísticos</span>
                      </button>

                      {/* b) Dados integrados analíticos */}
                      <button
                        onClick={() => handleItemClick('digital-analiticos')}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer text-left min-h-[38px] ${
                          currentPage === 'digital-analiticos'
                            ? 'bg-[#a855f7]/25 text-[#d8b4fe] font-bold border border-[#a855f7]/40'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                        title="Leitura analítica dos dados, correlações, riscos e alertas"
                      >
                        <TrendingUp size={14} className="shrink-0 text-[#a855f7]" />
                        <span className="truncate">b) Dados integrados analíticos</span>
                      </button>
                    </div>
                  )}
                </div>
              )
            })}

          {/* BOTÃO EXPANSÍVEL: MAIS FUNCIONALIDADES (ITENS 6 A 17) */}
          {visibleSecondaryItems.length > 0 && (
            <div className="pt-2">
              <button
                onClick={() => setSecondaryExpanded(!secondaryExpanded)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-[#122842] transition cursor-pointer min-h-[40px] border border-white/5"
                title={secondaryExpanded ? 'Recolher outras funcionalidades' : 'Ver mais funcionalidades (itens 6 a 17)'}
              >
                <span className="truncate text-left">
                  {isCollapsed ? '...' : 'Mais funcionalidades'}
                </span>
                {!isCollapsed && (
                  <ChevronDown
                    size={15}
                    className={`text-slate-400 transition-transform duration-200 shrink-0 ${
                      secondaryExpanded ? 'rotate-180 text-white' : ''
                    }`}
                  />
                )}
              </button>

              {/* ITENS 6 A 17 (APARECEM QUANDO EXPANDIDO) */}
              {secondaryExpanded && (
                <div className="space-y-0.5 mt-1 pt-1 border-t border-white/5">
                  {visibleSecondaryItems.map((item) => {
                    const Icon = item.icon
                    const isSelected =
                      currentPage === item.id ||
                      (item.id === 'import' && currentPage === 'database') ||
                      (item.id === 'settings' && currentPage === 'governance')

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item.id)}
                        title={item.tooltip || item.label}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer min-h-[42px] ${
                          isSelected
                            ? item.activeColor
                            : 'text-slate-300 hover:bg-[#122842] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            size={16}
                            className="shrink-0"
                            style={{ color: isSelected ? '#ffffff' : item.color }}
                          />
                          {!isCollapsed && (
                            <span className="truncate text-left leading-tight">
                              {item.label}
                            </span>
                          )}
                        </div>

                        {!isCollapsed && item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold shrink-0 ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[#163354] text-slate-200 border border-white/10'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Rodapé da Sidebar: Apenas Avatar, Nome e Botão de Terminar Sessão */}
        <div className="p-3 border-t border-[#162f4c] bg-[#071322] shrink-0">
          <div className="flex items-center justify-between gap-2 min-h-[44px]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1E60AA] to-[#0A2E5C] border border-[#38bdf8]/40 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow">
                {user?.initials || user?.name?.charAt(0) || 'U'}
              </div>
              {!isCollapsed && (
                <div className="truncate min-w-0">
                  <div className="font-bold text-white text-xs truncate">
                    {user?.name || 'Administrador'}
                  </div>
                  <div className="text-[10px] text-sky-400 font-medium truncate">
                    {user?.province || 'Nacional'}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={logout}
              className="p-2 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
              title="Terminar Sessão"
              aria-label="Terminar Sessão"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
