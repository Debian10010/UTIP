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
   EMBLEMA OFICIAL DA POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE (PRM)
   Construção vetorial de alta definição fiel à insígnia institucional
   ───────────────────────────────────────────────────────────────── */
function PRMBadge({ size = 136 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-2xl select-none"
    >
      <defs>
        {/* Gradiente da Estrela Solar Dourada / Laranja */}
        <radialGradient id="sunburstGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA000" />
          <stop offset="70%" stopColor="#E65100" />
          <stop offset="100%" stopColor="#BF360C" />
        </radialGradient>

        {/* Gradiente da Orla Metálica */}
        <linearGradient id="metalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9E9E9E" />
          <stop offset="50%" stopColor="#E0E0E0" />
          <stop offset="100%" stopColor="#616161" />
        </linearGradient>

        {/* Gradiente do Disco Verde Central */}
        <radialGradient id="greenDiscGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00A859" />
          <stop offset="85%" stopColor="#007A3D" />
          <stop offset="100%" stopColor="#004D26" />
        </radialGradient>

        {/* Arco de texto superior para "POLÍCIA" */}
        <path id="arcPolicia" d="M 36,80 A 44,44 0 0 1 124,80" fill="none" />
        {/* Arco de texto inferior para "MOÇAMBIQUE" */}
        <path id="arcMocambique" d="M 32,80 A 48,48 0 0 0 128,80" fill="none" />
      </defs>

      {/* 24 Raios Solares Exteriores (Estrela com pontas alternadas Laranja / Preto) */}
      <g>
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i * 360) / 24
          const rad = (angle * Math.PI) / 180
          const x1 = 80 + 74 * Math.cos(rad)
          const y1 = 80 + 74 * Math.sin(rad)
          const angleNext = ((i + 0.5) * 360) / 24
          const radNext = (angleNext * Math.PI) / 180
          const x2 = 80 + 56 * Math.cos(radNext)
          const y2 = 80 + 56 * Math.sin(radNext)
          const isOrange = i % 2 === 0
          return (
            <polygon
              key={`ray-${i}`}
              points={`80,80 ${x1},${y1} ${x2},${y2}`}
              fill={isOrange ? 'url(#sunburstGrad)' : '#1A1A1A'}
              stroke="#D84315"
              strokeWidth="0.5"
            />
          )
        })}
      </g>

      {/* Anel Cinzento Exterior Dentado/Raiado */}
      <circle cx="80" cy="80" r="58" fill="url(#metalRingGrad)" stroke="#424242" strokeWidth="1" />

      {/* Friso Circular Preto com Texto da Corporação */}
      <circle cx="80" cy="80" r="53" fill="#111111" stroke="#212121" strokeWidth="1" />

      {/* Texto Arqueado Superior: POLÍCIA */}
      <text
        fontSize="11"
        fontWeight="900"
        fill="#FFFFFF"
        letterSpacing="2.5"
        textAnchor="middle"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <textPath href="#arcPolicia" startOffset="50%">
          POLÍCIA
        </textPath>
      </text>

      {/* Texto Arqueado Inferior: MOÇAMBIQUE */}
      <text
        fontSize="9.5"
        fontWeight="900"
        fill="#FFFFFF"
        letterSpacing="2"
        textAnchor="middle"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <textPath href="#arcMocambique" startOffset="50%">
          MOÇAMBIQUE
        </textPath>
      </text>

      {/* Disco Central Verde Oficial */}
      <circle cx="80" cy="80" r="39" fill="url(#greenDiscGrad)" stroke="#1B5E20" strokeWidth="1" />

      {/* Estrela de 5 Pontas Dourada */}
      <polygon
        points="80,48 84.5,62 99,62 87.5,70.5 92,84.5 80,75.5 68,84.5 72.5,70.5 61,62 75.5,62"
        fill="#FFD54F"
        stroke="#E65100"
        strokeWidth="1"
        opacity="0.95"
      />

      {/* Armas Cruzadas da Pátria (AK-47 e Enxada) */}
      <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.95">
        <line x1="62" y1="91" x2="98" y2="69" />
        <line x1="62" y1="69" x2="98" y2="91" />
      </g>
      <g stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round">
        <line x1="62" y1="91" x2="98" y2="69" />
        <line x1="62" y1="69" x2="98" y2="91" />
      </g>

      {/* Livro Branco Aberto (Símbolo de Educação e Lei) */}
      <polygon
        points="69,83 80,79 91,83 91,91 80,87 69,91"
        fill="#FFFFFF"
        stroke="#1A1A1A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="80" y1="79" x2="80" y2="87" stroke="#1A1A1A" strokeWidth="1" />
    </svg>
  )
}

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

  const [username, setUsername] = useState('admin.demo')
  const [password, setPassword] = useState('UTIP-Demo-2026!')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setAuthError('Por favor preencha o nome de utilizador e a palavra-passe.')
      return
    }
    await login(username, password)
  }

  const fillCredentials = (u, p) => {
    setUsername(u)
    setPassword(p)
    setAuthError(null)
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
        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
          {/* Cabeçalho da República com Bandeira Nacional */}
          <div className="flex items-center gap-3.5 pb-2">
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

          {/* Emblema Oficial Centralizado */}
          <div className="w-full flex justify-center py-2">
            <div className="relative group p-1 transition-transform duration-300 hover:scale-105">
              <PRMBadge size={148} />
            </div>
          </div>

          {/* Título Principal, Identificação UTIP e Descrição */}
          <div className="w-full space-y-2.5">
            <div className="text-xl sm:text-2xl font-black uppercase text-white tracking-wider text-center leading-snug drop-shadow-md">
              SISTEMA INTEGRADO DE
            </div>

            <div className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase text-[#F2D21B] tracking-wide text-center leading-tight drop-shadow-md">
              INTELIGÊNCIA POLICIAL
            </div>

            {/* Divisória com o Acrónimo UTIP */}
            <div className="flex items-center justify-center gap-3 w-full max-w-xs mx-auto py-1">
              <div className="h-[1.5px] bg-slate-500/50 flex-1 rounded-full"></div>
              <span className="text-white font-black tracking-widest text-base sm:text-lg">
                UTIP
              </span>
              <div className="h-[1.5px] bg-slate-500/50 flex-1 rounded-full"></div>
            </div>

            {/* Descrição Institucional Focada */}
            <p className="text-xs sm:text-sm text-slate-300/90 text-center max-w-md mx-auto leading-relaxed font-normal">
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
                      if (authError) setAuthError(null)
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
                      if (authError) setAuthError(null)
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

            {/* Separador Institucional com Ícone de Raio */}
            <div className="flex items-center gap-3 pt-1">
              <div className="h-[1px] bg-slate-700/60 flex-1"></div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#F2D21B] uppercase tracking-wider">
                <Zap size={14} className="fill-[#F2D21B]" />
                <span>ACESSO RÁPIDO INSTITUCIONAL</span>
              </div>
              <div className="h-[1px] bg-slate-700/60 flex-1"></div>
            </div>

            {/* Cartões de Acesso Rápido em Grelha Uniforme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {demoUsers.slice(0, 2).map((du, index) => {
                const Icon = index === 0 ? ShieldCheck : BarChart3
                return (
                  <button
                    key={du.username}
                    type="button"
                    onClick={() => fillCredentials(du.username, du.password)}
                    className="p-3 rounded-2xl bg-[#091a2b] hover:bg-[#0d2238] border border-[#1b344b] hover:border-[#00A859] transition flex items-center justify-between text-left group cursor-pointer shadow-sm min-h-[58px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#0d243a] border border-slate-700/60 flex items-center justify-center text-slate-300 group-hover:text-[#F2D21B] shrink-0 transition">
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200 truncate group-hover:text-white leading-tight">
                          {du.roleTitle}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate leading-tight mt-0.5">
                          {du.username}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      size={14}
                      className="text-slate-500 group-hover:text-[#F2D21B] shrink-0 transition"
                    />
                  </button>
                )
              })}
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
