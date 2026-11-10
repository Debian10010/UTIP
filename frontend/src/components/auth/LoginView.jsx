import React, { useState } from 'react'
import {
  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
  Sparkles,
  Globe2,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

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
      className="w-screen h-screen min-h-screen max-w-none m-0 p-0 flex flex-col lg:grid lg:grid-cols-12 font-sans overflow-x-hidden overflow-y-auto lg:overflow-hidden bg-[#F8FAFC]"
      style={{ width: '100vw', minHeight: '100vh' }}
    >
      {/* ── LEFT COLUMN: INSTITUTIONAL BRANDING (5 COLS) ────────────────────────── */}
      <div className="w-full lg:col-span-5 h-full min-h-[380px] lg:min-h-screen bg-gradient-to-br from-[#163A5F] via-[#102A43] to-[#0A1929] p-8 md:p-12 lg:p-14 xl:p-16 text-white flex flex-col justify-between relative overflow-hidden z-10">
        {/* Subtle Decorative Background Cartographic Nodes */}
        <div className="absolute inset-0 pointer-events-none opacity-15">
          <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-[#245B8F] blur-3xl"></div>
          <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-[#C6A45C] blur-3xl"></div>
          <div
            className="w-full h-full"
            style={{
              backgroundImage:
                'radial-gradient(rgba(198, 164, 92, 0.2) 1.5px, transparent 1.5px), radial-gradient(rgba(36, 91, 143, 0.15) 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
            }}
          ></div>
        </div>

        <div className="relative z-10">
          {/* National Badge Header com Emblema Oficial de Moçambique */}
          <div className="flex items-center gap-3.5 pb-6 border-b border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#163A5F] to-[#0b1c30] border-2 border-[#C6A45C] flex items-center justify-center shadow-xl shrink-0 overflow-hidden p-1">
              <img
                src="/emblema-mocambique.png"
                alt="Emblema da República de Moçambique"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <div className="text-xs text-[#C6A45C] font-black tracking-widest uppercase">
                REPÚBLICA DE MOÇAMBIQUE
              </div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">
                POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE
              </div>
            </div>
          </div>

          {/* Title & Slogan */}
          <div className="mt-10 lg:mt-14 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C6A45C]/15 border border-[#C6A45C]/40 text-[#C6A45C] text-xs font-bold tracking-wider uppercase">
              <Sparkles size={14} />
              Portal Oficial de Inteligência
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
              SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL
            </h1>
            <div className="text-base md:text-lg font-black text-[#C6A45C] tracking-wide">
              UTIP · UNIDADE TÉCNICA
            </div>
            <p className="text-sm text-slate-300 leading-relaxed pt-2 max-w-lg">
              Plataforma de gestão analítica, cartografia territorial, acompanhamento de incidentes e produção de conhecimento estratégico para apoio à decisão.
            </p>
          </div>
        </div>

        {/* Bottom Info: Mozambique Security Motto */}
        <div className="relative z-10 pt-8 border-t border-white/10 text-xs text-slate-400 space-y-2 mt-8 lg:mt-0">
          <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
            <Globe2 size={18} className="text-[#C6A45C]" />
            <span>Moçambique Mais Seguro</span>
          </div>
          <div className="text-xs text-slate-400">
            Servir • Proteger • Unir · Informação para uma segurança mais eficaz
          </div>
        </div>
      </div>

      {/* ── RIGHT COLUMN: AUTHENTICATION FORM (7 COLS — FULL HEIGHT) ────────────── */}
      <div className="w-full lg:col-span-7 h-full min-h-[500px] lg:min-h-screen bg-[#F8FAFC] p-6 sm:p-10 md:p-12 lg:p-14 xl:p-16 flex flex-col justify-between overflow-y-auto">
        <div className="w-full max-w-md mx-auto my-auto py-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
            <div>
              <h2 className="text-2xl font-black text-[#163A5F]">Autenticação Institucional</h2>
              <p className="text-sm text-slate-500 mt-1">
                Introduza as suas credenciais para aceder à plataforma
              </p>
            </div>
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 shrink-0" title="Sistema Online"></span>
          </div>

          {/* Error banner */}
          {authError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
              <span className="leading-relaxed font-semibold">{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome de Utilizador
              </label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    if (authError) setAuthError(null)
                  }}
                  placeholder="ex: admin.demo"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#245B8F]/30 focus:border-[#245B8F] shadow-xs transition"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Palavra-passe
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (authError) setAuthError(null)
                  }}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#245B8F]/30 focus:border-[#245B8F] shadow-xs transition"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  title={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#163A5F] hover:bg-[#102A43] text-white rounded-xl text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>A autenticar...</span>
                  </>
                ) : (
                  <>
                    <span>Iniciar Sessão</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Access Credentials Panel */}
          <div className="mt-8 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 font-bold text-[#163A5F] uppercase text-xs mb-3">
              <KeyRound size={16} className="text-[#C6A45C]" />
              <span>Acesso Rápido Institucional:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {demoUsers.map((du) => (
                <button
                  key={du.username}
                  type="button"
                  onClick={() => fillCredentials(du.username, du.password)}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col justify-between shadow-2xs group cursor-pointer"
                >
                  <div className="font-bold text-slate-800 text-xs flex items-center justify-between">
                    <span>{du.roleTitle}</span>
                    <span className="text-xs text-blue-600 group-hover:underline">Usar →</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1">
                    {du.username}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="pt-6 border-t border-slate-200 text-xs text-slate-400 text-center leading-normal max-w-md mx-auto w-full">
          UTIP — Unidade Técnica de Inteligência Policial · República de Moçambique.
        </div>
      </div>
    </div>
  )
}
