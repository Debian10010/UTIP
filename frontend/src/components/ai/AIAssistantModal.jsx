import React, { useState, useEffect, useRef } from 'react'
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  FileText,
  TrendingUp,
  Activity,
  Brain,
  Clock,
} from 'lucide-react'
import { sendAIChat } from '../../services/apiClient'

const QUICK_QUESTIONS = [
  { label: '📊 1. Resumo Nacional', query: 'Qual é o resumo nacional do período seleccionado?' },
  { label: '📈 2. Principais Alterações', query: 'Quais são as principais alterações verificadas em relação ao período anterior?' },
  { label: '⏳ 3. Maior Concentração por Validar', query: 'Que províncias apresentam maior concentração de indicadores que precisam de validação?' },
  { label: '🚨 4. Tendências do Módulo 2', query: 'Quais são as principais tendências identificadas no Módulo 2?' },
  { label: '⚡ 5. Constrangimentos do Módulo 3', query: 'Que constrangimentos foram registados no Módulo 3?' },
  { label: '💻 6. Disponibilidade Digital (M4)', query: 'Qual é a disponibilidade dos serviços digitais no período seleccionado?' },
  { label: '⚠️ 7. Informações Pendentes', query: 'Que informações ainda estão pendentes de validação?' },
  { label: '💡 8. Recomendações à Direcção', query: 'Quais são as recomendações que merecem apreciação da Direcção?' },
]

export default function AIAssistantModal({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Olá! Sou o Assistente Inteligente da UTIP. Estou ligado em tempo real à base de dados MongoDB Atlas para fornecer sínteses, indicadores e relatórios factuais sobre os quatro módulos com supervisão humana obrigatória. Como posso ajudar?',
      timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  if (!isOpen) return null

  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim()
    if (!query || loading) return

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await sendAIChat(query)
      const aiReply = res?.reply || res?.message || 'Sem resposta do motor de IA.'
      const aiMeta = res?.metadata || {
        sources: 'Fichas Oficiais de Levantamento M1, M2, M3 e M4 (PRM)',
        period: 'Período Activo Consolidado (2026)',
        validationStatus: 'Registos validados e sob validação',
        limitations: 'Dados agregados autorizados sem detalhes sensíveis.',
      }
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: aiReply,
          metadata: aiMeta,
          timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: 'Erro ao contactar a API de Inteligência Artificial: ' + e.message,
          timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'ai',
        text: 'Histórico limpo. Estou pronto para responder a novas perguntas sobre os dados reais da UTIP.',
        timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
      },
    ])
  }

  // Renderizador simples de markdown (negrito e marcadores)
  const renderFormattedText = (text) => {
    return text.split('\n').map((line, idx) => {
      // Negrito
      const parts = line.split(/(\*\*.*?\*\*)/g)
      const formattedLine = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-bold text-white">{part.slice(2, -2)}</strong>
        }
        return part
      })

      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-slate-200 my-0.5">
            {formattedLine}
          </li>
        )
      }
      if (line.startsWith('*Nota:*') || line.startsWith('*')) {
        return (
          <p key={idx} className="italic text-xs text-slate-400 mt-2">
            {formattedLine}
          </p>
        )
      }
      return (
        <p key={idx} className="my-1">
          {formattedLine}
        </p>
      )
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f1c2e] border border-[#1e3654] rounded-2xl shadow-2xl w-full max-w-2xl h-[85vh] max-h-[720px] flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 bg-[#162a45] border-b border-[#223c5e] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1d4ed8] to-[#163a5f] border border-[#38bdf8]/40 flex items-center justify-center text-white shadow-md">
              <Sparkles size={20} className="text-[#fbbf24] animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white">
                  Assistente Inteligente UTIP
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  Cloud IA Ativa
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Análise com dados em tempo real do MongoDB Atlas • Supervisão Humana Obrigatória
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleClear}
              title="Limpar histórico"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-[#1f3a5f] rounded-lg transition cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={onClose}
              title="Fechar"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-[#1f3a5f] rounded-lg transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Banner de Conformidade e Supervisão Humana */}
        <div className="px-4 py-2 bg-[#132238] border-b border-[#1e3654] flex items-center gap-2 text-[11px] text-[#fbbf24]">
          <AlertCircle size={14} className="shrink-0" />
          <span>
            <strong>Aviso de Governação:</strong> As respostas apoiam a decisão estratégica e devem ser validadas por analistas autorizados.
          </span>
        </div>

        {/* Lista de Mensagens */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#0a1424]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-lg bg-[#1e3654] border border-[#274770] flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={16} className="text-[#38bdf8]" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-[#1d4ed8] text-white rounded-tr-none'
                    : 'bg-[#132238] text-slate-200 border border-[#1e3654] rounded-tl-none'
                }`}
              >
                <div className="space-y-1">{renderFormattedText(msg.text)}</div>
                {msg.metadata && (
                  <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] space-y-1 bg-[#0a1626]/60 p-2 rounded-xl border border-white/5 text-slate-300">
                    <div className="font-bold text-[#C6A45C] uppercase tracking-wider flex items-center gap-1">
                      <FileText size={11} /> Metadados e Rastreabilidade Factual:
                    </div>
                    <div><b>Fontes:</b> {msg.metadata.sources}</div>
                    <div><b>Período:</b> {msg.metadata.period}</div>
                    <div><b>Estado de Validação:</b> <span className="text-emerald-400 font-semibold">{msg.metadata.validationStatus}</span></div>
                    <div className="text-[9px] text-slate-400 italic"><b>Nota:</b> {msg.metadata.limitations}</div>
                  </div>
                )}
                <div
                  className={`text-[9px] mt-1.5 text-right font-mono ${
                    msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-[#1d4ed8]/30 border border-[#1d4ed8]/50 flex items-center justify-center shrink-0 mt-0.5">
                  <User size={16} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1e3654] border border-[#274770] flex items-center justify-center shrink-0">
                <Bot size={16} className="text-[#38bdf8] animate-spin" />
              </div>
              <div className="bg-[#132238] border border-[#1e3654] rounded-2xl rounded-tl-none px-4 py-2.5 text-xs text-slate-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-bounce delay-150"></span>
                <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-bounce delay-300"></span>
                <span className="text-[11px] font-medium text-slate-400 ml-1">A consultar MongoDB Atlas e a processar inteligência...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sugestões Rápidas de Consulta */}
        <div className="p-2.5 bg-[#0f1c2e] border-t border-[#1e3654] overflow-x-auto">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
            Consultas Rápidas Recomendadas:
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q.query)}
                disabled={loading}
                className="px-2.5 py-1 rounded-lg bg-[#162a45] hover:bg-[#1e3654] text-slate-200 text-[11px] font-medium border border-[#223c5e] whitespace-nowrap transition cursor-pointer disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="p-3 bg-[#132238] border-t border-[#1e3654] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Coloque uma questão ao Assistente UTIP (ex: resumo nacional, tendências M2...)"
            className="flex-1 bg-[#0a1424] border border-[#274770] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38bdf8]/40"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-[#1d4ed8] hover:bg-[#1e40af] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            <Send size={14} />
            <span>Enviar</span>
          </button>
        </form>
      </div>
    </div>
  )
}
