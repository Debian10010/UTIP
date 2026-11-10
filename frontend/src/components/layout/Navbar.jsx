import { useTheme } from '../../hooks/useTheme'
import React, { useState, useEffect } from 'react'
import {
  Bell,
  Sun,
  Moon,
  Search,
  LayoutDashboard,
  MapPinned,
  ShieldAlert,
  BarChart3,
  FileBarChart,
  MessageSquare,
  Settings,
  Menu,
  ChevronRight,
  LogOut,
  Calendar,
  Sparkles,
  User,
  Shield,
  X,
  Clock,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Navbar({
  onToggleSidebar,
  currentPage,
  onNavigate,
  globalSearch,
  setGlobalSearch,
  activePageTitle,
}) {
  const { user, logout } = useAuth()
  const { theme, isDark, isLight, setTheme, toggleTheme } = useTheme()
  const [timeStr, setTimeStr] = useState('29 de Outubro de 2026 | 14:25')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const day = now.getDate()
      const months = ['Janeiro', 'Fevereiro', 'MarÃ§o', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
      const monthName = months[now.getMonth()]
      const year = now.getFullYear()
      const time = now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
      setTimeStr(`${day} de ${monthName} de ${year} | ${time}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  const demoAlerts = [
    { id: 1, type: 'CrÃ­tico', title: 'Incidente crÃ­tico detectado â€” Sistema de GestÃ£o', time: 'hÃ¡ 2 horas', mod: 'MÃ³dulo 4' },
    { id: 2, type: 'Alto', title: 'Dados com inconsistÃªncias â€” Base de Dados Nampula', time: 'hÃ¡ 4 horas', mod: 'MÃ³dulo 4' },
    { id: 3, type: 'MÃ©dio', title: 'DuplicaÃ§Ã£o de registos â€” Dados ZambÃ©zia', time: 'hÃ¡ 6 horas', mod: 'MÃ³dulo 4' },
    { id: 4, type: 'Resolvido', title: 'ServiÃ§o indisponÃ­vel (resolvido) â€” Sofala', time: 'hÃ¡ 8 horas', mod: 'MÃ³dulo 4' },
  ]

  return (
    <header className="bg-[#0b1e33] text-white border-b border-[#1b395b] sticky top-0 z-30 shadow-lg">
      {/* Top Banner de DemonstraÃ§Ã£o */}
      <div className="bg-[#071322] text-[#C6A45C] px-4 py-1 text-xs font-bold tracking-wider flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C6A45C] animate-pulse"></span>
          <span>DADOS SIMULADOS â€” NÃƒO REPRESENTAM ESTATÃSTICAS OFICIAIS</span>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-slate-300">
          <span>Perfil: <b>{user?.roleTitle || 'Administrador'}</b></span>
          <span>|</span>
          <span>UTIP Â· RepÃºblica de MoÃ§ambique</span>
        </div>
      </div>

      {/* Main Topbar */}
      <div className="px-4 py-3 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Emblema UTIP */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            title="Abrir menu"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#163A5F] border border-[#C6A45C] flex items-center justify-center shadow shrink-0">
              <Shield size={18} className="text-[#C6A45C]" />
            </div>
            <div>
              <div className="text-sm md:text-base font-black text-white uppercase tracking-wide leading-tight">
                UTIP Â· SISTEMA INTEGRADO DE INTELIGÃŠNCIA POLICIAL
              </div>
              <div className="text-xs text-sky-400 font-bold tracking-wider uppercase leading-tight">
                INFORMAÃ‡ÃƒO â€¢ ANÃLISE â€¢ PREVENÃ‡ÃƒO â€¢ ACÃ‡ÃƒO
              </div>
            </div>
          </div>
        </div>

        {/* Center: Flag & Motto */}
        <div className="hidden xl:flex items-center gap-3 px-3 py-1 bg-[#0f2844] border border-[#1e426a] rounded-xl">
          <div className="w-7 h-4.5 rounded overflow-hidden shadow-2xs border border-white/20 shrink-0">
            <svg viewBox="0 0 450 300" className="w-full h-full">
              <rect width="450" height="90" fill="#008000" />
              <rect y="90" width="450" height="30" fill="#FFFFFF" />
              <rect y="120" width="450" height="60" fill="#000000" />
              <rect y="180" width="450" height="30" fill="#FFFFFF" />
              <rect y="210" width="450" height="90" fill="#ffde00" />
              <polygon points="0,0 200,150 0,300" fill="#d21034" />
              <polygon points="65,115 75,145 105,145 80,165 90,195 65,175 40,195 50,165 25,145 55,145" fill="#ffde00" />
            </svg>
          </div>
          <div className="text-left leading-tight">
            <div className="text-sm font-bold text-white">POLÃCIA DE MOÃ‡AMBIQUE</div>
              <div className="text-xs text-slate-300 font-medium">
                MAIS INFORMAÃ‡ÃƒO â€¢ MAIS PREVENÃ‡ÃƒO â€¢ MAIS SEGURANÃ‡A
              </div>
          </div>
        </div>

        {/* Right: Search, Notifications, User Chip, Clock */}
        <div className="flex items-center gap-3">
          {/* Search box */}
          <div className="hidden md:flex items-center relative w-48 lg:w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Pesquisar no sistema..."
              className="w-full pl-9 pr-3 py-2 bg-[#08182a] border border-[#1f436d] rounded-full text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#C6A45C]"
            />
          </div>

          
          {/* Selector de Modo de ExibiÃ§Ã£o: Claro / Escuro */}
          <div className="flex items-center p-0.5 rounded-xl border border-white/15 bg-black/25 text-xs font-semibold select-none shadow-inner">
            <button
              type="button"
              onClick={() => setTheme('light')}
              title="Mudar para Modo Claro"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                isLight
                  ? 'bg-amber-400 text-slate-900 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sun size={13} className={isLight ? 'text-slate-900' : 'text-amber-400'} />
              <span className="text-[11px]">Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              title="Mudar para Modo Escuro"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                isDark
                  ? 'bg-[#1890FF] text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Moon size={13} className={isDark ? 'text-white' : 'text-blue-400'} />
              <span className="text-[11px]">Escuro</span>
            </button>
          </div>

          {/* Notifications with Red Badge */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer relative"
              title="Alertas e NotificaÃ§Ãµes"
            >
              <Bell size={18} />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#0b1e33]">
                3
              </span>
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 animate-fade-in text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2 font-bold text-[#163A5F]">
                  <span>Alertas Recentes (3)</span>
                  <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-700">
                    <X size={14} />
                  </button>
                </div>
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {demoAlerts.map((a) => (
                    <div key={a.id} className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold ${
                          a.type === 'CrÃ­tico' ? 'bg-red-600 text-white' : a.type === 'Alto' ? 'bg-orange-500 text-white' : a.type === 'Resolvido' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {a.type}
                        </span>
                        <span className="text-[9px] text-slate-400">{a.time}</span>
                      </div>
                      <div className="font-semibold text-slate-800 mt-1">{a.title}</div>
                      <div className="text-[10px] text-slate-500">{a.mod}</div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => {
                    onNavigate('records')
                    setShowNotifications(false)
                  }}
                  className="w-full mt-2 py-1.5 bg-[#163A5F] hover:bg-[#102A43] text-white rounded-lg text-center font-bold text-[11px]"
                >
                  Ver todos os registos â†’
                </button>
              </div>
            )}
          </div>

          {/* User Profile Chip */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-2 border-l border-white/10 hover:opacity-90 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#163A5F] border border-[#C6A45C] flex items-center justify-center text-xs font-bold text-white shadow">
                {user?.initials || 'UT'}
              </div>
              <div className="hidden sm:block text-left text-sm leading-tight">
                <div className="font-bold text-white">{user?.name || 'Admin UTIP'}</div>
                <div className="text-xs text-slate-300">{user?.roleTitle || 'Administrador'}</div>
              </div>
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 text-xs">
                <div className="p-2 border-b border-slate-100 mb-1">
                  <div className="font-bold text-slate-800">{user?.name}</div>
                  <div className="text-[10px] text-slate-500">{user?.unit}</div>
                  <div className="text-[10px] font-mono text-[#245B8F] mt-0.5">{user?.username}</div>
                </div>

                <button
                  onClick={() => {
                    onNavigate('governance')
                    setShowUserMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                >
                  <Settings size={14} className="text-slate-400" />
                  <span>ConfiguraÃ§Ãµes & GovernaÃ§Ã£o</span>
                </button>

                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    logout()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-bold cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Terminar SessÃ£o</span>
                </button>
              </div>
            )}
          </div>

          {/* Clock */}
          <div className="hidden xl:flex items-center gap-1.5 text-slate-300 text-sm font-mono pl-2 border-l border-white/10">
            <Clock size={15} className="text-[#C6A45C]" />
            <span>{timeStr}</span>
          </div>
        </div>
      </div>
    </header>
  )
}

