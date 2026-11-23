import React, { useState } from 'react'
import {
  ShieldCheck,
  MapPin,
  Users,
  Clock,
  Car,
  AlertCircle,
  Plus,
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { PROVINCES } from '../../constants'

export default function OperationsView() {
  const { user } = useAuth()
  const [operations, setOperations] = useState([
    {
      id: 'OP-2026-041',
      name: 'Operação Trânsito Seguro e Fiscalização Rodoviária',
      leadUnit: 'Comando Distrital da PRM — Matola',
      province: 'Província de Maputo',
      district: 'Matola',
      status: 'Em Curso',
      personnelCount: 38,
      vehiclesCount: 6,
      startDate: '2026-09-01',
      objective: 'Fiscalização de viaturas de transporte colectivo e combate ao roubo de viaturas nas principais saídas da Matola.',
    },
    {
      id: 'OP-2026-042',
      name: 'Operação Bairro Seguro — Patrulhamento de Proximidade',
      leadUnit: '1.ª Esquadra da PRM — KaMpfumo',
      province: 'Cidade de Maputo',
      district: 'KaMpfumo',
      status: 'Em Curso',
      personnelCount: 24,
      vehiclesCount: 3,
      startDate: '2026-09-05',
      objective: 'Reforço de rondas apeadas nas artérias comerciais e redução de furtos por esticão no centro urbano.',
    },
    {
      id: 'OP-2026-043',
      name: 'Operação Fronteira Íntegra — Controlo de Imigração e Mercadorias',
      leadUnit: 'Comando Distrital da PRM — Namaacha',
      province: 'Província de Maputo',
      district: 'Namaacha',
      status: 'Planeada',
      personnelCount: 45,
      vehiclesCount: 8,
      startDate: '2026-09-15',
      objective: 'Controlo conjunto com a Polícia de Guarda Fronteira no combate à imigração clandestina e contrabando.',
    },
  ])

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                PRM OPERACIONAL
              </span>
              <span className="text-xs text-blue-200">Dispositivo Táctico e Patrulhamento</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Gestão de Operações Policiais
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Planeamento de operações territoriais, empenhamento de efectivo das esquadras e controlo táctico no terreno.
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('Nova Ordem de Operação: funcionalidade restrita a Comandantes de Esquadra e Oficiais de Operações.')}
          className="px-4 py-2.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus size={16} />
          <span>Criar Ordem de Operação</span>
        </button>
      </div>

      {/* Cards de Eficiência Operacional */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="text-slate-400 text-xs font-bold uppercase">Operações Activas</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {operations.filter((o) => o.status === 'Em Curso').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Dispositivo no terreno</div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="text-slate-400 text-xs font-bold uppercase">Efectivo Total Empenhado</div>
          <div className="text-2xl font-black text-sky-400 mt-1">
            {operations.reduce((acc, curr) => acc + curr.personnelCount, 0)} agentes
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Esquadras e postos policiais</div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654]">
          <div className="text-slate-400 text-xs font-bold uppercase">Meios Auto Mobilizados</div>
          <div className="text-2xl font-black text-[#C6A45C] mt-1">
            {operations.reduce((acc, curr) => acc + curr.vehiclesCount, 0)} viaturas
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Patrulhamento móvel e barreiras</div>
        </div>
      </div>

      {/* Tabela de Operações */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[#1e3654] bg-[#091322] font-bold text-sm text-white">
          Dispositivo de Operações Activas e Planeadas
        </div>

        <div className="divide-y divide-[#16273f]">
          {operations.map((op) => (
            <div key={op.id} className="p-5 hover:bg-[#13233a] transition space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#38bdf8]">{op.id}</span>
                  <span className="text-sm font-bold text-white">{op.name}</span>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    op.status === 'Em Curso'
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                      : 'bg-amber-950/60 border-amber-500/50 text-amber-300'
                  }`}
                >
                  {op.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{op.objective}</p>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1 border-t border-[#16273f]">
                <span>
                  Unidade: <strong className="text-slate-200">{op.leadUnit}</strong>
                </span>
                <span>
                  Território: <strong className="text-slate-200">{op.province} ({op.district})</strong>
                </span>
                <span>
                  Efectivo: <strong className="text-sky-300">{op.personnelCount} agentes</strong>
                </span>
                <span>
                  Viaturas: <strong className="text-amber-300">{op.vehiclesCount}</strong>
                </span>
                <span>
                  Início: <strong className="text-slate-300">{op.startDate}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
