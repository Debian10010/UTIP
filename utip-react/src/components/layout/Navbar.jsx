import React, { useState, useEffect } from 'react'
import {
  Bell,
  Search,
  Settings,
  Menu,
  LogOut,
  Sparkles,
  User,
  Users,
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  // Formato curto da data e hora, ex.: "24 Nov 2026, 06:51"
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const day = String(now.getDate()).padStart(2, '0')
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
      const monthName = months[now.getMonth()]
      const year = now.getFullYear()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      setTimeStr(`${day} ${monthName} ${year}, ${hours}:${minutes}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  // Etiqueta curta do cargo (ex.: "Ministro do Interior", "Analista", "Administrador")
  const shortRole = user?.roleTitle
    ? user.roleTitle.split('—')[0].trim()
    : user?.institution || 'Utilizador'

  return (
    <header className="bg-[#0b1e33] text-white border-b border-[#1b395b] sticky top-0 z-30 shadow-md">
      {/* Barra Única e Limpa */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-3 h-14">
        {/* Esquerda: Hambúrguer Móvel, Logótipo e Nome UTIP */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer transition min-w-[44px] min-h-[44px] flex items-center justify-center"
            title="Abrir menu lateral"
            aria-label="Abrir menu"
          >
            <Menu size={22} />
          </button>

          <div
            onClick={() => onNavigate('national')}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
            title="Dashboard Principal UTIP"
          >
            <div className="w-8 h-8 rounded-lg bg-[#163A5F] border border-[#C6A45C] flex items-center justify-center shadow shrink-0 overflow-hidden p-0.5 group-hover:scale-105 transition-transform">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema da República de Moçambique"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-base sm:text-lg font-black text-white tracking-wider">
              UTIP
            </span>
          </div>
        </div>

        {/* Centro: Campo Pesquisar no sistema (Sem sobreposição de ícone com texto) */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative w-full">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Pesquisar no sistema..."
              className="w-full pl-10 pr-4 py-1.5 bg-[#08182a] border border-[#1f436d] rounded-full text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#C6A45C] focus:border-[#C6A45C] transition"
            />
          </div>
        </div>

        {/* Direita: Pesquisa móvel, Notificações, Assistente IA, Utilizador e Relógio */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Botão de pesquisa móvel */}
          <button
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Pesquisar"
          >
            <Search size={18} />
          </button>

          {/* Notificações */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition relative"
              title="Notificações do sistema"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full" />
            </button>

            {/* Painel de Notificações */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 bg-[#0f1c2e] text-slate-100 rounded-2xl shadow-2xl border border-[#1e3654] p-3 z-50 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#1e3654] mb-2 font-bold text-white">
                  <span>Notificações</span>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-slate-400 hover:text-white p-0.5"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="p-2 bg-[#162a45]/60 rounded-xl border border-white/5">
                    <div className="font-semibold text-sky-400">Sistema Operacional</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Módulos 1, 2 e 3 em funcionamento e sincronizados.</div>
                  </div>
                  <div className="p-2 bg-[#162a45]/60 rounded-xl border border-white/5">
                    <div className="font-semibold text-amber-400">Segurança Territorial</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Relatórios distritais e provinciais validados.</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Botão Assistente IA */}
          <button
            type="button"
            onClick={onOpenAI}
            title="Abrir Assistente IA da UTIP"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1d4ed8]/20 to-[#38bdf8]/20 hover:from-[#1d4ed8]/35 hover:to-[#38bdf8]/35 border border-[#38bdf8]/40 text-[#38bdf8] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Sparkles size={14} className="text-[#fbbf24] animate-pulse" />
            <span className="hidden sm:inline">Assistente IA</span>
          </button>

          {/* Chip do Utilizador */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-2 border-l border-white/10 hover:opacity-90 cursor-pointer"
              title="Menu do utilizador"
            >
              <div className="w-8 h-8 rounded-full bg-[#163A5F] border border-[#C6A45C] flex items-center justify-center text-xs font-bold text-white shadow shrink-0">
                {user?.initials || 'UT'}
              </div>
              <div className="hidden sm:flex flex-col items-start leading-tight">
                <span className="font-bold text-white text-xs max-w-[130px] truncate">
                  {user?.name || 'Administrador'}
                </span>
                <span className="text-[10px] text-sky-300 font-medium px-1.5 py-0.2 rounded bg-sky-950/60 border border-sky-500/30">
                  {shortRole}
                </span>
              </div>
            </button>

            {/* Menu Suspenso do Utilizador */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-[#0f1c2e] text-slate-100 rounded-2xl shadow-2xl border border-[#1e3654] p-2 z-50 text-xs">
                <div className="p-2 border-b border-[#1e3654] mb-1">
                  <div className="font-bold text-white truncate">{user?.name}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{shortRole}</div>
                  <div className="text-[10px] font-mono text-sky-400 mt-0.5">
                    {user?.username} ({user?.province || 'Nacional'})
                  </div>
                </div>

                {/* Gestão de Utilizadores e Perfis (Acesso directo de Administração) */}
                <button
                  onClick={() => {
                    onNavigate('users')
                    setShowUserMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-200 hover:bg-[#162a45] hover:text-white font-medium cursor-pointer transition text-left"
                >
                  <Users size={14} className="text-[#C6A45C]" />
                  <span>Utilizadores e Perfis</span>
                </button>

                {/* Configurações do Sistema */}
                <button
                  onClick={() => {
                    onNavigate('settings')
                    setShowUserMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-200 hover:bg-[#162a45] hover:text-white font-medium cursor-pointer transition text-left"
                >
                  <Settings size={14} className="text-slate-400" />
                  <span>Configurações do Sistema</span>
                </button>

                {/* Alternar Perfil Oficial (8 Perfis da PRM) */}
                {officialProfiles && officialProfiles.length > 0 && (
                  <div className="px-2 py-1.5 border-t border-b border-[#1e3654] my-1 space-y-1">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-[#C6A45C]">
                      Alternar Perfil:
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-0.5 pr-1">
                      {officialProfiles.map((p) => (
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
                )}

                {/* Terminar Sessão */}
                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    logout()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-400 hover:bg-red-950/40 hover:text-red-300 font-bold cursor-pointer transition mt-1"
                >
                  <LogOut size={14} />
                  <span>Terminar Sessão</span>
                </button>
              </div>
            )}
          </div>

          {/* Data e Hora Formato Curto (Apenas em ecrãs médios e grandes) */}
          <div className="hidden lg:flex items-center gap-1.5 text-slate-300 text-xs font-mono pl-2 border-l border-white/10">
            <Clock size={14} className="text-[#C6A45C]" />
            <span>{timeStr}</span>
          </div>
        </div>
      </div>

      {/* Caixa de pesquisa móvel retráctil */}
      {mobileSearchOpen && (
        <div className="md:hidden px-4 pb-2.5 pt-1 border-t border-[#1b395b]/60 bg-[#08182a]">
          <div className="relative w-full">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Pesquisar no sistema..."
              autoFocus
              className="w-full pl-10 pr-4 py-2 bg-[#0b1e33] border border-[#1f436d] rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#C6A45C]"
            />
          </div>
        </div>
      )}
    </header>
  )
}
