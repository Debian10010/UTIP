import React from 'react'
import {
  LayoutDashboard,
  Globe2,
  ShieldAlert,
  ShieldCheck,
  BrainCircuit,
  ClipboardList,
  MapPinned,
  FileBarChart,
  Bell,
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

  // 17 ITENS OFICIAIS DO MENU PRINCIPAL DO SISTEMA UTIP (SECÇÃO 7 DO PROMPT)
  const navItems = [
    // 1. Dashboard Principal (Painel Geral da UTIP)
    {
      id: 'national',
      label: '1. Dashboard Principal',
      sub: 'Painel Geral da UTIP',
      icon: LayoutDashboard,
      color: '#38bdf8',
      visible: true,
    },

    // 2. Módulo 1 — Inteligência Estratégica
    {
      id: 'strategic',
      label: '2. Módulo 1 — Estratégico',
      sub: 'Comando Distrital, Prov. e Nac.',
      icon: Globe2,
      color: '#3b82f6',
      badge: recordCounts?.strategic,
      visible: Boolean(canAccessModule(1)),
    },

    // 3. Módulo 2 — Inteligência Criminal (PRM e SERNIC)
    {
      id: 'criminal',
      label: '3. Módulo 2 — Criminal',
      sub: 'PRM Esquadras e SERNIC',
      icon: ShieldAlert,
      color: '#ef4444',
      badge: recordCounts?.criminal,
      visible: Boolean(canAccessModule(2)),
    },

    // 4. Módulo 3 — Inteligência Operacional
    {
      id: 'operational',
      label: '4. Módulo 3 — Operacional',
      sub: 'Esquadras da PRM & Supervisão',
      icon: ShieldCheck,
      color: '#10b981',
      badge: recordCounts?.operational,
      visible: Boolean(canAccessModule(3)),
    },

    // 5. Módulo 4 — Inteligência Digital e Tecnologia
    {
      id: 'digital',
      label: '5. Módulo 4 — Digital & IA',
      sub: 'Dados, Tecnologia e Integração',
      icon: BrainCircuit,
      color: '#a855f7',
      badge: recordCounts?.digital,
      visible: Boolean(canAccessModule(4)),
    },

    { divider: true, visible: true },

    // 6. Mapa Operacional e Criminal (Georreferenciação)
    {
      id: 'maps',
      label: '6. Mapa Operacional e Criminal',
      sub: 'Georreferenciação Nacional',
      icon: MapPinned,
      color: '#38bdf8',
      visible: true,
    },

    // 7. Ocorrências e Registos (Visão Consolidada)
    {
      id: 'records',
      label: '7. Ocorrências e Registos',
      sub: 'Visão Consolidada M1-M4',
      icon: ClipboardList,
      badge: recordCounts?.total,
      visible: true,
    },

    // 8. Análise e Produção de Inteligência
    {
      id: 'analysis',
      label: '8. Análise e Produção',
      sub: 'Matriz e Hipóteses Analíticas',
      icon: Target,
      color: '#C6A45C',
      visible: isAdmin || isExecutiveOrDirector || isAnalyst || userInst === 'UTIP',
    },

    // 9. Relatórios e Estatísticas
    {
      id: 'reports',
      label: '9. Relatórios e Estatísticas',
      sub: 'SIIP-UTIP Oficial e Infográficos',
      icon: FileBarChart,
      color: '#38bdf8',
      visible: true,
    },

    // 10. Base de Dados e Integração
    {
      id: 'import',
      label: '10. Base de Dados e Integração',
      sub: 'Ingestão e Sincronização Excel',
      icon: Database,
      color: '#C6A45C',
      visible:
        isAdmin ||
        isExecutiveOrDirector ||
        userInst === 'UTIP' ||
        hasPermission('insercao') ||
        hasPermission('administracao'),
    },

    { divider: true, visible: true },

    // 11. Investigação e Dossiês (SERNIC) - Regra: Esquadra PRM NÃO deve ver
    {
      id: 'dossiers',
      label: '11. Investigação e Dossiês',
      sub: 'Autos e Instrução SERNIC',
      icon: FolderLock,
      color: '#f87171',
      visible:
        userInst === 'SERNIC' ||
        userInst === 'UTIP' ||
        isExecutiveOrDirector ||
        isAdmin,
    },

    // 12. Comunicação Segura e Difusão
    {
      id: 'comms',
      label: '12. Comunicação Segura',
      sub: 'Difusão Criptografada e Alertas',
      icon: Radio,
      color: '#60a5fa',
      visible: true,
    },

    // 13. Gestão de Operações Policiais
    {
      id: 'operations',
      label: '13. Gestão de Operações',
      sub: 'Dispositivo e Patrulhamento',
      icon: Shield,
      color: '#34d399',
      visible: userInst === 'PRM' || userInst === 'UTIP' || isExecutiveOrDirector || isAdmin,
    },

    { divider: true, visible: true },

    // 14. Utilizadores e Perfis de Acesso
    {
      id: 'users',
      label: '14. Utilizadores e Perfis',
      sub: 'RBAC e Hierarquia Territorial',
      icon: Users,
      color: '#C6A45C',
      visible: isAdmin || hasPermission('administracao'),
    },

    // 15. Configurações do Sistema
    {
      id: 'settings',
      label: '15. Configurações do Sistema',
      sub: 'Governação e Parâmetros',
      icon: Settings,
      color: '#94a3b8',
      visible: isAdmin || hasPermission('administracao'),
    },

    // 16. Auditoria e Histórico de Actividade
    {
      id: 'audit',
      label: '16. Auditoria e Histórico',
      sub: 'Rastreabilidade e Logs',
      icon: History,
      color: '#e2e8f0',
      visible: isAuditor || isAdmin || isExecutiveOrDirector,
    },

    // 17. Ajuda e Suporte Institucional
    {
      id: 'help',
      label: '17. Ajuda e Suporte',
      sub: 'Manuais e Piquete UTIP',
      icon: HelpCircle,
      color: '#38bdf8',
      visible: true,
    },
  ]

  const instBadgeColors = {
    PRM: 'bg-blue-600/30 text-blue-300 border-blue-500/40',
    SERNIC: 'bg-red-600/30 text-red-300 border-red-500/40',
    UTIP: 'bg-sky-600/30 text-sky-300 border-sky-500/40',
    MINT: 'bg-amber-600/30 text-amber-300 border-amber-500/40',
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-2xs"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-64 bg-[#0a192c] text-white flex flex-col border-r border-[#1a3454] shadow-2xl transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header com Emblema Oficial de Moçambique */}
        <div className="p-4 border-b border-[#162f4c] flex items-center justify-between bg-[#081424]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#163A5F] to-[#0b1c30] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0 overflow-hidden p-0.5">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema da República de Moçambique"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <div className="font-black text-lg tracking-wider leading-none text-white flex items-center gap-2">
                UTIP
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#C6A45C]/20 text-[#C6A45C] border border-[#C6A45C]/30">
                  OFICIAL
                </span>
              </div>
              <div className="text-[10px] text-slate-300 font-bold uppercase leading-tight mt-1 tracking-wider">
                SISTEMA INTEGRADO DE<br />INTELIGÊNCIA POLICIAL
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            title="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation List com os 17 Itens Oficiais */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {navItems
            .filter((i) => i.visible !== false)
            .map((item, idx) => {
              if (item.divider) {
                return <div key={`div-${idx}`} className="my-2 border-t border-slate-800/80 mx-2" />
              }

              const Icon = item.icon
              const isSelected =
                currentPage === item.id ||
                (item.id === 'national' && currentPage === 'ministerio') ||
                (item.id === 'import' && currentPage === 'database')

              // Cores dinâmicas de acordo com o módulo / secção
              let activeClass = 'bg-[#1E60AA] text-white font-bold shadow-md border-l-4 border-[#38bdf8]'
              if (item.id === 'national' || item.id === 'ministerio') {
                activeClass = 'bg-[#0b335c] text-white font-bold shadow-md border-l-4 border-[#C6A45C]'
              } else if (item.id === 'operational') {
                activeClass = 'bg-[#0f4d36] text-white font-bold shadow-md border-l-4 border-[#10b981]'
              } else if (item.id === 'digital') {
                activeClass = 'bg-[#4a1d75] text-white font-bold shadow-md border-l-4 border-[#a855f7]'
              } else if (item.id === 'criminal' || item.id === 'dossiers') {
                activeClass = 'bg-[#7f1d1d] text-white font-bold shadow-md border-l-4 border-[#ef4444]'
              } else if (item.id === 'strategic') {
                activeClass = 'bg-[#0A2E5C] text-white font-bold shadow-md border-l-4 border-[#3b82f6]'
              }

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id)
                    onClose()
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-xs transition cursor-pointer ${
                    isSelected
                      ? activeClass
                      : 'text-slate-300 hover:bg-[#122842] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      size={17}
                      className="shrink-0"
                      style={{ color: isSelected ? '#ffffff' : item.color || '#94a3b8' }}
                    />
                    <div className="text-left truncate">
                      <div className="truncate font-semibold text-xs leading-tight">{item.label}</div>
                      {item.sub && (
                        <div className="text-[10px] text-slate-400 font-normal leading-tight truncate mt-0.5">
                          {item.sub}
                        </div>
                      )}
                    </div>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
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

        {/* Profile Footer com Identificação Institucional */}
        <div className="p-3 border-t border-[#162f4c] bg-[#071322] space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1E60AA] to-[#0A2E5C] border border-[#38bdf8]/40 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow">
              {user?.initials || user?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white truncate text-xs">{user?.name}</span>
                {user?.institution && (
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.2 rounded border ${
                      instBadgeColors[user.institution] || 'bg-slate-700 text-slate-300 border-slate-600'
                    }`}
                  >
                    {user.institution}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {user?.functionalProfile || user?.roleTitle || user?.positionTitle}
              </div>
              <div className="text-[10px] text-[#38bdf8] font-medium truncate flex items-center gap-1 mt-0.5">
                <span>{user?.province || 'Nacional'}</span>
                {user?.district && <span className="text-slate-400">/ {user.district}</span>}
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer"
              title="Terminar Sessão"
            >
              <LogOut size={16} />
            </button>
          </div>

          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema de Moçambique"
                className="w-3.5 h-3.5 object-contain"
              />
              <span>República de Moçambique</span>
            </div>
            <span className="font-mono text-[10px] text-[#C6A45C]">PRM · SERNIC · UTIP</span>
          </div>
        </div>
      </aside>
    </>
  )
}
