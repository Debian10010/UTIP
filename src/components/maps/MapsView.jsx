import React, { useState, useMemo } from 'react'
import {
  MapPinned,
  Layers,
  Filter,
  Shield,
  Search,
} from 'lucide-react'
import MozambiqueMap from '../common/MozambiqueMap'
import { useTheme } from '../../hooks/useTheme'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES } from '../../constants'

export default function MapsView({ allData }) {
  const { isDark } = useTheme()
  const [selectedProvince, setSelectedProvince] = useState('Cabo Delgado')
  const [layer, setLayer] = useState('all') // 'all' | 'criminal' | 'operational' | 'strategic'

  const { strategic = [], criminal = [], operational = [], digital = [] } = allData || {}

  const sList = Array.isArray(strategic) ? strategic : []
  const cList = Array.isArray(criminal) ? criminal : []
  const oList = Array.isArray(operational) ? operational : []
  const dList = Array.isArray(digital) ? digital : []

  // Registos da província seleccionada
  const provinceRecords = useMemo(() => {
    if (!selectedProvince) return []

    const list = []
    if (layer === 'all' || layer === 'strategic') {
      sList.filter((r) => r && r.province === selectedProvince).forEach((r) =>
        list.push({ ...r, type: 'Estratégica', color: '#245B8F', title: r.category || 'Registo Estratégico', detail: r.indicator || '' })
      )
    }
    if (layer === 'all' || layer === 'criminal') {
      cList.filter((r) => r && r.province === selectedProvince).forEach((r) =>
        list.push({ ...r, type: 'Criminal', color: '#C94A4A', title: r.category || 'Ocorrência Criminal', detail: `${r.occurrences || 0} ocorrências` })
      )
    }
    if (layer === 'all' || layer === 'operational') {
      oList.filter((r) => r && r.province === selectedProvince).forEach((r) =>
        list.push({ ...r, type: 'Operacional', color: '#21865B', title: r.title || r.category || 'Actividade Operacional', detail: `${r.executionState || 'Em curso'} (${r.completionPct || 0}%)` })
      )
    }
    if (layer === 'all') {
      dList.filter((r) => r && r.province === selectedProvince).forEach((r) =>
        list.push({ ...r, type: 'Digital', color: '#7C3AED', title: r.category || r.recordCategory || 'Registo Digital', detail: r.system || r.digitalDomain || '' })
      )
    }
    return list
  }, [allData, selectedProvince, layer, sList, cList, oList, dList])

  // Total de ocorrências na província
  const totalProvOccurrences = useMemo(() => {
    return cList
      .filter((c) => c && c.province === selectedProvince)
      .reduce((sum, c) => sum + (Number(c?.occurrences) || 0), 0)
  }, [cList, selectedProvince])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#245B8F]/60 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
            ANÁLISE ESPACIAL E TERRITORIAL
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <MapPinned size={24} className="text-[#C6A45C]" />
            <span>🇲🇿</span> Mapa Oficial de Moçambique & Georreferência Nacional
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            Visualização cartográfica das 11 províncias de Moçambique com camadas multi-módulo
          </p>
        </div>

        {/* Camadas do Mapa */}
        <div className="flex items-center gap-2 bg-[#0f243b] p-1.5 rounded-xl border border-white/10 text-xs">
          <Layers size={14} className="text-[#C6A45C] ml-1" />
          <span className="text-slate-300 mr-1">Camada:</span>
          {['all', 'strategic', 'criminal', 'operational'].map((l) => (
            <button
              key={l}
              onClick={() => setLayer(l)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition capitalize ${
                layer === l
                  ? 'bg-[#245B8F] text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {l === 'all' ? 'Todas' : l === 'strategic' ? 'Estratégica' : l === 'criminal' ? 'Criminal' : 'Operacional'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Principal: Mapa + Detalhe Territorial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Mapa Interactivo (7 cols) */}
        <div className="lg:col-span-7 bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <span className="text-xs font-bold text-[#163A5F] uppercase">
                Cartografia das 11 Províncias (Clique para Inspeccionar)
              </span>
              <span className="text-[10px] text-slate-500">República de Moçambique</span>
            </div>
            <MozambiqueMap
              selectedProvince={selectedProvince}
              onSelectProvince={(p) => setSelectedProvince(p || 'Cidade de Maputo')}
              theme={isDark ? 'dark' : 'light'}
              height={360}
            />
          </div>

          <div className="text-[10px] text-slate-400 mt-2 text-center">
            Informação territorial agregada para protecção de meios e itinerários tácticos sensíveis.
          </div>
        </div>

        {/* Painel de Análise da Província Seleccionada (5 cols) */}
        <div className="lg:col-span-5 bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <div className="text-[10px] font-bold text-[#C6A45C] uppercase">Unidade Territorial</div>
                <h2 className="text-lg font-black text-[#163A5F]">{selectedProvince}</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                {provinceRecords.length} registos
              </span>
            </div>

            {/* Micro KPIs da Província */}
            <div className="grid grid-cols-2 gap-2 my-3 text-center">
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200">
                <div className="text-lg font-black text-red-700">
                  {totalProvOccurrences > 0 ? totalProvOccurrences : '—'}
                </div>
                <div className="text-[10px] text-red-800 font-semibold uppercase">Ocorrências Criminais</div>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200">
                <div className="text-lg font-black text-blue-700">
                  {oList.filter((o) => o && o.province === selectedProvince).length}
                </div>
                <div className="text-[10px] text-blue-800 font-semibold uppercase">Actividades no Terreno</div>
              </div>
            </div>

            {/* Lista de Registos da Província */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-700 uppercase">
                Registos Activos em {selectedProvince}:
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {provinceRecords.length === 0 ? (
                  <div className="text-xs text-slate-400 py-4 text-center">
                    Nenhum registo associado a esta província na camada actual.
                  </div>
                ) : (
                  provinceRecords.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        <div className="truncate">
                          <div className="font-semibold text-slate-800 truncate">{item.title}</div>
                          <div className="text-[10px] text-slate-500">{item.detail}</div>
                        </div>
                      </div>
                      <ValidationBadge status={item.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-[10px] text-slate-500">
            Províncias de Moçambique: Niassa, Cabo Delgado, Nampula, Zambézia, Tete, Manica, Sofala, Inhambane, Gaza, Província de Maputo e Cidade de Maputo.
          </div>
        </div>
      </div>
    </div>
  )
}
