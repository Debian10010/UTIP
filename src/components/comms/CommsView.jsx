import React, { useState } from 'react'
import {
  Radio,
  Send,
  Lock,
  Shield,
  Bell,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  User,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function CommsView() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      id: 'DIF-2026-004',
      sender: 'Comando-Geral da PRM — UTIP Central',
      recipient: 'Todos os Comandos Provinciais e Distritais',
      subject: 'Directriz de Alerta Prévio: Reforço de Patrulhamento nos Eixos Rodoviários',
      body: 'Determina-se a intensificação das medidas de vigilância e barreiras operacionais nos corredores de transporte de mercadorias durante o período nocturno.',
      priority: 'Urgente',
      timestamp: 'Hoje às 11:20',
      classification: 'Reservado Institucional',
      read: true,
    },
    {
      id: 'DIF-2026-003',
      sender: 'Gabinete do Ministro do Interior — MINT',
      recipient: 'Direcção Nacional da UTIP / Comando-Geral',
      subject: 'Despacho Ministerial n.º 14/MINT/2026: Consolidação de Dados M1-M4',
      body: 'Homologação do relatório bimensal integrado de inteligência policial e aprovação de directivas estratégicas de segurança.',
      priority: 'Normal',
      timestamp: 'Ontem às 16:45',
      classification: 'Confidencial',
      read: true,
    },
    {
      id: 'DIF-2026-002',
      sender: 'Comando Provincial da PRM — Cabo Delgado',
      recipient: 'UTIP Central / Comandos Distritais de Pemba, Palma e Mocímboa',
      subject: 'Alerta Operacional: Monitorização de Movimentações Suspeitas no Litoral',
      body: 'Activação dos protocolos de coordenação entre as subunidades marítimas e postos terrestres de fiscalização.',
      priority: 'Crítica',
      timestamp: '22 Nov 2026',
      classification: 'Segredo Policial',
      read: false,
    },
  ])

  const [newMsg, setNewMsg] = useState({
    recipient: 'Comando Provincial da PRM',
    subject: '',
    body: '',
    priority: 'Normal',
  })
  const [showSendModal, setShowSendModal] = useState(false)

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!newMsg.subject.trim() || !newMsg.body.trim()) return

    const item = {
      id: `DIF-2026-00${messages.length + 1}`,
      sender: `${user?.name || 'Oficial Autorizado'} (${user?.institution || 'PRM'})`,
      recipient: newMsg.recipient,
      subject: newMsg.subject,
      body: newMsg.body,
      priority: newMsg.priority,
      timestamp: 'Agora mesmo',
      classification: 'Reservado Institucional',
      read: true,
    }

    setMessages([item, ...messages])
    setShowSendModal(false)
    setNewMsg({ recipient: 'Comando Provincial da PRM', subject: '', body: '', priority: 'Normal' })
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <Radio className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                CANAL CRIPTOGRAFADO
              </span>
              <span className="text-xs text-blue-200">Rede Segura PRM · SERNIC · MINT</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Comunicação Segura e Difusão
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Difusão de notas de alerta, directrizes operacionais e despachos institucionais com chancela e assinatura digital.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowSendModal(true)}
          className="px-4 py-2.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Send size={15} />
          <span>Emitir Directriz / Difusão</span>
        </button>
      </div>

      {/* Lista de Mensagens e Despachos */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[#1e3654] flex items-center justify-between bg-[#091322]">
          <div className="font-bold text-sm text-white flex items-center gap-2">
            <Lock size={15} className="text-[#C6A45C]" />
            <span>Despachos e Notas de Difusão Institucional</span>
          </div>
          <span className="text-xs text-slate-400">{messages.length} comunicações registadas</span>
        </div>

        <div className="divide-y divide-[#16273f]">
          {messages.map((m) => (
            <div key={m.id} className="p-5 hover:bg-[#13233a] transition space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#38bdf8]">{m.id}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      m.priority === 'Crítica'
                        ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                        : m.priority === 'Urgente'
                        ? 'bg-amber-950/60 border-amber-500/50 text-amber-300'
                        : 'bg-blue-950/60 border-blue-500/50 text-blue-300'
                    }`}
                  >
                    {m.priority}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    {m.classification}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock size={12} />
                  <span>{m.timestamp}</span>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-sm text-white">{m.subject}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{m.body}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between pt-2 border-t border-[#16273f] text-[11px] text-slate-400">
                <div>
                  Origem: <strong className="text-slate-200">{m.sender}</strong>
                </div>
                <div>
                  Destinatário: <strong className="text-slate-200">{m.recipient}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de Envio */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#0f1c2e] border border-[#1e3654] rounded-2xl w-full max-w-lg text-slate-100 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1e3654] pb-3">
              <h3 className="font-bold text-base text-white">Emitir Comunicação Oficial Criptografada</h3>
              <button onClick={() => setShowSendModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Destinatário Institucional</label>
                <input
                  type="text"
                  required
                  value={newMsg.recipient}
                  onChange={(e) => setNewMsg({ ...newMsg, recipient: e.target.value })}
                  className="w-full px-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Prioridade</label>
                  <select
                    value={newMsg.priority}
                    onChange={(e) => setNewMsg({ ...newMsg, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Urgente">Urgente</option>
                    <option value="Crítica">Crítica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Classificação</label>
                  <input
                    type="text"
                    disabled
                    value="Reservado Institucional"
                    className="w-full px-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Assunto / Título da Directriz</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Directriz Operacional de Reforço de Piquetes"
                  value={newMsg.subject}
                  onChange={(e) => setNewMsg({ ...newMsg, subject: e.target.value })}
                  className="w-full px-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Texto do Despacho / Directriz</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Redija o conteúdo oficial da difusão..."
                  value={newMsg.body}
                  onChange={(e) => setNewMsg({ ...newMsg, body: e.target.value })}
                  className="w-full px-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#1e3654]">
                <button
                  type="button"
                  onClick={() => setShowSendModal(false)}
                  className="px-4 py-2 bg-[#091322] text-slate-300 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C6A45C] text-[#0A2E5C] font-bold rounded-xl"
                >
                  Difundir Comunicação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
