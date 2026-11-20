import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('UTIP ErrorBoundary capturou um erro:', error, errorInfo)
    this.setState({ errorInfo })
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#071322] text-white flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-2xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center mb-4 shadow-xl">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <div className="text-[11px] font-black uppercase tracking-widest text-[#C6A45C] mb-1">
            UTIP · SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white mb-2">
            Ocorreu um erro no carregamento da interface
          </h1>
          <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
            O sistema detectou uma falha temporária de renderização. Os seus dados e permissões permanecem seguros na base de dados.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={this.handleReload}
              className="px-5 py-2.5 bg-gradient-to-r from-[#008f50] to-[#005e2e] hover:from-[#00a859] hover:to-[#007A3D] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg cursor-pointer transition"
            >
              <RefreshCw size={14} />
              <span>Recarregar Sistema</span>
            </button>
            <button
              onClick={() => {
                try {
                  localStorage.clear()
                  sessionStorage.clear()
                } catch {}
                window.location.href = '/'
              }}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer transition"
            >
              Limpar Sessão e Voltar ao Login
            </button>
          </div>

          {this.state.error && (
            <div className="mt-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs font-mono text-red-300 max-w-xl w-full overflow-x-auto">
              <div className="font-bold text-red-400 mb-1">{this.state.error.toString()}</div>
              <div className="text-[10px] text-slate-400 whitespace-pre-wrap">
                {this.state.errorInfo?.componentStack || this.state.error?.stack}
              </div>
            </div>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
