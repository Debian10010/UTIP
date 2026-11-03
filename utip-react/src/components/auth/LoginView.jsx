import React, { useState } from 'react'
import {
  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Sparkles,
  Server,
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
    <div className="min-h-screen bg-[#0F243B] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Visual Effects (Discreet Cartographic Nodes & Grid) */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#245B8F] blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#163A5F] blur-3xl"></div>
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'radial-gradient(rgba(198, 164, 92, 0.15) 1px, transparent 1px), radial-gradient(rgba(36, 91, 143, 0.1) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        ></div>
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/40 grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Col: Institutional Banner & Map Pattern (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#163A5F] via-[#102A43] to-[#0A1929] p-8 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Grid in panel */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C6A45C_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

          <div>
            {/* National Badge Header */}
            <div className="flex items-center gap-2.5 pb-6 border-b border-white/10">
              <div className="w-11 h-11 rounded-2xl bg-[#245B8F] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
                <Shield size={24} className="text-[#C6A45C]" />
              </div>
              <div>
                <div className="text-[10px] text-[#C6A45C] font-black tracking-widest uppercase">
                  REPÚBLICA DE MOÇAMBIQUE
                </div>
                <div className="text-xs font-bold text-slate-200">
                  POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE
                </div>
              </div>
            </div>

            {/* Title & Slogan */}
            <div className="mt-8 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C6A45C]/15 border border-[#C6A45C]/40 text-[#C6A45C] text-[10px] font-bold tracking-wider uppercase">
                <Sparkles size={12} />
                Ambiente de Demonstração
              </div>
              <h1 className="text-2xl font-black tracking-tight text-white leading-snug">
                SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL
              </h1>
              <div className="text-sm font-black text-[#C6A45C] tracking-wide">
                UTIP · UNIDADE TÉCNICA
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-2">
                Plataforma de gestão analítica, cartografia territorial, acompanhamento de incidentes e produção de conhecimento estratégico para apoio à decisão.
              </p>
            </div>
          </div>

          {/* Bottom Info: Mozambique Security Motto */}
          <div className="pt-6 border-t border-white/10 text-[11px] text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <Globe2 size={15} className="text-[#C6A45C]" />
              <span>Moçambique Mais Seguro</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Servir • Proteger • Unir · Informação para uma segurança mais eficaz
            </div>
          </div>
        </div>

        {/* Right Col: Authentication Form (7 cols) */}
        <div className="lg:col-span-7 p-8 md:p-10 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h2 className="text-lg font-black text-[#163A5F]">Autenticação Institucional</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Introduza as suas credenciais para aceder à plataforma
                </p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100" title="Sistema Online"></span>
            </div>

            {/* Error banner */}
            {authError && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                <span className="leading-relaxed font-medium">{authError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nome de Utilizador
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="ex: admin.demo"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#245B8F]/30 focus:border-[#245B8F] transition"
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
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#245B8F]/30 focus:border-[#245B8F] transition"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    title={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#163A5F] hover:bg-[#102A43] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>A autenticar...</span>
                    </>
                  ) : (
                    <>
                      <span>Iniciar Sessão</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Demo Credentials Panel */}
            <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#163A5F] uppercase text-[11px] mb-2.5">
                <KeyRound size={14} className="text-[#C6A45C]" />
                <span>Credenciais de Teste Demonstrativo:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoUsers.map((du) => (
                  <button
                    key={du.username}
                    type="button"
                    onClick={() => fillCredentials(du.username, du.password)}
                    className="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col justify-between shadow-2xs group"
                  >
                    <div className="font-bold text-slate-800 text-[11px] flex items-center justify-between">
                      <span>{du.roleTitle}</span>
                      <span className="text-[10px] text-blue-600 group-hover:underline">Usar →</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 mt-1">
                      {du.username}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 text-center leading-normal">
            Aviso: Este é um ambiente de demonstração local. Não introduza credenciais governamentais reais nem palavras-passe institucionais confidenciais.
          </div>
        </div>
      </div>
    </div>
  )
}
