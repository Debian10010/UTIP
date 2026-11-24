import React, { useState } from 'react'
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import './LoginView.css'

/* ─────────────────────────────────────────────────────────────────
   BANDEIRA OFICIAL DE MOÇAMBIQUE EM SVG
   ───────────────────────────────────────────────────────────────── */
function MozambiqueFlag() {
  return (
    <div className="lg-flag-box">
      <svg viewBox="0 0 450 300" className="lg-flag-svg" aria-hidden="true">
        {/* 3 faixas horizontais principais: Verde, Preto, Amarelo com divisórias brancas */}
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
        {/* Detalhe do livro, armas e enxada */}
        <line x1="52" y1="160" x2="88" y2="148" stroke="#111" strokeWidth="3.5" />
        <rect x="62" y="157" width="12" height="8" rx="1" fill="#111" />
      </svg>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ONDAS DECORATIVAS COM AS CORES NACIONAIS
   ───────────────────────────────────────────────────────────────── */
function BackgroundWaves() {
  return (
    <svg
      className="lg-bg-waves"
      viewBox="0 0 600 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M-50,300 C120,280 200,180 340,220 C440,250 510,180 600,160 L600,300 Z"
        fill="#007A3D"
        opacity="0.85"
      />
      <path
        d="M-50,300 C110,260 190,160 330,200 C430,230 500,160 590,140 L590,155 C500,175 430,245 330,215 C190,175 110,275 -50,315 Z"
        fill="#111111"
        opacity="0.9"
      />
      <path
        d="M-50,300 C100,240 180,140 320,180 C420,210 490,140 580,120 L580,135 C490,155 420,225 320,195 C180,155 100,255 -50,315 Z"
        fill="#F5C400"
        opacity="0.9"
      />
      <path
        d="M-50,300 C90,220 170,120 310,160 C410,190 480,120 570,100 L570,112 C480,132 410,202 310,172 C170,132 90,232 -50,312 Z"
        fill="#D71920"
        opacity="0.85"
      />
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────
   COMPONENTE PRINCIPAL: PAINEL DE LOGIN MELHORADO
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
      safeSetAuthError('Introduza o nome de utilizador e a palavra-passe.')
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
    <div className="lg-page">
      {/* ── CABEÇALHO (CANTO SUPERIOR ESQUERDO) ── */}
      <header className="lg-header">
        <MozambiqueFlag />
        <div className="lg-header-text">
          <span className="lg-header-country">República de Moçambique</span>
          <span className="lg-header-sub">Polícia da República de Moçambique</span>
        </div>
      </header>

      {/* ── ONDAS DECORATIVAS COM AS CORES NACIONAIS ── */}
      <BackgroundWaves />

      {/* ── CONTEÚDO PRINCIPAL (DUAS COLUNAS) ── */}
      <main className="lg-main-container">
        {/* ── LADO ESQUERDO: IDENTIDADE ── */}
        <section className="lg-identity-col">
          <div className="lg-emblem-wrap">
            <img
              src="/emblema-prm.png"
              alt="Emblema da PRM"
              className="lg-emblem-img"
              onError={(e) => {
                e.target.onerror = null
                e.target.src = '/emblema-prm.jpg'
              }}
            />
          </div>

          <h1 className="lg-title-main">Sistema Integrado de</h1>
          <h1 className="lg-title-highlight">Inteligência Policial</h1>
          <p className="lg-subtitle">UTIP — Unidade Técnica de Inteligência Policial</p>
          <p className="lg-motto">Informação • Análise • Prevenção • Acção</p>
        </section>

        {/* ── LADO DIREITO: CARTÃO DE ENTRADA ── */}
        <section className="lg-card-col">
          <div className="lg-card">
            {/* Faixa Tricolor de 4px no topo */}
            <div className="lg-card-stripe" aria-hidden="true" />

            <div className="lg-card-body">
              <h2 className="lg-card-title">Entrar no sistema</h2>
              <p className="lg-card-subtitle">Acesso restrito a utilizadores autorizados.</p>

              {/* Mensagem de Erro (só quando existir) */}
              {authError && (
                <div className="lg-error-alert" role="alert">
                  <AlertCircle size={16} className="lg-error-icon" aria-hidden="true" />
                  <span className="lg-error-text">{authError}</span>
                </div>
              )}

              {/* Formulário */}
              <form onSubmit={handleSubmit} className="lg-form" noValidate>
                {/* Campo: Nome de utilizador */}
                <div className="lg-field-group">
                  <label htmlFor="lg-username" className="lg-label">
                    Nome de utilizador
                  </label>
                  <div className="lg-input-wrapper">
                    <User size={18} className="lg-input-icon" aria-hidden="true" />
                    <input
                      id="lg-username"
                      name="username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value)
                        if (authError) safeSetAuthError(null)
                      }}
                      placeholder="Introduza o utilizador"
                      className="lg-input"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                {/* Campo: Palavra-passe */}
                <div className="lg-field-group">
                  <label htmlFor="lg-password" className="lg-label">
                    Palavra-passe
                  </label>
                  <div className="lg-input-wrapper">
                    <Lock size={18} className="lg-input-icon" aria-hidden="true" />
                    <input
                      id="lg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (authError) safeSetAuthError(null)
                      }}
                      placeholder="Introduza a palavra-passe"
                      className="lg-input lg-input-password"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                      aria-pressed={showPassword}
                      className="lg-password-toggle"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Botão Principal */}
                <button
                  type="submit"
                  disabled={loading}
                  className="lg-btn-submit"
                >
                  {loading ? (
                    <>
                      <span className="lg-spinner" aria-hidden="true" />
                      <span>A autenticar…</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={18} aria-hidden="true" />
                      <span>Entrar no sistema</span>
                    </>
                  )}
                </button>
              </form>

              {/* Ligação Discreta: Contas de Demonstração */}
              <div className="lg-demo-section">
                <button
                  type="button"
                  onClick={() => setDemoModeActive(!demoModeActive)}
                  className="lg-demo-link"
                >
                  {demoModeActive ? 'Ocultar contas de demonstração' : 'Usar conta de demonstração'}
                </button>

                {demoModeActive && (
                  <div className="lg-demo-list">
                    {(demoUsers || []).map((du) => (
                      <button
                        key={du.username}
                        type="button"
                        onClick={() => fillCredentials(du.username, du.password)}
                        className="lg-demo-card"
                      >
                        <div>
                          <div className="lg-demo-card-title">{du.roleTitle}</div>
                          <div className="lg-demo-card-user">
                            {du.username} · {du.province}
                          </div>
                        </div>
                        <ChevronRight size={14} color="#9FB3C8" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── RODAPÉ (UMA ÚNICA LINHA) ── */}
      <footer className="lg-footer">
        UTIP — Unidade Técnica de Inteligência Policial · República de Moçambique © 2026
      </footer>
    </div>
  )
}
