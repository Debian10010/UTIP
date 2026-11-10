import React from 'react'
import {
  LockKeyhole,
  RefreshCw,
  Trash2,
  ShieldCheck,
  Fingerprint,
  Signal,
  BrainCircuit,
  Database,
  Cloud,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'

export default function GovernanceView({ onResetDemo, onClearAll }) {
  const principles = [
    {
      icon: Fingerprint,
      title: 'Minimização e Princípio da Necessidade',
      text: 'Registe estritamente os dados essenciais para fins de análise agregada. É vedada a introdução de dados pessoais identificáveis, credenciais de acesso ou itinerários operacionais em tempo real.',
    },
    {
      icon: ShieldCheck,
      title: 'Cadeia de Validação e Rastreabilidade',
      text: 'Todo o registo segue os estados formais: Rascunho, Submetido, Em validação, Validado ou Devolvido para correcção. Apenas dados validados compõem as estatísticas consolidadas.',
    },
    {
      icon: BrainCircuit,
      title: 'Uso Ético e Responsável de IA',
      text: 'Qualquer recomendação gerada por modelos de inteligência artificial funciona como apoio à decisão heurística, sendo mandatório o escrutínio e homologação humana.',
    },
    {
      icon: Signal,
      title: 'Qualidade e Comparabilidade Estatística',
      text: 'Adoção uniforme das 11 províncias de Moçambique, categorias normatizadas e períodos mensais comparáveis para evitar distorções estatísticas.',
    },
    {
      icon: Database,
      title: 'Persistência Descentralizada (IndexedDB)',
      text: 'Os dados residem no navegador local do analista. Não existe transmissão remota nesta versão de homologação, garantindo total isolamento de dados de demonstração.',
    },
    {
      icon: Cloud,
      title: 'Prontidão para Produção (Vercel)',
      text: 'Arquitectura SPA sem dependências de backend fechadas, permitindo deploy estático imediato e expansão futura para TanStack DB ou API de servidores centrais.',
    },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#245B8F]/60 shadow-xl">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
          CONTROLO, QUALIDADE E PERSISTÊNCIA
        </div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
          <LockKeyhole size={24} className="text-[#C6A45C]" />
          Governação de Dados e Configurações
        </h1>
        <p className="text-xs text-slate-300 font-medium">
          Princípios de conformidade institucional, gestão do armazenamento IndexedDB e parâmetros do sistema
        </p>
      </div>

      {/* Grid de Princípios de Governação */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {principles.map((p) => {
          const Icon = p.icon
          return (
            <div key={p.title} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-[#245B8F]/10 text-[#245B8F] flex items-center justify-center mb-2">
                  <Icon size={18} />
                </div>
                <h3 className="text-xs font-bold text-slate-800 mb-1">{p.title}</h3>
                <p className="text-[11px] text-slate-600 leading-relaxed">{p.text}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Gestão do Armazenamento Local (IndexedDB) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[#163A5F] uppercase flex items-center gap-2">
            <Database size={18} className="text-[#245B8F]" />
            Gestão do Armazenamento Local no Navegador
          </h2>
          <p className="text-xs text-slate-500">
            Controle a base de dados IndexedDB local utilizada para simular a operação do sistema UTIP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Repor dados de demonstração */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="font-bold text-xs text-slate-800 flex items-center gap-2 mb-1">
                <RefreshCw size={15} className="text-blue-600" />
                Repor Dados de Demonstração
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                Restaura o conjunto completo de dados simulados institucionais nos 4 módulos (Estratégico, Criminal, Operacional e Digital).
              </p>
            </div>
            <button
              onClick={() => {
                if (confirm('Deseja repor os dados de demonstração? Quaisquer novos registos criados localmente serão substituídos.')) {
                  onResetDemo()
                }
              }}
              className="w-full py-2 bg-[#245B8F] hover:bg-[#1a446c] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow transition"
            >
              <RefreshCw size={14} /> Sincronizar com a Nuvem
            </button>
          </div>

          {/* Limpar todos os dados */}
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-col justify-between">
            <div>
              <div className="font-bold text-xs text-rose-900 flex items-center gap-2 mb-1">
                <Trash2 size={15} className="text-rose-600" />
                Limpar Todos os Registos Locais
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                Elimina permanentemente todos os registos guardados no IndexedDB deste navegador, deixando a base de dados limpa.
              </p>
            </div>
            <button
              onClick={() => {
                if (confirm('ATENÇÃO: Tem a certeza que deseja eliminar TODOS os dados guardados localmente? Esta acção não pode ser anulada.')) {
                  onClearAll()
                }
              }}
              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow transition"
            >
              <Trash2 size={14} /> Eliminar Toda a Base de Dados
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
