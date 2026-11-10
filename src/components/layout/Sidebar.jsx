import React from 'react'
import { useTheme } from '../../hooks/useTheme'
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
  Sun,
  Moon,
  X,
  Shield,
  Layers,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  recordCounts,
  onOpenRecordModal,
}) {
  const { logout, user } = useAuth()
  const { theme, isDark, isLight, setTheme } = useTheme()

  const navItems = [
    {
      id: 'national',
      label: 'Painel Nacional',
      icon: LayoutDashboard,
      color: '#38bdf8',
    },
    {
      id: 'strategic',
      label: 'Módulo 1',
      sub: 'Inteligência Estratégica',
      icon: Globe2,
      color: '#3b82f6',
      badge: recordCounts?.strategic,
    },
    {
      id: 'criminal',
      label: 'Módulo 2',
      sub: 'Inteligência Criminal',
      icon: ShieldAlert,
      color: '#ef4444',
      badge: recordCounts?.criminal,
    },
    {
      id: 'operational',
      label: 'Módulo 3',
      sub: 'Inteligência Operacional e Territorial',
      icon: ShieldCheck,
      color: '#10b981',
      badge: recordCounts?.operational,
    },
    {
      id: 'digital',
      label: 'Módulo 4',
      sub: 'Inteligência Digital, Dados e IA',
      icon: BrainCircuit,
      color: '#a855f7',
      badge: recordCounts?.digital,
    },
    { divider: true },
    {
      id: 'records',
      label: 'Registos Integrados',
      icon: ClipboardList,
      badge: recordCounts?.total,
    },
    {
      id: 'maps',
      label: 'Mapas e Georreferência',
      icon: MapPinned,
      color: '#38bdf8',
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: FileBarChart,
    },
    {
      id: 'alerts',
      label: 'Alertas e Notificações',
      icon: Bell,
      badge: 12,
      badgeRed: true,
    },
    {
      id: 'users',
      label: 'Gestão de Utilizadores',
      icon: Users,
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: Settings,
    },
  ]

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
          {navItems.map((item, idx) => {
            if (item.divider) {
              return <div key={idx} className="my-2 border-t border-slate-800/80 mx-2" />
            }

            const Icon = item.icon
            const isSelected = currentPage === item.id

            // Custom active styles depending on the module
            let activeClass = 'bg-[#1e4976] text-white font-bold shadow-md border-l-4 border-[#38bdf8]'
            if (item.id === 'operational') {
              activeClass = 'bg-[#0f4d36] text-white font-bold shadow-md border-l-4 border-[#10b981]'
            } else if (item.id === 'digital') {
              activeClass = 'bg-[#3b1f5c] text-white font-bold shadow-md border-l-4 border-[#a855f7]'
            } else if (item.id === 'criminal') {
              activeClass = 'bg-[#5c1d1d] text-white font-bold shadow-md border-l-4 border-[#ef4444]'
            } else if (item.id === 'strategic') {
              activeClass = 'bg-[#183d69] text-white font-bold shadow-md border-l-4 border-[#3b82f6]'
            }

            return (
              <button
                key={idx}
                onClick={() => {
                  onNavigate(item.id)
                  onClose()
                }}
                className={`w-full flex items-center justify-between px-3 py-3 rounded-xl font-medium text-sm transition cursor-pointer ${
                  isSelected
                    ? activeClass
                    : 'text-slate-300 hover:bg-[#122842] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={20}
                    className="shrink-0"
                    style={{ color: isSelected ? '#ffffff' : item.color || '#94a3b8' }}
                  />
                  <div className="text-left truncate">
                    <div className="truncate font-semibold text-sm">{item.label}</div>
                    {item.sub && (
                      <div className="text-xs text-slate-400 font-normal leading-tight truncate mt-0.5">
                        {item.sub}
                      </div>
                    )}
                  </div>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-black shrink-0 ${
                      item.badgeRed
                        ? 'bg-red-500 text-white'
                        : isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-[#163354] text-slate-300 border border-white/10'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#162f4c] bg-[#071322] space-y-3">
          
          {/* Seletor de Tema: Claro / Escuro */}
          <div className="flex items-center justify-between p-1 rounded-xl bg-[#08182a]/70 border border-white/10 text-xs">
            <span className="text-[11px] font-semibold text-slate-400 pl-2">Tema:</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                  isLight ? 'bg-amber-400 text-slate-900 font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sun size={12} className={isLight ? 'text-slate-900' : 'text-amber-400'} />
                <span>Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                  isDark ? 'bg-[#1890FF] text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Moon size={12} className={isDark ? 'text-white' : 'text-blue-400'} />
                <span>Escuro</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="font-bold text-white truncate text-sm">{user?.name}</div>
              <div className="text-xs text-slate-400 truncate mt-0.5">{user?.roleTitle}</div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer"
              title="Terminar Sessão"
            >
              <LogOut size={18} />
            </button>
          </div>

          <div className="pt-2 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-300 font-bold text-xs">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema de Moçambique"
                className="w-4 h-4 object-contain"
              />
              <span>República de Moçambique</span>
            </div>
            <span className="font-mono text-slate-400 text-xs">v1.0</span>
          </div>
        </div>
      </aside>
    </>
  )
}
