import React from 'react'

export function ValidationBadge({ status }) {
  const map = {
    'Validado': 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20',
    'Em validação': 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20',
    'Em análise': 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500/20',
    'Submetido': 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/20',
    'Devolvido para correcção': 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
    'Devolvido para revisão': 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
    'Rascunho': 'bg-slate-50 text-slate-600 border-slate-200 ring-slate-500/20',
    'Arquivado': 'bg-zinc-100 text-zinc-600 border-zinc-200 ring-zinc-500/20',
    // Estados operacionais / incidentes
    'Concluída': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Resolvido': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Em curso': 'bg-amber-50 text-amber-700 border-amber-200',
    'Não iniciada': 'bg-slate-100 text-slate-600 border-slate-200',
    'Atrasada': 'bg-rose-50 text-rose-700 border-rose-200',
  }

  const cls = map[status] || 'bg-slate-50 text-slate-700 border-slate-200'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {status}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const map = {
    'Crítica': 'bg-red-50 text-red-700 border-red-200',
    'Crítico': 'bg-red-50 text-red-700 border-red-200',
    'Alta': 'bg-orange-50 text-orange-700 border-orange-200',
    'Alto': 'bg-orange-50 text-orange-700 border-orange-200',
    'Média': 'bg-amber-50 text-amber-700 border-amber-200',
    'Médio': 'bg-amber-50 text-amber-700 border-amber-200',
    'Baixa': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Baixo': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }
  const cls = map[priority] || 'bg-slate-50 text-slate-600 border-slate-200'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${cls}`}>
      {priority}
    </span>
  )
}

export function TrendBadge({ trend }) {
  const isUp = trend === 'Agravamento'
  const isDown = trend === 'Melhoria'
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${
      isUp ? 'text-red-600' : isDown ? 'text-emerald-600' : 'text-slate-600'
    }`}>
      {isUp ? '↑ ' : isDown ? '↓ ' : '→ '}
      {trend}
    </span>
  )
}
