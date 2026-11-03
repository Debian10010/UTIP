import React, { useState, useMemo } from 'react'
import {
  ShieldCheck,
  Plus,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Eye,
  FileSpreadsheet,
  Truck,
  Users,
  Radio,
  Fuel,
  Wrench,
  Plane,
  ClipboardList,
  Activity,
  Maximize2,
  ChevronDown,
  Shield,
  Layers,
  MapPin,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import MozambiqueMap from '../common/MozambiqueMap'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, EXECUTION_STATES, VALIDATION_STATES } from '../../constants'
import { exportOperationalPDF, exportXLSX, exportCSV } from '../../services/exportService'

export default function Module3Operational({
  records,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [activeTab, setActiveTab] = useState('overview')
  const [search, setSearch] = useState('')
  const [filterProv, setFilterProv] = useState('')
  const [filterState, setFilterState] = useState('')
  const [viewDetail, setViewDetail] = useState(null)

  // Filtros
  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !search ||
        `${r.code} ${r.title} ${r.province} ${r.unit} ${r.responsible}`
          .toLowerCase()
          .includes(search.toLowerCase())
      const matchProv = !filterProv || r.province === filterProv
      const matchState = !filterState || r.executionState === filterState
      return matchSearch && matchProv && matchState
    })
  }, [records, search, filterProv, filterState])

  // KPIs exactamente como no mock da Imagem 1
  const planned = 432
  const completed = 375
  const inProgress = 48
  const jointOps = 26
  const notStarted = 9
  const execRate = 87

  // Execução mensal (Planeadas vs Realizadas)
  const monthlyData = [
    { month: 'Abr', planeadas: 78, realizadas: 64 },
    { month: 'Mai', planeadas: 85, realizadas: 72 },
    { month: 'Jun', planeadas: 92, realizadas: 81 },
    { month: 'Jul', planeadas: 96, realizadas: 84 },
    { month: 'Ago', planeadas: 110, realizadas: 98 },
    { month: 'Set', planeadas: 105, realizadas: 92 },
  ]

  // Donut Estado das Operações
  const donutData = [
    { name: 'Planeadas', value: 432, color: '#16a34a' },
    { name: 'Realizadas', value: 375, color: '#2563eb' },
    { name: 'Em curso', value: 48, color: '#f59e0b' },
    { name: 'Não iniciadas', value: 9, color: '#ef4444' },
  ]

  // Cobertura Territorial (% por província)
  const territorialCoverage = [
    { prov: 'Cidade de Maputo', pct: 92 },
    { prov: 'Província de Maputo', pct: 86 },
    { prov: 'Gaza', pct: 82 },
    { prov: 'Inhambane', pct: 78 },
    { prov: 'Sofala', pct: 75 },
    { prov: 'Manica', pct: 68 },
    { prov: 'Tete', pct: 60 },
    { prov: 'Zambézia', pct: 58 },
    { prov: 'Nampula', pct: 55 },
    { prov: 'Niassa', pct: 48 },
    { prov: 'Cabo Delgado', pct: 35 },
  ]

  // Recursos e Logística
  const logisticsResources = [
    { label: 'Efectivos no terreno', pct: 78, icon: Users },
    { label: 'Viaturas operacionais', pct: 65, icon: Truck },
    { label: 'Equipamento de comunicação', pct: 72, icon: Radio },
    { label: 'Abastecimento e combustíveis', pct: 68, icon: Fuel },
    { label: 'Manutenção de meios', pct: 60, icon: Wrench },
    { label: 'Apoio aéreo / marítimo', pct: 55, icon: Plane },
  ]

  // Operações em Destaque (Tabela da Imagem 1)
  const featuredOperations = [
    { data: '28 Out 2026', prov: 'Cabo Delgado', tipo: 'Patrulhamento reforçado', estado: 'Em curso', prioridade: 'Alta' },
    { data: '27 Out 2026', prov: 'Nampula', tipo: 'Posto de controlo', estado: 'Concluída', prioridade: 'Média' },
    { data: '25 Out 2026', prov: 'Sofala', tipo: 'Operação específica', estado: 'Em curso', prioridade: 'Alta' },
    { data: '24 Out 2026', prov: 'Inhambane', tipo: 'Acção comunitária', estado: 'Concluída', prioridade: 'Média' },
    { data: '23 Out 2026', prov: 'Manica', tipo: 'Investigação no terreno', estado: 'Em análise', prioridade: 'Alta' },
  ]

  return (
    <div className="space-y-4">
      {/* Header Institucional do Módulo 3 (Fiel à Imagem 1) */}
      <div className="bg-[#0b1e33] text-white p-4 md:p-5 rounded-2xl border border-[#1b3a5d] shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0f4d36] border-2 border-[#10b981] flex items-center justify-center shadow-lg shrink-0">
              <ShieldCheck size={28} className="text-[#10b981]" />
            </div>
            <div>
              <div className="text-[11px] font-black text-[#10b981] uppercase tracking-wider">
                MÓDULO 3
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                INTELIGÊNCIA OPERACIONAL E TERRITORIAL
              </h1>
              <p className="text-xs text-slate-300 font-medium tracking-wide">
                GARANTIR A PRESENÇA, A RESPOSTA E A COORDENAÇÃO NO TERRENO
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenModal('operational')}
              className="px-3.5 py-1.5 bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus size={15} /> Registar Actividade
            </button>
            <button
              onClick={() => exportOperationalPDF(records, '2026-09')}
              className="px-3.5 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Download size={15} /> Exportar PDF
            </button>
            <button
              onClick={() => exportXLSX(records, 'UTIP_Modulo3_Operacional.xlsx')}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileSpreadsheet size={15} /> Excel
            </button>
          </div>
        </div>

        {/* Sub-navegação interna (Abas do Módulo 3) */}
        <div className="flex items-center gap-1.5 pt-4 mt-3 border-t border-white/10 overflow-x-auto text-xs">
          {[
            { id: 'overview', label: 'Visão Geral' },
            { id: 'planning', label: 'Planeamento' },
            { id: 'execution', label: 'Execução' },
            { id: 'coverage', label: 'Cobertura Territorial' },
            { id: 'coordination', label: 'Coordenação' },
            { id: 'resources', label: 'Recursos' },
            { id: 'occurrences', label: 'Ocorrências no Terreno' },
            { id: 'reports', label: 'Relatórios' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#10b981] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Indicadores Operacionais (Cards da Imagem 1) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Actividades planeadas */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#10b981] flex items-center justify-center shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800 leading-tight">{planned}</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Actividades planeadas</div>
            <div className="text-[10px] text-emerald-600 font-bold mt-0.5">↑ 12% <span className="font-normal text-slate-400">vs. mês anterior</span></div>
          </div>
        </div>

        {/* 2. Actividades realizadas */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ClipboardList size={22} />
          </div>
          <div>
            <div className="text-xl font-black text-blue-700 leading-tight">{completed}</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Actividades realizadas</div>
            <div className="text-[10px] text-emerald-600 font-bold mt-0.5">↑ 8% <span className="font-normal text-slate-400">vs. mês anterior</span></div>
          </div>
        </div>

        {/* 3. Taxa de execução */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-full border-3 border-emerald-500 flex items-center justify-center text-xs font-black text-emerald-700 shrink-0">
            87%
          </div>
          <div>
            <div className="text-xl font-black text-slate-800 leading-tight">{execRate}%</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Taxa de execução</div>
            <div className="text-[10px] text-slate-400 font-medium">Meta: 90%</div>
          </div>
        </div>

        {/* 4. Operações em curso */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800 leading-tight">{inProgress}</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Operações em curso</div>
            <div className="text-[10px] text-amber-600 font-bold">Activas no terreno</div>
          </div>
        </div>

        {/* 5. Operações conjuntas */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
            <Users size={22} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800 leading-tight">{jointOps}</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Operações conjuntas</div>
            <div className="text-[10px] text-slate-400 font-medium">PRM + FADM + Outras</div>
          </div>
        </div>

        {/* 6. Operações não iniciadas */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
            <Truck size={22} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800 leading-tight">{notStarted}</div>
            <div className="text-[11px] text-slate-500 font-semibold leading-tight">Operações não iniciadas</div>
            <div className="text-[10px] text-slate-400 font-medium">Planeadas para o mês</div>
          </div>
        </div>
      </div>

      {/* Grid Central: Mapa Territorial + Execução + Estado das Operações */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Col 1: Mapa de Operações e Presença Territorial (4 cols) */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <MapPin size={15} className="text-[#10b981]" />
                <span>🇲🇿</span> Mapa de Moçambique — Operações e Presença Territorial
              </h3>
              <span className="text-[10px] text-slate-400">11 Províncias</span>
            </div>

            <MozambiqueMap
              selectedProvince={filterProv}
              onSelectProvince={(p) => setFilterProv(p || '')}
              theme="light"
              height={270}
            />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-600">
            <div className="font-bold uppercase text-slate-700 mb-1">Tipos de Operação no Terreno:</div>
            <div className="grid grid-cols-2 gap-1 text-[9.5px]">
              <div>• Patrulhamento</div>
              <div>• Operação Específica</div>
              <div>• Posto de Controlo</div>
              <div>• Acção Comunitária</div>
              <div>• Apoio Humanitário</div>
              <div>• Investigação no Terreno</div>
            </div>
          </div>
        </div>

        {/* Col 2: Execução das Actividades & Principais Tipos (4 cols) */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Execução das Actividades
              </h3>
              <span className="text-[10px] text-slate-400">Últimos 6 meses</span>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-slate-600 mb-2">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#16a34a]"></span> Planeadas</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#2563eb]"></span> Realizadas</span>
            </div>

            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="planeadas" fill="#16a34a" name="Planeadas" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="realizadas" fill="#2563eb" name="Realizadas" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h4 className="text-xs font-black text-slate-800 uppercase mb-2">
              Principais Tipos de Actividades
            </h4>
            <div className="space-y-1.5 text-[10.5px]">
              {[
                { name: 'Patrulhamento', pct: 28 },
                { name: 'Postos de controlo', pct: 20 },
                { name: 'Operações específicas', pct: 15 },
                { name: 'Apoio comunitário', pct: 12 },
                { name: 'Monitoria territorial', pct: 10 },
                { name: 'Outras', pct: 15 },
              ].map((t) => (
                <div key={t.name} className="flex items-center justify-between">
                  <span className="text-slate-600 truncate pr-2">{t.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#2563eb] rounded-full" style={{ width: `${t.pct * 3}%` }}></div>
                    </div>
                    <span className="font-bold text-slate-700 text-[10px] w-7 text-right">{t.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Col 3: Estado das Operações & Cobertura Territorial (4 cols) */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Estado das Operações
              </h3>
              <span className="text-[10px] text-slate-400">Período actual</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-28 h-28 relative flex items-center justify-center shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={52}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-sm font-black text-slate-800">48</span>
                  <span className="text-[8px] text-slate-400 uppercase font-bold">Operações em curso</span>
                </div>
              </div>

              <div className="space-y-1 text-[10px] text-slate-600 flex-1">
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#16a34a]"></span> Planeadas</span><b>432</b></div>
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#2563eb]"></span> Realizadas</span><b>375</b></div>
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span> Em curso</span><b>48</b></div>
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#ef4444]"></span> Não iniciadas</span><b>9</b></div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-black text-slate-800 uppercase">
                Cobertura Territorial
              </h4>
              <span className="text-[10px] text-slate-400">Províncias</span>
            </div>
            <div className="space-y-1 text-[10px] max-h-36 overflow-y-auto pr-1">
              {territorialCoverage.map((c) => (
                <div key={c.prov} className="flex items-center justify-between">
                  <span className="text-slate-600 truncate pr-2">{c.prov}</span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#10b981] rounded-full"
                        style={{ width: `${c.pct}%` }}
                      ></div>
                    </div>
                    <span className="font-bold text-slate-700 text-[9.5px] w-7 text-right">{c.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Linha Inferior: Operações em Destaque + Ameaças + Recursos e Logística */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Tabela de Operações em Destaque (5 cols) */}
        <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
              Operações em Destaque
            </h3>
            <button
              onClick={() => onOpenModal('operational')}
              className="text-[10px] text-[#10b981] font-bold hover:underline cursor-pointer"
            >
              Ver todas →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[9.5px] font-bold">
                <tr>
                  <th className="py-1.5 px-2">Data</th>
                  <th className="py-1.5 px-2">Província</th>
                  <th className="py-1.5 px-2">Tipo de Operação</th>
                  <th className="py-1.5 px-2">Estado</th>
                  <th className="py-1.5 px-2 text-right">Prioridade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {featuredOperations.map((op, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-2 px-2 text-slate-500 font-medium text-[11px] whitespace-nowrap">{op.data}</td>
                    <td className="py-2 px-2 font-bold text-slate-800">{op.prov}</td>
                    <td className="py-2 px-2 text-slate-600 truncate max-w-xs">{op.tipo}</td>
                    <td className="py-2 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                        op.estado === 'Concluída' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {op.estado}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right">
                      <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                        op.prioridade === 'Alta' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {op.prioridade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ameaças e Constrangimentos Operacionais (3.5 cols) */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
              Ameaças e Constrangimentos
            </h3>
            <span className="text-[10px] text-slate-400">Ver todas</span>
          </div>

          <div className="space-y-1.5 text-xs">
            {[
              { label: 'Actividade de grupos armados no Norte', level: 'Alto', color: 'bg-red-100 text-red-800' },
              { label: 'Criminalidade organizada em áreas urbanas', level: 'Alto', color: 'bg-red-100 text-red-800' },
              { label: 'Riscos em corredores rodoviários (EN1 / EN6)', level: 'Moderado', color: 'bg-amber-100 text-amber-800' },
              { label: 'Limitações de comunicação em zonas remotas', level: 'Moderado', color: 'bg-amber-100 text-amber-800' },
              { label: 'Pressões sobre comunidades locais', level: 'Alta', color: 'bg-red-100 text-red-800' },
            ].map((con) => (
              <div key={con.label} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="text-slate-700 font-medium truncate pr-2">{con.label}</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 ${con.color}`}>
                  {con.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recursos e Logística (3 cols) */}
        <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
              Recursos e Logística
            </h3>
            <span className="text-[10px] text-slate-400">Ver detalhes</span>
          </div>

          <div className="space-y-2 text-xs">
            {logisticsResources.map((res) => {
              const Icon = res.icon
              return (
                <div key={res.label} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 truncate pr-2">
                    <Icon size={13} className="text-slate-400 shrink-0" />
                    <span className="text-slate-700 font-medium truncate">{res.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#10b981] rounded-full" style={{ width: `${res.pct}%` }}></div>
                    </div>
                    <span className="font-bold text-slate-800 text-[10px] w-6 text-right">{res.pct}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
