import React from 'react'

export function ValidationBadge({ status }) {
  const map = {
    'Validado':
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60',
    'Em validação':
      'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60',
    'Em análise':
      'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-700/60',
    'Submetido':
      'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700/60',
    'Devolvido para correcção':
      'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700/60',
    'Devolvido para revisão':
      'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700/60',
    'Rascunho':
      'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600',
    'Arquivado':
      'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border-zinc-300 dark:border-zinc-600',
    // Estados operacionais / incidentes
    'Concluída':
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60',
    'Resolvido':
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60',
    'Em curso':
      'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60',
    'Não iniciada':
      'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600',
    'Atrasada':
      'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700/60',
  }

  const cls =
    map[status] ||
    'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600'

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border shadow-2xs ${cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80"></span>
      {status}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const map = {
    'Crítica':
      'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700/60',
    'Crítico':
      'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700/60',
    'Alta':
      'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700/60',
    'Alto':
      'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700/60',
    'Média':
      'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60',
    'Médio':
      'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60',
    'Baixa':
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60',
    'Baixo':
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60',
  }

  const cls =
    map[priority] ||
    'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600'

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border shadow-2xs ${cls}`}
    >
      {priority}
    </span>
  )
}

export function TrendBadge({ trend }) {
  const isUp = trend === 'Agravamento'
  const isDown = trend === 'Melhoria'
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-bold ${
        isUp
          ? 'text-red-700 dark:text-red-400'
          : isDown
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-slate-700 dark:text-slate-300'
      }`}
    >
      {isUp ? '↑ ' : isDown ? '↓ ' : '→ '}
      {trend}
    </span>
  )
}
