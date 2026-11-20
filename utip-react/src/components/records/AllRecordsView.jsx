import React, { useState, useMemo } from 'react'
import {
  ClipboardList,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Plus,
} from 'lucide-react'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, MODULES, VALIDATION_STATES } from '../../constants'
import { exportCSV, exportXLSX } from '../../services/exportService'

export default function AllRecordsView({
  allData,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [selectedModule, setSelectedModule] = useState('all') // 'all' | 'strategic' | 'criminal' | 'operational' | 'digital'
  const [search, setSearch] = useState('')
  const [filterProv, setFilterProv] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  // Unifica todos os registos com anotação de módulo
  const unifiedRecords = useMemo(() => {
    const { strategic = [], criminal = [], operational = [], digital = [] } = allData || {}
    const sList = Array.isArray(strategic) ? strategic.filter(Boolean) : []
    const cList = Array.isArray(criminal) ? criminal.filter(Boolean) : []
    const oList = Array.isArray(operational) ? operational.filter(Boolean) : []
    const dList = Array.isArray(digital) ? digital.filter(Boolean) : []

    const s = sList.map((r) => ({
      ...r,
      moduleId: 'strategic',
      moduleName: 'Estratégica',
      moduleColor: '#245B8F',
      summary: r.description || r.indicator || 'Registo Estratégico',
    }))
    const c = cList.map((r) => ({
      ...r,
      moduleId: 'criminal',
      moduleName: 'Criminal',
      moduleColor: '#C94A4A',
      summary: `${r.category || 'Ocorrência'} (${r.occurrences || 0} ocorrências)`,
    }))
    const o = oList.map((r) => ({
      ...r,
      moduleId: 'operational',
      moduleName: 'Operacional',
      moduleColor: '#21865B',
      summary: `${r.title || r.category || 'Operação'} (${r.completionPct || 0}%)`,
    }))
    const d = dList.map((r) => ({
      ...r,
      moduleId: 'digital',
      moduleName: 'Digital e IA',
      moduleColor: '#7C3AED',
      summary: `${r.system || r.systemType || 'Sistema'} — ${r.category || r.recordCategory || r.digitalDomain || 'Geral'}`,
    }))

    return [...s, ...c, ...o, ...d]
  }, [allData])

  // Filtros aplicados
  const filtered = useMemo(() => {
    return unifiedRecords.filter((r) => {
      const matchMod = selectedModule === 'all' || r.moduleId === selectedModule
      const matchProv = !filterProv || r.province === filterProv
      const matchStatus = !filterStatus || r.status === filterStatus
      const matchSearch =
        !search ||
        `${r.code} ${r.province} ${r.summary} ${r.responsible} ${r.category || ''}`
          .toLowerCase()
          .includes(search.toLowerCase())
      return matchMod && matchProv && matchStatus && matchSearch
    })
  }, [unifiedRecords, selectedModule, filterProv, filterStatus, search])

  // Exportação
  const handleExportCSV = () => {
    const modNames = { all: 'Todos', strategic: 'M1_Estrategica', criminal: 'M2_Criminal', operational: 'M3_Operacional', digital: 'M4_Digital' }
    exportCSV(filtered, `UTIP_Registos_${modNames[selectedModule] || 'Gerais'}.csv`)
  }

  const handleExportXLSX = () => {
    const modNames = { all: 'Todos_Registos', strategic: 'M1_Estrategica', criminal: 'M2_Criminal', operational: 'M3_Operacional', digital: 'M4_Digital' }
    exportXLSX(filtered, `UTIP_Registos_${modNames[selectedModule] || 'Gerais'}.xlsx`, 'Registos Oficiais')
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#245B8F]/60 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
            CENTRO DE DADOS INTEGRADO
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <ClipboardList size={24} className="text-[#C6A45C]" />
            Registos Integrados
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            Gestão unificada, pesquisa global e consulta de dados dos quatro módulos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenModal(selectedModule === 'all' ? 'strategic' : selectedModule)}
              className="px-3.5 py-1.5 bg-[#245B8F] hover:bg-[#1a446c] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus size={15} /> Novo Registo {selectedModule !== 'all' ? '(' + selectedModule + ')' : ''}
            </button>
            {selectedModule === 'all' && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  onClick={() => onOpenModal('strategic')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium rounded transition cursor-pointer"
                  title="Criar no Módulo 1 (Estratégica)"
                >
                  + M1
                </button>
                <button
                  onClick={() => onOpenModal('criminal')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium rounded transition cursor-pointer"
                  title="Criar no Módulo 2 (Criminal)"
                >
                  + M2
                </button>
                <button
                  onClick={() => onOpenModal('operational')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium rounded transition cursor-pointer"
                  title="Criar no Módulo 3 (Operacional)"
                >
                  + M3
                </button>
                <button
                  onClick={() => onOpenModal('digital')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium rounded transition cursor-pointer"
                  title="Criar no Módulo 4 (Digital)"
                >
                  + M4
                </button>
              </div>
            )}
          </div>
          <button
            onClick={handleExportXLSX}
            className="px-3 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] text-xs font-bold rounded-lg flex items-center gap-1.5 transition"
          >
            <FileSpreadsheet size={15} /> Exportar Excel
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition"
          >
            <Download size={15} /> CSV
          </button>
        </div>
      </div>

      {/* Tabs por Módulo */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setSelectedModule('all')}
          className={`px-3 py-1.5 rounded-lg font-bold transition ${
            selectedModule === 'all'
              ? 'bg-[#163A5F] text-white shadow'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Todos os Módulos ({unifiedRecords.length})
        </button>
        {MODULES.map((m) => {
          const count = unifiedRecords.filter((r) => r.moduleId === m.id).length
          const isSel = selectedModule === m.id
          return (
            <button
              key={m.id}
              onClick={() => setSelectedModule(m.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                isSel
                  ? 'text-white shadow'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
              style={{ backgroundColor: isSel ? m.color : undefined }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }}></span>
              <span>{m.short}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSel ? 'bg-black/20' : 'bg-slate-100'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Tabela Unificada */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Barra de Filtros */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 max-w-sm relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar código, província, resumo ou responsável..."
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
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            >
              <option value="">Todos os Estados</option>
              {VALIDATION_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <span className="text-xs text-slate-500 font-medium">
              {filtered.length} registos
            </span>
          </div>
        </div>

        {/* Tabela de Dados */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#163A5F] text-white uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="px-3.5 py-2.5">Código</th>
                <th className="px-3.5 py-2.5">Módulo</th>
                <th className="px-3.5 py-2.5">Província</th>
                <th className="px-3.5 py-2.5">Período / Data</th>
                <th className="px-3.5 py-2.5">Resumo / Conteúdo</th>
                <th className="px-3.5 py-2.5">Responsável</th>
                <th className="px-3.5 py-2.5">Estado Validação</th>
                <th className="px-3.5 py-2.5 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">
                    Nenhum registo encontrado para os filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id || item._id} className="hover:bg-slate-50 transition">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-slate-800">
                      {item.code}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-xs"
                        style={{ backgroundColor: item.moduleColor }}
                      >
                        {item.moduleName}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-slate-800">{item.province}</td>
                    <td className="px-3.5 py-2.5 text-slate-600">{item.period || item.occurrenceDate || item.startDate}</td>
                    <td className="px-3.5 py-2.5 max-w-sm truncate text-slate-700">
                      {item.summary}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">{item.responsible}</td>
                    <td className="px-3.5 py-2.5">
                      <select
                        value={item.status}
                        onChange={(e) => onUpdateStatus(item.moduleId, item.id || item._id, e.target.value)}
                        className="text-[11px] font-medium bg-transparent border-0 rounded cursor-pointer hover:bg-slate-100 p-0.5"
                      >
                        {VALIDATION_STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => onEditRecord(item.moduleId, item)}
                        className="p-1 rounded text-slate-500 hover:text-amber-600 hover:bg-slate-100"
                        title="Editar"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Eliminar o registo ${item.code}?`)) {
                            onDeleteRecord(item.moduleId, item.id || item._id)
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
    </div>
  )
}
