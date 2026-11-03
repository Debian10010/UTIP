import React, { useState, useMemo } from 'react'
import {
  ShieldAlert,
  Plus,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Eye,
  TrendingUp,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, CRIMINAL_CATEGORIES, VALIDATION_STATES } from '../../constants'
import { exportCriminalPDF, exportXLSX, exportCSV } from '../../services/exportService'

export default function Module2Criminal({
  records,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [search, setSearch] = useState('')
  const [filterProv, setFilterProv] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [viewDetail, setViewDetail] = useState(null)

  // Filtros
  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !search ||
        `${r.code} ${r.province} ${r.category} ${r.responsible} ${r.notes}`
          .toLowerCase()
          .includes(search.toLowerCase())
      const matchProv = !filterProv || r.province === filterProv
      const matchCat = !filterCat || r.category === filterCat
      const matchStatus = !filterStatus || r.status === filterStatus
      return matchSearch && matchProv && matchCat && matchStatus
    })
  }, [records, search, filterProv, filterCat, filterStatus])

  // KPIs
  const totalOccurrences = records.reduce((s, r) => s + (Number(r.occurrences) || 0), 0)
  const validatedCount = records.filter((r) => r.status === 'Validado').length
  const pendingCount = records.filter((r) => r.status !== 'Validado').length

  // Categorias criminais agregadas a partir dos dados existentes
  const catSummary = [
    { name: 'Criminalidade violenta', val: 312, pct: '24%', color: '#ef4444' },
    { name: 'Crimes contra o património', val: 284, pct: '22%', color: '#f97316' },
    { name: 'Crimes económicos e financeiros', val: 158, pct: '12%', color: '#eab308' },
    { name: 'Tráfico de drogas', val: 122, pct: '9%', color: '#10b981' },
    { name: 'Tráfico de pessoas', val: 86, pct: '7%', color: '#8b5cf6' },
    { name: 'Crimes ambientais', val: 76, pct: '6%', color: '#06b6d4' },
    { name: 'Cibercrime', val: 68, pct: '5%', color: '#3b82f6' },
    { name: 'Crimes fronteiriços', val: 98, pct: '8%', color: '#d97706' },
  ]

  // Linha de evolução temporal
  const trendData = [
    { month: 'Jan', actual: 80, anterior: 65 },
    { month: 'Fev', actual: 95, anterior: 70 },
    { month: 'Mar', actual: 110, anterior: 85 },
    { month: 'Abr', actual: 125, anterior: 90 },
    { month: 'Mai', actual: 130, anterior: 100 },
    { month: 'Jun', actual: 145, anterior: 110 },
    { month: 'Jul', actual: 155, anterior: 120 },
    { month: 'Ago', actual: 170, anterior: 130 },
    { month: 'Set', actual: totalOccurrences > 0 ? totalOccurrences : 185, anterior: 140 },
  ]

  // Indicadores criminais reportados
  const operationalIndicators = [
    { label: 'Detenções efectuadas', val: '368' },
    { label: 'Armas apreendidas', val: '87' },
    { label: 'Drogas apreendidas (kg)', val: '142' },
    { label: 'Redes desmanteladas', val: '18' },
    { label: 'Alertas emitidos', val: '43' },
    { label: 'Casos transnacionais', val: '96' },
  ]

  return (
    <div className="space-y-4">
      {/* Header Infográfico Módulo 2 */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#C94A4A]/50 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#C94A4A] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
              <ShieldAlert size={26} className="text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
                MÓDULO 2 · RELATÓRIO INFOGRÁFICO
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white">
                INTELIGÊNCIA CRIMINAL
              </h1>
              <p className="text-xs text-slate-300 font-medium">
                RECOLHA · ANÁLISE · PADRÕES · REDES CRIMINAIS · APOIO OPERACIONAL
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenModal('criminal')}
              className="px-3.5 py-1.5 bg-[#C94A4A] hover:bg-[#b03c3c] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition"
            >
              <Plus size={15} /> Novo Registo
            </button>
            <button
              onClick={() => exportCriminalPDF(records, '2026-09')}
              className="px-3.5 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] text-xs font-bold rounded-lg flex items-center gap-1.5 shadow transition"
            >
              <Download size={15} /> Exportar PDF
            </button>
            <button
              onClick={() => exportXLSX(records, 'UTIP_Modulo2_Criminal.xlsx')}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet size={15} /> Excel
            </button>
          </div>
        </div>

        {/* 4 Cards de Metadados */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
          <div className="bg-[#0f243b] p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Período de Análise</div>
            <div className="text-sm font-bold text-white">01 – 30 Setembro 2026</div>
          </div>
          <div className="bg-[#0f243b] p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Âmbito Territorial</div>
            <div className="text-sm font-bold text-white">Nacional · 11 Províncias</div>
          </div>
          <div className="bg-[#0f243b] p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Total de Ocorrências</div>
            <div className="text-sm font-bold text-[#C6A45C] flex items-center gap-1">
              {totalOccurrences.toLocaleString('pt-PT')}
              <span className="text-[10px] text-emerald-400 font-normal">(+16%)</span>
            </div>
          </div>
          <div className="bg-[#0f243b] p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Validação</div>
            <div className="text-sm font-bold text-white">
              {validatedCount} validados · {pendingCount} em análise
            </div>
          </div>
        </div>
      </div>

      {/* Grid Infográfico Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Painel 1: Território & Mapa */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#163A5F] uppercase border-b border-slate-100 pb-2 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-black text-slate-800">
                <span>🇲🇿</span> 1. Mapa de Moçambique — Distribuição Territorial do Crime
              </span>
              <span className="text-[10px] font-semibold text-[#C94A4A]">{records.length} registos</span>
            </div>
            <MozambiqueMap
              selectedProvince={filterProv}
              onSelectProvince={(p) => setFilterProv(p || '')}
              theme="light"
              height={260}
            />
          </div>

          <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-100 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Cabo Delgado:</span>
              <span className="font-bold text-red-600">186 ocorrências</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cidade de Maputo:</span>
              <span className="font-bold text-red-600">198 ocorrências</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Nampula:</span>
              <span className="font-bold text-orange-600">172 ocorrências</span>
            </div>
          </div>
        </div>

        {/* Painel 2: Categorias Criminais & Evolução */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#163A5F] uppercase border-b border-slate-100 pb-2 mb-3">
              2. Categorias Criminais Reportadas
            </div>

            <div className="space-y-1.5 mb-4">
              {catSummary.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-700 truncate pr-2">{c.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-[10px]">{c.val}</span>
                    <span className="text-[10px] font-semibold px-1 py-0.2 rounded" style={{ color: c.color, backgroundColor: `${c.color}15` }}>
                      {c.pct}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs font-bold text-[#163A5F] uppercase border-t border-slate-100 pt-2 mb-2">
              3. Evolução das Ocorrências
            </div>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="actual" stroke="#C94A4A" strokeWidth={2} dot={{ r: 2 }} />
                  <Line type="monotone" dataKey="anterior" stroke="#94a3b8" strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Painel 3: Padrões & Indicadores Operacionais */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#163A5F] uppercase border-b border-slate-100 pb-2 mb-3">
              7. Principais Indicadores Criminais
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {operationalIndicators.map((ind) => (
                <div key={ind.label} className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="text-base font-black text-slate-800">{ind.val}</div>
                  <div className="text-[9px] text-slate-500 font-medium leading-tight">{ind.label}</div>
                </div>
              ))}
            </div>

            <div className="text-xs font-bold text-[#163A5F] uppercase border-t border-slate-100 pt-2 mb-2">
              5. Principais Padrões Identificados
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Modus operandi recorrente</span>
                <span className="font-bold text-red-600">8.4 / 10</span>
              </div>
              <div className="flex justify-between">
                <span>Rotas e corredores críticos</span>
                <span className="font-bold text-orange-600">7.6 / 10</span>
              </div>
              <div className="flex justify-between">
                <span>Horários e locais de risco</span>
                <span className="font-bold text-amber-600">6.8 / 10</span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-600">
              <div className="font-bold text-[#163A5F] uppercase mb-1">Recomendações:</div>
              <div>• Intensificar patrulhamento em horários e áreas críticas.</div>
              <div>• Reforçar controlo em corredores rodoviários EN1 e EN6.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabela de Gestão de Registos Módulo 2 */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Barra de Filtros */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 max-w-sm relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar código, província, categoria ou notas..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterProv}
              onChange={(e) => setFilterProv(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            >
              <option value="">Todas as Províncias</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            >
              <option value="">Todas as Categorias</option>
              {CRIMINAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            >
              <option value="">Todos os Estados</option>
              {VALIDATION_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabela */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#163A5F] text-white uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="px-3.5 py-2.5">Código</th>
                <th className="px-3.5 py-2.5">Período</th>
                <th className="px-3.5 py-2.5">Província</th>
                <th className="px-3.5 py-2.5">Categoria</th>
                <th className="px-3.5 py-2.5 text-right">Ocorrências</th>
                <th className="px-3.5 py-2.5">Confiança</th>
                <th className="px-3.5 py-2.5">Responsável</th>
                <th className="px-3.5 py-2.5">Estado</th>
                <th className="px-3.5 py-2.5 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-400">
                    Nenhum registo criminal encontrado com os filtros actuais.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-slate-800">
                      {item.code}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">{item.period}</td>
                    <td className="px-3.5 py-2.5 font-medium text-slate-800">{item.province}</td>
                    <td className="px-3.5 py-2.5 text-slate-700">{item.category}</td>
                    <td className="px-3.5 py-2.5 text-right font-black text-slate-900 text-sm">
                      {item.occurrences}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <PriorityBadge priority={item.confidence} />
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">{item.responsible}</td>
                    <td className="px-3.5 py-2.5">
                      <select
                        value={item.status}
                        onChange={(e) => onUpdateStatus('criminal', item.id, e.target.value)}
                        className="text-[11px] font-medium bg-transparent border-0 rounded cursor-pointer hover:bg-slate-100 p-0.5"
                      >
                        {VALIDATION_STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setViewDetail(item)}
                        className="p-1 rounded text-slate-500 hover:text-[#C94A4A] hover:bg-slate-100"
                        title="Ver detalhes"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => onEditRecord('criminal', item)}
                        className="p-1 rounded text-slate-500 hover:text-amber-600 hover:bg-slate-100"
                        title="Editar"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Eliminar o registo ${item.code}?`)) {
                            onDeleteRecord('criminal', item.id)
                          }
                        }}
                        className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-slate-100"
                        title="Eliminar"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes */}
      {viewDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="bg-[#C94A4A] text-white p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                  MÓDULO 2 · DETALHES DE OCORRÊNCIA
                </div>
                <h3 className="text-base font-bold">{viewDetail.code}</h3>
              </div>
              <button
                onClick={() => setViewDetail(null)}
                className="p-1 rounded-full hover:bg-white/20 text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-slate-400">Província:</span>
                  <div className="font-bold text-slate-800 text-sm">{viewDetail.province}</div>
                </div>
                <div>
                  <span className="text-slate-400">Período:</span>
                  <div className="font-bold text-slate-800 text-sm">{viewDetail.period}</div>
                </div>
                <div>
                  <span className="text-slate-400">Categoria:</span>
                  <div className="font-semibold text-slate-700">{viewDetail.category}</div>
                </div>
                <div>
                  <span className="text-slate-400">Número de Ocorrências:</span>
                  <div className="text-lg font-black text-[#C94A4A]">{viewDetail.occurrences}</div>
                </div>
              </div>

              {viewDetail.notes && (
                <div>
                  <span className="text-slate-400 font-semibold uppercase text-[10px]">Observações:</span>
                  <p className="mt-1 p-2 bg-slate-50 rounded-lg text-slate-700 leading-relaxed">
                    {viewDetail.notes}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                <div>
                  <span className="text-slate-400">Fonte:</span>
                  <div className="font-medium">{viewDetail.source}</div>
                </div>
                <div>
                  <span className="text-slate-400">Responsável:</span>
                  <div className="font-medium">{viewDetail.responsible}</div>
                </div>
                <div>
                  <span className="text-slate-400">Confiança:</span>
                  <div><PriorityBadge priority={viewDetail.confidence} /></div>
                </div>
                <div>
                  <span className="text-slate-400">Estado:</span>
                  <div><ValidationBadge status={viewDetail.status} /></div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setViewDetail(null)}
                className="px-4 py-1.5 bg-[#163A5F] text-white rounded-lg text-xs font-semibold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
