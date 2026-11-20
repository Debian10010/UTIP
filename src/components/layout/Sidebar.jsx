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
  Upload,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  recordCounts,
}) {
  const { logout, user, canAccessModule, hasPermission, isMinisterial } = useAuth()

  const navItems = [
    // 1. Dashboards Institucionais
    {
      id: 'ministerio',
      label: 'Ministério do Interior',
      sub: 'Painel Executivo Ministerial (Decisão Superior)',
      icon: Shield,
      color: '#C6A45C',
      badge: 'MINT',
      visible: Boolean(typeof isMinisterial === 'function' ? isMinisterial() : false) || user?.role === 'admin_nacional',
    },
    {
      id: 'national',
      label: 'Painel Geral UTIP',
      sub: 'Centro de Acompanhamento Interno',
      icon: LayoutDashboard,
      color: '#38bdf8',
      visible: true,
    },

    // 2. Módulos Operacionais e Especializados
    {
      id: 'strategic',
      label: 'Módulo 1',
      sub: 'Inteligência Estratégica (Comando/Analistas)',
      icon: Globe2,
      color: '#3b82f6',
      badge: recordCounts?.strategic,
      visible: Boolean(typeof canAccessModule === 'function' ? canAccessModule(1) : true),
    },
    {
      id: 'criminal',
      label: 'Módulo 2',
      sub: 'Inteligência Criminal (PRM & SERNIC)',
      icon: ShieldAlert,
      color: '#ef4444',
      badge: recordCounts?.criminal,
      visible: Boolean(typeof canAccessModule === 'function' ? canAccessModule(2) : true),
    },
    {
      id: 'operational',
      label: 'Módulo 3',
      sub: 'Operacional e Territorial (Esquadras/Distritos)',
      icon: ShieldCheck,
      color: '#10b981',
      badge: recordCounts?.operational,
      visible: Boolean(typeof canAccessModule === 'function' ? canAccessModule(3) : true),
    },
    {
      id: 'digital',
      label: 'Módulo 4',
      sub: 'Inteligência Integrada, Dados e IA',
      icon: BrainCircuit,
      color: '#a855f7',
      badge: recordCounts?.digital,
      visible: Boolean(typeof canAccessModule === 'function' ? canAccessModule(4) : true),
    },
    {
      id: 'import',
      label: 'Importar Dados',
      sub: 'Módulos 1, 2 e 3 — Excel',
      icon: Upload,
      color: '#C6A45C',
      visible: Boolean(typeof hasPermission === 'function' ? hasPermission('insercao') || hasPermission('administracao') : false) || user?.role === 'admin_nacional',
    },

    { divider: true, visible: true },

    // 3. Ferramentas Integradas e Governação
    {
      id: 'records',
      label: 'Registos Integrados',
      icon: ClipboardList,
      badge: recordCounts?.total,
      visible: true,
    },
    {
      id: 'maps',
      label: 'Mapas e Georreferência',
      icon: MapPinned,
      color: '#38bdf8',
      visible: true,
    },
    {
      id: 'reports',
      label: 'Relatórios Integrados',
      icon: FileBarChart,
      visible: true,
    },
    {
      id: 'alerts',
      label: 'Alertas e Notificações',
      icon: Bell,
      badge: recordCounts?.alerts !== undefined ? recordCounts.alerts : 6,
      badgeRed: true,
      visible: true,
    },
    {
      id: 'users',
      label: 'Gestão de Utilizadores',
      sub: 'Hierarquia PRM / SERNIC / MINT',
      icon: Users,
      visible: Boolean(typeof hasPermission === 'function' ? hasPermission('administracao') : false) || user?.role === 'admin_nacional',
    },
    {
      id: 'settings',
      label: 'Configurações do Sistema',
      icon: Settings,
      visible: Boolean(typeof hasPermission === 'function' ? hasPermission('administracao') : false) || user?.role === 'admin_nacional',
    },
  ]

  const instBadgeColors = {
    PRM: 'bg-blue-600/30 text-blue-300 border-blue-500/40',
    SERNIC: 'bg-red-600/30 text-red-300 border-red-500/40',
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

      {/* Sidebar container with Dark Navy Institutional Theme */}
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
                UNIDADE TÉCNICA DE<br />INTELIGÊNCIA POLICIAL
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

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {navItems.filter((i) => i.visible !== false).map((item, idx) => {
            if (item.divider) {
              return <div key={idx} className="my-2 border-t border-slate-800/80 mx-2" />
            }

            const Icon = item.icon
            const isSelected = currentPage === item.id

            // Custom active styles depending on the module
            let activeClass = 'bg-[#1E60AA] text-white font-bold shadow-md border-l-4 border-[#38bdf8]'
            if (item.id === 'ministerio') {
              activeClass = 'bg-[#0A2E5C] text-white font-bold shadow-md border-l-4 border-[#C6A45C]'
            } else if (item.id === 'national') {
              activeClass = 'bg-[#0b335c] text-white font-bold shadow-md border-l-4 border-[#38bdf8]'
            } else if (item.id === 'operational') {
              activeClass = 'bg-[#0f4d36] text-white font-bold shadow-md border-l-4 border-[#10b981]'
            } else if (item.id === 'digital') {
              activeClass = 'bg-[#4a1d75] text-white font-bold shadow-md border-l-4 border-[#a855f7]'
            } else if (item.id === 'criminal') {
              activeClass = 'bg-[#7f1d1d] text-white font-bold shadow-md border-l-4 border-[#ef4444]'
            } else if (item.id === 'strategic') {
              activeClass = 'bg-[#0A2E5C] text-white font-bold shadow-md border-l-4 border-[#3b82f6]'
            }

            return (
              <button
                key={idx}
                onClick={() => {
                  onNavigate(item.id)
                  onClose()
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition cursor-pointer ${
                  isSelected
                    ? activeClass
                    : 'text-slate-300 hover:bg-[#122842] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    size={19}
                    className="shrink-0"
                    style={{ color: isSelected ? '#ffffff' : item.color || '#94a3b8' }}
                  />
                  <div className="text-left truncate">
                    <div className="truncate font-semibold text-xs leading-tight">{item.label}</div>
                    {item.sub && (
                      <div className="text-[11px] text-slate-300 font-normal leading-tight truncate mt-0.5 opacity-90">
                        {item.sub}
                      </div>
                    )}
                  </div>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black shrink-0 ${
                      item.badgeRed
                        ? 'bg-[#D01B28] text-white'
                        : isSelected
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

        {/* Profile Footer */}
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
                {user?.positionTitle || user?.roleTitle}
              </div>
              <div className="text-[10px] text-[#38bdf8] font-medium truncate flex items-center gap-1 mt-0.5">
                <span>{user?.province || 'Nacional'}</span>
                {user?.territorialLevel && user?.territorialLevel !== 'Nacional' && (
                  <span className="text-slate-400">· {user.territorialLevel}</span>
                )}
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
            <span className="font-mono text-[10px] text-[#C6A45C]">PRM · SERNIC · MINT</span>
          </div>
        </div>
      </aside>
    </>
  )
}
