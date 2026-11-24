import React from 'react'
import { Calendar } from 'lucide-react'
import { ALL_MONTHS_PT, REFERENCE_YEARS } from '../../constants'

export const MONTH_TO_NUMBER = {
  Janeiro: '01',
  Fevereiro: '02',
  Março: '03',
  Abril: '04',
  Maio: '05',
  Junho: '06',
  Julho: '07',
  Agosto: '08',
  Setembro: '09',
  Outubro: '10',
  Novembro: '11',
  Dezembro: '12',
}

/**
 * Função utilitária para verificar se um registo corresponde ao mês e ano seleccionados.
 */
export function matchesPeriod(record, selectedMonth, selectedYear) {
  if (!record) return false
  const period = String(record.referencePeriod || record.period || '').trim()
  const date = String(record.collectionDate || record.date || record.createdAt || '').trim()
  const yStr = String(selectedYear || 2026)

  // Se "Ano completo" ou "Todos", basta corresponder ao ano
  if (selectedMonth === 'Ano completo' || selectedMonth === 'Todos' || !selectedMonth) {
    return period.includes(yStr) || date.startsWith(yStr) || !period
  }

  const mNum = MONTH_TO_NUMBER[selectedMonth]
  const mLower = selectedMonth.toLowerCase()
  const pLower = period.toLowerCase()

  // 1. Verificação directa pelo nome do mês e ano na string do período
  const hasMonthName = pLower.includes(mLower)
  const hasYear = period.includes(yStr) || date.startsWith(yStr)
  if (hasMonthName && hasYear) return true

  // 2. Verificação pelo formato YYYY-MM
  if (mNum && (period.includes(`${yStr}-${mNum}`) || date.startsWith(`${yStr}-${mNum}`))) {
    return true
  }

  // 3. Fallback: se o registo for do ano e coincidir com a data
  if (hasMonthName) return true

  return false
}

/**
 * Componente oficial de Selecção de Período de Referência (Mês de Janeiro a Dezembro + Ano Completo e Selector de Ano)
 */
export default function PeriodSelector({
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  className = '',
  theme = 'dark', // 'dark' | 'light'
}) {
  const isDark = theme === 'dark'

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition ${
        isDark
          ? 'bg-[#0b213f] border-[#0e2d54] text-white'
          : 'bg-slate-50 border-slate-200 text-slate-800'
      } ${className}`}
    >
      <Calendar size={15} className={isDark ? 'text-[#38bdf8]' : 'text-[#245B8F]'} />
      <div className="flex flex-col">
        <span
          className={`text-[10px] font-bold block uppercase leading-none ${
            isDark ? 'text-slate-400' : 'text-slate-400'
          }`}
        >
          Período de Referência
        </span>
        <div className="flex items-center gap-1.5 mt-0.5">
          {/* Selector de Mês (Janeiro a Dezembro + Ano completo) */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`bg-transparent font-bold text-xs focus:outline-none cursor-pointer ${
              isDark ? 'text-white' : 'text-slate-800'
            }`}
            title="Seleccionar mês de referência"
          >
            <option value="Outubro" className={isDark ? 'bg-[#071322] text-white' : ''}>
              Outubro
            </option>
            {ALL_MONTHS_PT.filter((m) => m !== 'Outubro').map((m) => (
              <option key={m} value={m} className={isDark ? 'bg-[#071322] text-white' : ''}>
                {m}
              </option>
            ))}
            <option value="Ano completo" className={isDark ? 'bg-[#071322] text-white' : ''}>
              Ano completo
            </option>
          </select>

          <span className={isDark ? 'text-slate-500' : 'text-slate-300'}>/</span>

          {/* Selector de Ano */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className={`bg-transparent font-bold text-xs focus:outline-none cursor-pointer ${
              isDark ? 'text-sky-400' : 'text-[#245B8F]'
            }`}
            title="Seleccionar ano de referência"
          >
            {REFERENCE_YEARS.map((y) => (
              <option key={y} value={y} className={isDark ? 'bg-[#071322] text-white' : ''}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
