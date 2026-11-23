import React from 'react'
import {
  HelpCircle,
  FileText,
  Shield,
  Phone,
  Mail,
  ExternalLink,
  BookOpen,
  Layers,
  CheckCircle2,
} from 'lucide-react'

export default function HelpView() {
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                SUPORTE TÉCNICO OFICIAL
              </span>
              <span className="text-xs text-blue-200">UTIP Moçambique</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Ajuda e Suporte Institucional
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Guias de procedimentos, manuais de recolha dos Módulos 1 a 4 e canais de apoio técnico permanente.
            </p>
          </div>
        </div>
      </div>

      {/* Secções de Ajuda e Manuais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#0f1c2e] p-5 rounded-xl border border-[#1e3654] space-y-3 shadow-xl">
          <div className="flex items-center gap-3 border-b border-[#1e3654] pb-3">
            <BookOpen className="text-[#C6A45C]" size={20} />
            <h3 className="font-bold text-sm text-white">Manual Operacional dos 4 Módulos</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-[#C6A45C] shrink-0 mt-0.5" />
              <span><strong>Módulo 1:</strong> Inserção exclusiva a nível distrital. Comandos provinciais e nacional acompanham indicadores e validam registos.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-[#C6A45C] shrink-0 mt-0.5" />
              <span><strong>Módulo 2:</strong> Submissão por Esquadras PRM e Unidades SERNIC com rigorosa segregação institucional. Responsável distrital valida.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-[#C6A45C] shrink-0 mt-0.5" />
              <span><strong>Módulo 3:</strong> Recolha directa nas Esquadras da PRM (dispositivo, patrulhas, rondas e crimes em flagrante).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-[#C6A45C] shrink-0 mt-0.5" />
              <span><strong>Módulo 4:</strong> Componente tecnológica da UTIP que integra M1, M2 e M3, preservando a rastreabilidade original.</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#0f1c2e] p-5 rounded-xl border border-[#1e3654] space-y-3 shadow-xl">
          <div className="flex items-center gap-3 border-b border-[#1e3654] pb-3">
            <Shield className="text-sky-400" size={20} />
            <h3 className="font-bold text-sm text-white">Contactos do Suporte Técnico UTIP</h3>
          </div>
          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-center gap-3 p-3 bg-[#091322] rounded-xl border border-[#1e3654]">
              <Phone size={16} className="text-[#C6A45C]" />
              <div>
                <div className="font-bold text-white">Linha Direta de Operações UTIP</div>
                <div className="text-[11px] text-slate-400">+258 21 000 000 / Extensão 4400 (Piquete 24/7)</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-[#091322] rounded-xl border border-[#1e3654]">
              <Mail size={16} className="text-[#C6A45C]" />
              <div>
                <div className="font-bold text-white">Correio Institucional de Suporte</div>
                <div className="text-[11px] text-slate-400">suporte.tecnico@utip.gov.mz</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-[#091322] rounded-xl border border-[#1e3654]">
              <Shield size={16} className="text-[#C6A45C]" />
              <div>
                <div className="font-bold text-white">Centro de Coordenação Tecnológica</div>
                <div className="text-[11px] text-slate-400">Comando-Geral da PRM — Edifício Central UTIP, Maputo</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
