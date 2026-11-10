import React, { useState } from 'react'
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

/* ─────────────────────────────────────────────────────────────────
   PRM BADGE SVG — inspired by the uploaded PRM emblem
   ───────────────────────────────────────────────────────────────── */
function PRMBadge({ size = 120 }) {
  const r = size / 2
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      {/* Outer sunburst ring */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 360) / 24
        const rad = (angle * Math.PI) / 180
        const isOrange = i % 2 === 0
        const x1 = 60 + 54 * Math.cos(rad)
        const y1 = 60 + 54 * Math.sin(rad)
        const angle2 = ((i + 0.5) * 360) / 24
        const rad2 = (angle2 * Math.PI) / 180
        const x2 = 60 + 54 * Math.cos(rad2)
        const y2 = 60 + 54 * Math.sin(rad2)
        return (
          <polygon
            key={i}
            points={`60,60 ${x1},${y1} ${x2},${y2}`}
            fill={isOrange ? '#D97706' : '#1a1a1a'}
            opacity="0.9"
          />
        )
      })}
      {/* Middle grey ring */}
      <circle cx="60" cy="60" r="46" fill="#6B7280" />
      {/* Black ring */}
      <circle cx="60" cy="60" r="43" fill="#111827" />
      {/* Green inner circle */}
      <circle cx="60" cy="60" r="38" fill="#007A63" />
      {/* Star */}
      <polygon
        points="60,30 63.5,43 76,43 66,51 70,64 60,56 50,64 54,51 44,43 56.5,43"
        fill="#F2D21B"
        opacity="0.9"
      />
      {/* Crossed rifles / emblem symbol */}
      <line x1="44" y1="68" x2="76" y2="52" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <line x1="44" y1="52" x2="76" y2="68" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      {/* White book shape */}
      <rect x="50" y="58" width="20" height="13" rx="2" fill="#ffffff" opacity="0.95" />
      {/* Text arc: POLÍCIA */}
      <path id="topArc" d="M 20,60 A 40,40 0 0 1 100,60" fill="none" />
      <text fontSize="7" fontWeight="bold" fill="#ffffff" letterSpacing="1.5">
        <textPath href="#topArc" startOffset="12%">POLÍCIA</textPath>
      </text>
      {/* Text arc: MOÇAMBIQUE */}
      <path id="botArc" d="M 18,62 A 42,42 0 0 0 102,62" fill="none" />
      <text fontSize="6" fontWeight="bold" fill="#ffffff" letterSpacing="1">
        <textPath href="#botArc" startOffset="8%">MOÇAMBIQUE</textPath>
      </text>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────
   MOZAMBIQUE FLAG BAR — decorative stripe
   ───────────────────────────────────────────────────────────────── */
function MozFlagStripes({ vertical = false }) {
  if (vertical) {
    return (
      <div className="flex flex-col h-full w-2 shrink-0">
        <div className="flex-1 bg-[#007A63]" />
        <div className="h-[3px] bg-[#171717]" />
        <div className="flex-1 bg-[#F2D21B]" />
        <div className="h-[3px] bg-[#171717]" />
        <div className="flex-1 bg-[#CE2028]" />
      </div>
    )
  }
  return (
    <div className="flex w-full h-1.5 shrink-0 rounded-full overflow-hidden">
      <div className="flex-1 bg-[#CE2028]" />
      <div className="w-[3px] bg-[#171717]" />
      <div className="flex-1 bg-[#F2D21B]" />
      <div className="w-[3px] bg-[#171717]" />
      <div className="flex-1 bg-[#007A63]" />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   MAIN LOGIN VIEW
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
    <div
      className="w-screen min-h-screen flex flex-col lg:flex-row font-sans overflow-x-hidden"
      style={{ background: '#060f1e' }}
    >
      {/* ══════════════════════════════════════════════════════════
          LEFT PANEL — INSTITUTIONAL IDENTITY
          ══════════════════════════════════════════════════════════ */}
      <div
        className="w-full lg:w-[46%] xl:w-[42%] flex-shrink-0 relative flex flex-col overflow-hidden"
        style={{ minHeight: '420px' }}
      >
        {/* Background image layer — deep layered gradients */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(160deg, #021a0e 0%, #03280f 25%, #071525 60%, #030a16 100%)',
          }}
        />

        {/* Mozambique flag triangle — decorative top-left wedge */}
        <div
          className="absolute top-0 left-0 w-0 h-0 pointer-events-none"
          style={{
            borderTop: '220px solid rgba(206,32,40,0.18)',
            borderRight: '340px solid transparent',
          }}
        />
        {/* Green accent diagonal */}
        <div
          className="absolute bottom-0 right-0 w-0 h-0 pointer-events-none"
          style={{
            borderBottom: '260px solid rgba(0,122,99,0.14)',
            borderLeft: '400px solid transparent',
          }}
        />

        {/* Dot-grid texture */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(rgba(242,210,27,0.4) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Flag colour accent bar — left edge */}
        <div className="absolute left-0 top-0 bottom-0 w-1.5 flex flex-col">
          <div className="flex-1" style={{ background: '#007A63' }} />
          <div className="h-1" style={{ background: '#171717' }} />
          <div className="flex-1" style={{ background: '#F2D21B' }} />
          <div className="h-1" style={{ background: '#171717' }} />
          <div className="flex-1" style={{ background: '#CE2028' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full px-10 md:px-14 py-10 md:py-14 pl-14">

          {/* Top: Republic header */}
          <div className="flex items-center gap-3 pb-6 border-b border-white/10">
            {/* Mini flag */}
            <div
              className="w-9 h-6 rounded overflow-hidden shadow border border-white/20 shrink-0"
              title="Bandeira de Moçambique"
            >
              <svg viewBox="0 0 450 300" className="w-full h-full">
                <rect width="450" height="90" fill="#009A44" />
                <rect y="90" width="450" height="30" fill="#FFFFFF" />
                <rect y="120" width="450" height="60" fill="#000000" />
                <rect y="180" width="450" height="30" fill="#FFFFFF" />
                <rect y="210" width="450" height="90" fill="#FCE300" />
                <polygon points="0,0 200,150 0,300" fill="#D21034" />
                <polygon
                  points="65,115 75,145 105,145 80,165 90,195 65,175 40,195 50,165 25,145 55,145"
                  fill="#FCE300"
                />
                {/* AK-47 simplified */}
                <line x1="55" y1="155" x2="85" y2="145" stroke="#000" strokeWidth="4" />
                {/* Book */}
                <rect x="60" y="158" width="10" height="7" rx="1" fill="#000" />
                {/* Hoe */}
                <line x1="52" y1="160" x2="68" y2="148" stroke="#000" strokeWidth="3" />
              </svg>
            </div>
            <div>
              <div
                className="text-[10px] font-black tracking-widest uppercase"
                style={{ color: '#F2D21B' }}
              >
                REPÚBLICA DE MOÇAMBIQUE
              </div>
              <div className="text-xs font-semibold text-slate-300 tracking-wide mt-0.5">
                POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE
              </div>
            </div>
          </div>

          {/* Centre: Main branding */}
          <div className="flex-1 flex flex-col justify-center py-8 space-y-8">

            {/* PRM Badge */}
            <div className="flex justify-center lg:justify-start">
              <div
                className="relative p-1 rounded-full"
                style={{
                  background:
                    'conic-gradient(#007A63, #F2D21B, #CE2028, #F2D21B, #007A63)',
                  padding: '3px',
                }}
              >
                <div
                  className="rounded-full p-3"
                  style={{ background: '#071525' }}
                >
                  <PRMBadge size={110} />
                </div>
              </div>
            </div>

            {/* System name */}
            <div className="space-y-3">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border"
                style={{
                  color: '#F2D21B',
                  borderColor: 'rgba(242,210,27,0.35)',
                  background: 'rgba(242,210,27,0.08)',
                }}
              >
                PORTAL OFICIAL DE INTELIGÊNCIA
              </div>

              <h1
                className="text-2xl md:text-3xl font-black leading-tight tracking-tight text-white"
              >
                SISTEMA INTEGRADO DE
                <br />
                <span style={{ color: '#F2D21B' }}>INTELIGÊNCIA POLICIAL</span>
              </h1>

              <div
                className="text-lg font-black tracking-widest uppercase"
                style={{ color: '#007A63' }}
              >
                UTIP &nbsp;·&nbsp; UNIDADE TÉCNICA
              </div>

              <MozFlagStripes />

              <p className="text-sm text-slate-400 leading-relaxed max-w-sm pt-1">
                Plataforma analítica de gestão de inteligência, cartografia territorial
                e produção de conhecimento estratégico para apoio à decisão policial.
              </p>
            </div>

            {/* Three pillars */}
            <div className="grid grid-cols-3 gap-3 mt-2">
              {[
                { label: 'SERVIR', color: '#007A63' },
                { label: 'PROTEGER', color: '#F2D21B' },
                { label: 'UNIR', color: '#CE2028' },
              ].map(({ label, color }) => (
                <div
                  key={label}
                  className="rounded-xl py-2 text-center text-xs font-black tracking-widest border"
                  style={{
                    color,
                    borderColor: `${color}40`,
                    background: `${color}12`,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: legal footer */}
          <div className="pt-6 border-t border-white/10 text-[10px] text-slate-500 leading-relaxed">
            Sistema de uso exclusivo autorizado · Acesso controlado por perfil institucional
            <br />
            Dados protegidos ao abrigo da Lei n.º 1/2017 de 12 de Janeiro — República de Moçambique
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT PANEL — AUTHENTICATION
          ══════════════════════════════════════════════════════════ */}
      <div
        className="flex-1 flex flex-col justify-center overflow-y-auto"
        style={{ background: '#07111f' }}
      >
        {/* Top accent stripe */}
        <div className="h-1 w-full flex shrink-0">
          <div className="flex-1" style={{ background: '#CE2028' }} />
          <div className="w-1" style={{ background: '#171717' }} />
          <div className="flex-1" style={{ background: '#F2D21B' }} />
          <div className="w-1" style={{ background: '#171717' }} />
          <div className="flex-1" style={{ background: '#007A63' }} />
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 md:px-16 lg:px-20 py-10">
          <div className="w-full max-w-md mx-auto space-y-7">

            {/* Card header */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <div
                  className="text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full border"
                  style={{
                    color: '#007A63',
                    borderColor: '#007A6340',
                    background: '#007A6312',
                  }}
                >
                  ACESSO INSTITUCIONAL
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: '#007A63' }}
                  />
                  Sistema Online
                </div>
              </div>

              <h2 className="text-2xl font-black text-white">
                Autenticação
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Introduza as suas credenciais institucionais para aceder à plataforma UTIP.
              </p>
            </div>

            {/* Error banner */}
            {authError && (
              <div
                className="p-3.5 rounded-xl flex items-start gap-2.5 text-sm border"
                style={{
                  background: 'rgba(206,32,40,0.1)',
                  borderColor: 'rgba(206,32,40,0.35)',
                  color: '#f87171',
                }}
              >
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span className="font-semibold leading-snug">{authError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div>
                <label
                  className="block text-xs font-bold uppercase tracking-widest mb-2"
                  style={{ color: '#94a3b8' }}
                >
                  Nome de Utilizador
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: '#007A63' }}
                  />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="ex: admin.demo"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-medium text-white placeholder-slate-600 outline-none transition-all"
                    style={{
                      background: '#0d1f35',
                      border: '1.5px solid #1e3a5f',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#007A63')}
                    onBlur={(e) => (e.target.style.borderColor = '#1e3a5f')}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  className="block text-xs font-bold uppercase tracking-widest mb-2"
                  style={{ color: '#94a3b8' }}
                >
                  Palavra-passe
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: '#007A63' }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm font-medium text-white placeholder-slate-600 outline-none transition-all"
                    style={{
                      background: '#0d1f35',
                      border: '1.5px solid #1e3a5f',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#007A63')}
                    onBlur={(e) => (e.target.style.borderColor = '#1e3a5f')}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-0.5 transition-colors cursor-pointer"
                    title={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer shadow-lg mt-2"
                style={{
                  background: loading
                    ? '#007A6380'
                    : 'linear-gradient(135deg, #007A63 0%, #005a4a 100%)',
                  color: '#ffffff',
                  boxShadow: '0 4px 24px rgba(0,122,99,0.3)',
                }}
                onMouseEnter={(e) => {
                  if (!loading)
                    e.currentTarget.style.background =
                      'linear-gradient(135deg, #009A7E 0%, #007A63 100%)'
                }}
                onMouseLeave={(e) => {
                  if (!loading)
                    e.currentTarget.style.background =
                      'linear-gradient(135deg, #007A63 0%, #005a4a 100%)'
                }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>A autenticar...</span>
                  </>
                ) : (
                  <>
                    <span>Iniciar Sessão</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* Quick access credentials panel */}
            <div
              className="rounded-2xl overflow-hidden border"
              style={{ borderColor: '#1e3a5f', background: '#071525' }}
            >
              {/* Panel header */}
              <div
                className="px-4 py-3 flex items-center gap-2 border-b"
                style={{
                  borderColor: '#1e3a5f',
                  background: '#0a1f36',
                }}
              >
                <KeyRound size={14} style={{ color: '#F2D21B' }} />
                <span
                  className="text-xs font-black uppercase tracking-widest"
                  style={{ color: '#F2D21B' }}
                >
                  Acesso Rápido Institucional
                </span>
              </div>

              {/* Credential buttons */}
              <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoUsers.map((du) => (
                  <button
                    key={du.username}
                    type="button"
                    onClick={() => fillCredentials(du.username, du.password)}
                    className="p-3 rounded-xl text-left transition-all group cursor-pointer flex items-center justify-between gap-2 border"
                    style={{
                      background: '#0d1f35',
                      borderColor: '#1e3a5f',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#007A63'
                      e.currentTarget.style.background = '#0f2540'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#1e3a5f'
                      e.currentTarget.style.background = '#0d1f35'
                    }}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-200 leading-tight">
                        {du.roleTitle}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                        {du.username}
                      </div>
                    </div>
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-slate-600 group-hover:text-[#007A63] transition-colors"
                    />
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Bottom footer */}
        <div
          className="shrink-0 py-4 px-6 text-center text-[10px] border-t"
          style={{
            borderColor: '#0f2033',
            color: '#374151',
            background: '#05101e',
          }}
        >
          UTIP · Unidade Técnica de Inteligência Policial &nbsp;·&nbsp; República de Moçambique
          &nbsp;·&nbsp; Todos os direitos reservados © 2026
        </div>
      </div>
    </div>
  )
}
