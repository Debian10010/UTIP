import React, { useState, useEffect } from 'react'
import {
  Bell,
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
  onOpenAI,
}) {
  const { user, logout, switchProfile, officialProfiles } = useAuth()
  const [timeStr, setTimeStr] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const day = now.getDate()
      const months = [
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro',
      ]
      const monthName = months[now.getMonth()]
      const year = now.getFullYear()
      const time = now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
      setTimeStr(`${day} de ${monthName} de ${year} | ${time}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="bg-[#0b1e33] text-white border-b border-[#1b395b] sticky top-0 z-30 shadow-lg">
      {/* Top Banner Institucional */}
      <div className="bg-[#071322] text-[#C6A45C] px-4 py-1 text-xs font-bold tracking-wider flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>SISTEMA INTEGRADO OPERACIONAL EM TEMPO REAL — MONGODB ATLAS</span>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-slate-300">
          <span>Perfil: <b>{user?.roleTitle || 'Administrador'}</b></span>
          <span>|</span>
          <span>UTIP · República de Moçambique</span>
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
            <div className="w-9 h-9 rounded-xl bg-[#163A5F] border border-[#C6A45C] flex items-center justify-center shadow shrink-0 overflow-hidden p-0.5">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema de Moçambique"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-sm md:text-base font-black text-white uppercase tracking-wide leading-tight">
                UTIP · SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL
              </div>
              <div className="text-xs text-sky-400 font-bold tracking-wider uppercase leading-tight">
                INFORMAÇÃO • ANÁLISE • PREVENÇÃO • ACÇÃO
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
            <div className="text-sm font-bold text-white">POLÍCIA DE MOÇAMBIQUE</div>
            <div className="text-xs text-slate-300 font-medium">
              MAIS INFORMAÇÃO • MAIS PREVENÇÃO • MAIS SEGURANÇA
            </div>
          </div>
        </div>

        {/* Right: Search, User Chip, Clock */}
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

          {/* Botão Assistente Inteligente UTIP */}
          <button
            type="button"
            onClick={onOpenAI}
            title="Abrir Assistente Inteligente UTIP (Cloud IA)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1d4ed8]/20 to-[#38bdf8]/20 hover:from-[#1d4ed8]/35 hover:to-[#38bdf8]/35 border border-[#38bdf8]/40 text-[#38bdf8] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Sparkles size={14} className="text-[#fbbf24] animate-pulse" />
            <span className="hidden sm:inline">Assistente IA</span>
          </button>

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
              <div className="absolute right-0 mt-2 w-56 bg-[#0f1c2e] text-slate-100 rounded-2xl shadow-2xl border border-[#1e3654] p-2 z-50 text-xs">
                <div className="p-2 border-b border-[#1e3654] mb-1">
                  <div className="font-bold text-white">{user?.name}</div>
                  <div className="text-[10px] text-slate-400">{user?.unit}</div>
                  <div className="text-[10px] font-mono text-[#38bdf8] mt-0.5">{user?.username} ({user?.province})</div>
                </div>

                {/* Alternar Perfil Oficial (8 Perfis da PRM) */}
                <div className="px-2 py-1.5 border-b border-[#1e3654] space-y-1">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#C6A45C]">
                    Alternar Perfil Oficial (8 Perfis):
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {(officialProfiles || []).map((p) => (
                      <button
                        key={p.username}
                        onClick={() => {
                          switchProfile(p.username)
                          setShowUserMenu(false)
                        }}
                        className={`w-full text-left px-2 py-1 rounded text-[10px] truncate block transition ${
                          user?.username === p.username
                            ? 'bg-[#163A5F] text-[#C6A45C] font-bold'
                            : 'text-slate-300 hover:bg-[#162a45]'
                        }`}
                      >
                        {p.roleTitle}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    onNavigate('governance')
                    setShowUserMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-[#162a45] hover:text-white font-medium cursor-pointer"
                >
                  <Settings size={14} className="text-slate-400" />
                  <span>Configurações & Governação</span>
                </button>

                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    logout()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-950/40 hover:text-red-300 font-bold cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Terminar Sessão</span>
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
