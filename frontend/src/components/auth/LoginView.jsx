import React, { useState } from 'react'
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Zap,
  ChevronRight,
  Check,
  Handshake,
  Users,
  ShieldCheck,
  BarChart3,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

/* ─────────────────────────────────────────────────────────────────
   BANDEIRA OFICIAL DE MOÇAMBIQUE EM SVG COM FRISO DOURADO
   ───────────────────────────────────────────────────────────────── */
function MozambiqueFlag({ className = 'w-11 h-7' }) {
  return (
    <div className={`${className} rounded overflow-hidden shadow-lg border border-amber-400/40 shrink-0 relative select-none`}>
      <svg viewBox="0 0 450 300" className="w-full h-full">
        {/* 3 faixas horizontais principais: Verde, Preto, Amarelo */}
        <rect width="450" height="90" fill="#007A3D" />
        <rect y="90" width="450" height="30" fill="#FFFFFF" />
        <rect y="120" width="450" height="60" fill="#111111" />
        <rect y="180" width="450" height="30" fill="#FFFFFF" />
        <rect y="210" width="450" height="90" fill="#FCE300" />
        {/* Triângulo Isósceles Vermelho */}
        <polygon points="0,0 200,150 0,300" fill="#D21034" />
        {/* Estrela Amarela de 5 pontas */}
        <polygon
          points="65,115 75,145 105,145 80,165 90,195 65,175 40,195 50,165 25,145 55,145"
          fill="#FCE300"
        />
        {/* Detalhe representativo de livro e armas */}
        <line x1="52" y1="160" x2="88" y2="148" stroke="#111" strokeWidth="3.5" />
        <rect x="62" y="157" width="12" height="8" rx="1" fill="#111" />
      </svg>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   COMPONENTE PRINCIPAL: LOGIN VIEW REORGANIZADO
   ───────────────────────────────────────────────────────────────── */
export default function LoginView() {
  const { login, loading, authError, setAuthError, demoUsers } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [demoModeActive, setDemoModeActive] = useState(false)

  const safeSetAuthError = (err) => {
    if (typeof setAuthError === 'function') setAuthError(err)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      safeSetAuthError('Por favor preencha o nome de utilizador e a palavra-passe.')
      return
    }
    await login(username, password)
  }

  const fillCredentials = (u, p) => {
    setUsername(u)
    setPassword(p)
    safeSetAuthError(null)
  }

  return (
    <div className="w-screen min-h-screen bg-[#04121d] flex flex-col justify-between font-sans text-slate-100 select-none relative overflow-x-hidden">
      {/* ── CAMADA DE FUNDO COM GRADIENTE INSTITUCIONAL E FITAS NACIONAIS ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Gradiente Teatral Verde e Azul Profundo */}
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(ellipse at 25% 45%, #052e1f 0%, #031c13 35%, #04121d 75%, #020910 100%)',
          }}
        />

        {/* Ondas Decorativas Dinâmicas das Cores de Moçambique no Canto Inferior Esquerdo */}
        <svg
          className="absolute -bottom-16 -left-20 w-[600px] h-[340px] opacity-40 pointer-events-none"
          viewBox="0 0 600 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M-50,340 C150,300 240,210 380,260 C480,295 550,220 620,180 L620,340 Z"
            fill="#007A3D"
          />
          <path
            d="M-50,340 C140,290 230,190 370,240 C460,270 530,190 600,150 L600,165 C530,205 460,285 370,255 C230,205 140,305 -50,355 Z"
            fill="#FCE300"
          />
          <path
            d="M-50,340 C130,270 220,170 360,220 C440,250 510,170 580,130 L580,142 C510,182 440,262 360,232 C220,182 130,282 -50,352 Z"
            fill="#CE2028"
          />
        </svg>

        {/* Textura Cartográfica Suave de Grelha */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(242, 210, 27, 0.4) 1px, transparent 1px), radial-gradient(rgba(0, 168, 89, 0.3) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* ── CONTEÚDO PRINCIPAL (PAINEL ESQUERDO INSTITUCIONAL + PAINEL DIREITO AUTENTICAÇÃO) ── */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        {/* ══════════════════════════════════════════════════════════
            PAINEL INSTITUCIONAL ESQUERDO
            ══════════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-1/2 flex flex-col items-center text-center space-y-6">
          {/* Cabeçalho da República com Bandeira Nacional */}
          <div className="w-full flex items-center justify-start gap-3.5 pb-2">
            <MozambiqueFlag className="w-12 h-7" />
            <div className="text-left">
              <div className="text-[11px] sm:text-xs font-black tracking-widest text-[#F2D21B] uppercase leading-tight drop-shadow">
                REPÚBLICA DE MOÇAMBIQUE
              </div>
              <div className="text-xs sm:text-sm font-bold text-white tracking-wide leading-tight mt-0.5">
                POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE
              </div>
            </div>
          </div>

          {/* Emblema Oficial da PRM Fornecido pelo Utilizador */}
          <div className="w-full flex justify-center py-2">
            <div className="relative group transition-transform duration-300 hover:scale-105">
              <img
                src="/emblema-prm.png"
                alt="Emblema Oficial da Polícia da República de Moçambique"
                className="w-36 h-36 sm:w-44 sm:h-44 object-contain drop-shadow-2xl select-none"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = '/emblema-prm.jpg'
                }}
              />
            </div>
          </div>

          {/* Título Principal, Identificação UTIP e Descrição Centralizados */}
          <div className="w-full flex flex-col items-center justify-center text-center space-y-2.5 mx-auto">
            <div className="w-full text-center text-xl sm:text-2xl font-black uppercase text-white tracking-wider leading-snug drop-shadow-md">
              SISTEMA INTEGRADO DE
            </div>

            <div className="w-full text-center text-2xl sm:text-3xl lg:text-4xl font-black uppercase text-[#F2D21B] tracking-wide leading-tight drop-shadow-md">
              INTELIGÊNCIA POLICIAL
            </div>

            {/* Divisória com a Linha no Meio e o Título UTIP Centralizados */}
            <div className="flex items-center justify-center gap-3 w-full max-w-xs mx-auto py-1">
              <div className="h-[1.5px] bg-slate-500/50 flex-1 rounded-full"></div>
              <span className="text-white font-black tracking-widest text-base sm:text-lg">
                UTIP
              </span>
              <div className="h-[1.5px] bg-slate-500/50 flex-1 rounded-full"></div>
            </div>

            {/* Texto Descritivo Abaixo Centralizado */}
            <p className="w-full text-center text-xs sm:text-sm text-slate-300/90 max-w-md mx-auto leading-relaxed font-normal">
              Plataforma analítica de gestão de inteligência, cartografia territorial e conhecimento estratégico.
            </p>
          </div>

          {/* Três Pilares da Corporação: SERVIR, PROTEGER e UNIR */}
          <div className="w-full flex items-center justify-center gap-2.5 sm:gap-3.5 pt-2">
            {/* SERVIR */}
            <div className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#007A3D] text-white text-xs font-bold flex items-center gap-1.5 shadow-md border border-white/20 select-none tracking-wider">
              <Check size={14} className="stroke-[3]" />
              <span>SERVIR</span>
            </div>

            {/* PROTEGER */}
            <div className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#E5A910] text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md border border-white/20 select-none tracking-wider">
              <Handshake size={14} className="stroke-[2.5]" />
              <span>PROTEGER</span>
            </div>

            {/* UNIR */}
            <div className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#CE2028] text-white text-xs font-bold flex items-center gap-1.5 shadow-md border border-white/20 select-none tracking-wider">
              <Users size={14} className="stroke-[2.5]" />
              <span>UNIR</span>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════
            PAINEL DE AUTENTICAÇÃO DIREITO (CARTÃO ELEGANTE)
            ══════════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <div className="w-full max-w-[480px] bg-[#071523]/90 backdrop-blur-xl border border-[#1b344b] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
            {/* Topo do Cartão: Acesso Institucional e Sistema Online */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#007A3D] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm border border-emerald-400/30">
                <Lock size={12} className="stroke-[3]" />
                <span>ACESSO INSTITUCIONAL</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400"></span>
                <span>Sistema Online</span>
              </div>
            </div>

            {/* Título e Subtítulo da Autenticação */}
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Autenticação
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/80 leading-normal">
                Introduza as suas credenciais institucionais para aceder à plataforma.
              </p>
            </div>

            {/* Notificação de Erro (se houver) */}
            {authError && (
              <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                <span className="leading-snug font-medium">{authError}</span>
              </div>
            )}

            {/* Formulário de Login */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Campo: Nome de Utilizador */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  NOME DE UTILIZADOR
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      if (authError) safeSetAuthError(null)
                    }}
                    placeholder="Nome de utilizador"
                    className="w-full pl-10 pr-4 py-3 bg-[#0a1b2d] border border-[#1b344b] rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00A859] focus:ring-1 focus:ring-[#00A859] transition font-medium"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* Campo: Palavra-passe */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  PALAVRA-PASSE
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (authError) safeSetAuthError(null)
                    }}
                    placeholder="Palavra-passe"
                    className="w-full pl-10 pr-11 py-3 bg-[#0a1b2d] border border-[#1b344b] rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00A859] focus:ring-1 focus:ring-[#00A859] transition font-medium"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 transition cursor-pointer"
                    title={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Botão de Submissão com Destaque Institucional */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#008f50] via-[#007A3D] to-[#005e2e] hover:from-[#00a859] hover:to-[#007A3D] text-white rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 hover:shadow-emerald-900/50 transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer pt-3"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>A AUTENTICAR...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight size={16} />
                    <span>INICIAR SESSÃO</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Ambiente de Demonstração (Explicitamente Activado) */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDemoModeActive(!demoModeActive)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                    demoModeActive
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  <Zap size={13} className={demoModeActive ? 'fill-amber-400 text-amber-400' : 'text-slate-400'} />
                  <span>{demoModeActive ? 'Desactivar Modo de Demonstração' : 'Activar Ambiente de Demonstração'}</span>
                </button>
                {demoModeActive && (
                  <span className="text-[10px] text-amber-400 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    Perfis de Teste Activos
                  </span>
                )}
              </div>

              {demoModeActive && (
                <div className="space-y-1.5 mt-3 pt-2 border-t border-slate-800/80 animate-fadeIn">
                  <div className="text-[10px] text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1">
                    <span>Aviso: Perfis de simulação restritos a demonstração técnica e formação</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {(demoUsers || []).map((du) => (
                      <button
                        key={du.username}
                        type="button"
                        onClick={() => fillCredentials(du.username, du.password)}
                        className="p-2.5 rounded-xl bg-[#091a2b] hover:bg-[#0d2238] border border-[#1b344b] hover:border-[#00A859] transition flex items-center justify-between text-left group cursor-pointer shadow-sm"
                      >
                        <div className="min-w-0 pr-1">
                          <div className="text-xs font-bold text-slate-200 truncate group-hover:text-white leading-tight">
                            {du.roleTitle}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 truncate leading-tight mt-0.5">
                            {du.username} · {du.province}
                          </div>
                        </div>
                        <ChevronRight
                          size={13}
                          className="text-slate-500 group-hover:text-[#F2D21B] shrink-0 transition"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          RODAPÉ INFORMATIVO E DE CONFORMIDADE LEGAL EM TODA A LARGURA
          ══════════════════════════════════════════════════════════ */}
      <footer className="relative z-10 w-full bg-[#020b12]/95 border-t border-slate-800/80 py-3 px-4 sm:px-8 text-[11px] text-slate-400 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4 text-center md:text-left">
          {/* Item 1: Acesso Restrito */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Check size={13} className="text-emerald-400 stroke-[3]" />
            <span>
              Sistema de uso exclusivo autorizado · Acesso controlado por perfil institucional.
            </span>
          </div>

          <span className="hidden md:inline text-slate-600">|</span>

          {/* Item 2: Protecção Legal */}
          <div className="shrink-0 text-slate-400">
            Dados protegidos ao abrigo da Lei n.º 1/2017 de 12 de Janeiro — República de Moçambique
          </div>

          <span className="hidden md:inline text-slate-600">|</span>

          {/* Item 3: Identificação Oficial */}
          <div className="shrink-0 text-slate-400 font-medium">
            UTIP — Unidade Técnica de Inteligência Policial | República de Moçambique © 2026
          </div>
        </div>
      </footer>
    </div>
  )
}
