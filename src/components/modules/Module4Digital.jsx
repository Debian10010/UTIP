import React, { useState, useMemo } from 'react'
import {
  BrainCircuit,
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
  Database,
  Calendar,
  Sparkles,
  RefreshCw,
  FileCheck,
  ChevronRight,
  MoreVertical,
  Activity,
  Server,
  Layers,
  ChevronLeft,
} from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts'
import { ValidationBadge, PriorityBadge } from '../common/Badges'
import { PROVINCES, DIGITAL_CATEGORIES, VALIDATION_STATES } from '../../constants'
import { exportDigitalPDF, exportXLSX, exportCSV } from '../../services/exportService'

export default function Module4Digital({
  records,
  allData,
  onOpenModal,
  onEditRecord,
  onDeleteRecord,
  onUpdateStatus,
}) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [periodFilter, setPeriodFilter] = useState('01/01/2025 - 28/04/2025')
  const [provinceFilter, setProvinceFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stateFilter, setStateFilter] = useState('all')
  const [viewDetail, setViewDetail] = useState(null)
  const [qualityRunning, setQualityRunning] = useState(false)
  const [qualityResults, setQualityResults] = useState(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiResponse, setAiResponse] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  // Incidentes exibidos na tabela (Fiel à Imagem 5)
  const tableIncidents = [
    { code: 'INC-0048', category: 'Cibersegurança', system: 'Plataforma Digital', province: 'Maputo (Prov.)', date: '28/04/2025 10:32', state: 'Em curso', impact: 'Alto', responsible: 'TI-Centro' },
    { code: 'INC-0047', category: 'Dados', system: 'Base de Dados', province: 'Nampula', date: '28/04/2025 09:15', state: 'Resolvido', impact: 'Médio', responsible: 'Analista-Dados' },
    { code: 'INC-0046', category: 'Rede', system: 'Rede Corporativa', province: 'Zambézia', date: '27/04/2025 16:40', state: 'Resolvido', impact: 'Baixo', responsible: 'TI-Regional' },
    { code: 'INC-0045', category: 'Sistemas', system: 'Sistema de Gestão', province: 'Sofala', date: '27/04/2025 14:22', state: 'Em curso', impact: 'Médio', responsible: 'TI-Centro' },
    { code: 'INC-0044', category: 'IA / Machine Learning', system: 'Serviços de IA', province: 'Tete', date: '27/04/2025 11:05', state: 'Crítico', impact: 'Alto', responsible: 'IA-Equipe' },
  ]

  // Donut Categorias (Imagem 5)
  const categoryDonutData = [
    { name: 'Cibersegurança', value: 15, pct: '31%', color: '#1d64c2' },
    { name: 'Sistemas', value: 11, pct: '23%', color: '#0d9488' },
    { name: 'Rede', value: 7, pct: '15%', color: '#f59e0b' },
    { name: 'Dados', value: 6, pct: '13%', color: '#ef4444' },
    { name: 'IA / Machine Learning', value: 4, pct: '8%', color: '#8b5cf6' },
    { name: 'Outros', value: 5, pct: '10%', color: '#64748b' },
  ]

  // Evolução Linha (Imagem 5)
  const evolutionData = [
    { month: 'Jan', total: 10, resolvidos: 7, emCurso: 3 },
    { month: 'Fev', total: 8, resolvidos: 6, emCurso: 2 },
    { month: 'Mar', total: 12, resolvidos: 8, emCurso: 4 },
    { month: 'Abr', total: 16, resolvidos: 11, emCurso: 5 },
  ]

  // Incidentes por Sistema (Imagem 5)
  const systemBarsData = [
    { name: 'Sistema de Gestão', count: 12, color: '#1d64c2' },
    { name: 'Plataforma Digital', count: 10, color: '#0d9488' },
    { name: 'Rede Corporativa', count: 8, color: '#f59e0b' },
    { name: 'Bases de Dados', count: 7, color: '#ef4444' },
    { name: 'Outros', count: 5, color: '#8b5cf6' },
  ]

  // Alertas Recentes (Imagem 5)
  const recentAlerts = [
    { title: 'Incidente crítico detectado', desc: 'Sistema de Gestão - Cabo Delgado', time: 'há 2 horas', dot: 'bg-red-600' },
    { title: 'Dados com inconsistências', desc: 'Base de Dados - Nampula', time: 'há 4 horas', dot: 'bg-amber-500' },
    { title: 'Duplicação de registos', desc: 'Dados - Zambézia', time: 'há 6 horas', dot: 'bg-orange-500' },
    { title: 'Serviço indisponível (resolvido)', desc: 'Plataforma Digital - Sofala', time: 'há 8 horas', dot: 'bg-teal-600' },
  ]

  // Auditoria de Qualidade dos Dados
  const runQualityAudit = () => {
    setQualityRunning(true)
    setTimeout(() => {
      setQualityResults({
        totalChecked: 1284,
        score: 87,
        duplicatesFound: 4,
        incompleteFields: 12,
        date: new Date().toLocaleTimeString('pt-PT'),
      })
      setQualityRunning(false)
    }, 600)
  }

  return (
    <div className="space-y-4">
      {/* Header Banner com Ícone Cilindro (Fiel à Imagem 5) */}
      <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#1d64c2] text-white flex items-center justify-center shadow shrink-0">
            <Database size={24} />
          </div>
          <div>
            <h1 className="text-base md:text-lg font-black text-[#163A5F] tracking-tight">
              Módulo 4 — Inteligência Digital, Dados e IA
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Acompanhamento da qualidade dos dados, incidentes digitais e serviços de inteligência artificial
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <div className="w-2 h-2 rounded-full bg-slate-400"></div>
          <span className="font-semibold text-[11px]">DADOS SIMULADOS</span>
          <span className="text-[10px] text-slate-400">Não representam estatísticas oficiais</span>
        </div>
      </div>

      {/* Subtabs de Navegação (Fiel à Imagem 5) */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto text-xs font-bold text-slate-500 pb-1">
        {[
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'incidents', label: 'Incidentes' },
          { id: 'quality', label: 'Qualidade dos Dados' },
          { id: 'availability', label: 'Disponibilidade' },
          { id: 'ai', label: 'IA e Análises' },
          { id: 'reports', label: 'Relatórios' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 border-b-2 font-bold transition whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#1d64c2] text-[#1d64c2]'
                : 'border-transparent hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Barra de Filtros com Botões Aplicar e Limpar (Fiel à Imagem 5) */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div>
            <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">Período</label>
            <input
              type="text"
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium w-48"
            />
          </div>

          <div>
            <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">Província</label>
            <select
              value={provinceFilter}
              onChange={(e) => setProvinceFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="all">Todas as províncias</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">Categoria</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="all">Todas as categorias</option>
              {DIGITAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">Estado</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="all">Todos os estados</option>
              <option value="Em curso">Em curso</option>
              <option value="Resolvido">Resolvido</option>
              <option value="Crítico">Crítico</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3">
          <button
            onClick={() => {}}
            className="px-4 py-2 bg-[#1d64c2] hover:bg-[#15509d] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Filter size={14} />
            <span>Aplicar filtros</span>
          </button>
          <button
            onClick={() => {
              setProvinceFilter('all')
              setCategoryFilter('all')
              setStateFilter('all')
            }}
            className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Limpar
          </button>
        </div>
      </div>

      {/* 5 Cartões Superiores de Indicadores (Fiel à Imagem 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Total de incidentes (Azul) */}
        <div className="bg-[#1d64c2] text-white p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold opacity-90">Total de incidentes</span>
            <AlertTriangle size={18} className="opacity-80" />
          </div>
          <div className="text-3xl font-black">48</div>
          <div className="text-[10px] text-sky-200 font-semibold mt-1">
            ↑ 12% vs. período anterior
          </div>
        </div>

        {/* Resolvidos (Verde) */}
        <div className="bg-[#0d9488] text-white p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold opacity-90">Resolvidos</span>
            <CheckCircle2 size={18} className="opacity-80" />
          </div>
          <div className="text-3xl font-black">34</div>
          <div className="text-[10px] text-teal-200 font-semibold mt-1">
            ↑ 18% vs. período anterior
          </div>
        </div>

        {/* Em curso (Laranja) */}
        <div className="bg-[#f59e0b] text-white p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold opacity-90">Em curso</span>
            <Activity size={18} className="opacity-80" />
          </div>
          <div className="text-3xl font-black">11</div>
          <div className="text-[10px] text-amber-100 font-semibold mt-1">
            ↓ 8% vs. período anterior
          </div>
        </div>

        {/* Críticos (Vermelho) */}
        <div className="bg-[#ef4444] text-white p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold opacity-90">Críticos</span>
            <AlertTriangle size={18} className="opacity-80" />
          </div>
          <div className="text-3xl font-black">3</div>
          <div className="text-[10px] text-red-200 font-semibold mt-1">
            ↓ 25% vs. período anterior
          </div>
        </div>

        {/* Disponibilidade média (Roxo) */}
        <div className="bg-[#8b5cf6] text-white p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold opacity-90">Disponibilidade média</span>
            <Server size={18} className="opacity-80" />
          </div>
          <div className="text-3xl font-black">99,2%</div>
          <div className="text-[10px] text-purple-200 font-semibold mt-1">
            +0,5% vs. período anterior
          </div>
        </div>
      </div>

      {/* Grid Principal: Gráficos + Coluna Lateral Direita (Fiel à Imagem 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Painel Central com 3 Gráficos (8.5 cols) */}
        <div className="lg:col-span-9 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Gráfico 1: Incidentes por Categoria (Donut) */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide mb-2">
                  Incidentes por categoria
                </h3>
                <div className="h-40 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDonutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {categoryDonutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-sm font-black text-slate-800">48</span>
                    <span className="text-[8px] text-slate-400 uppercase font-bold">incidentes</span>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] text-slate-600 mt-2">
                  {categoryDonutData.map((c) => (
                    <div key={c.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }}></span>
                        <span className="truncate">{c.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">{c.pct} ({c.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Gráfico 2: Evolução dos Incidentes */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide mb-2">
                  Evolução dos incidentes
                </h3>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={evolutionData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 9 }} />
                      <YAxis tick={{ fontSize: 9 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="total" stroke="#1d64c2" strokeWidth={2} dot={{ r: 3 }} name="Total" />
                      <Line type="monotone" dataKey="resolvidos" stroke="#0d9488" strokeWidth={2} dot={{ r: 3 }} name="Resolvidos" />
                      <Line type="monotone" dataKey="emCurso" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Em curso" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-center gap-4 text-[10px] text-slate-600 mt-3 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1d64c2]"></span> Total</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#0d9488]"></span> Resolvidos</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span> Em curso</span>
                </div>
              </div>
            </div>

            {/* Gráfico 3: Incidentes por Sistema (Horizontal Bars) */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide mb-2">
                  Incidentes por sistema
                </h3>
                <div className="space-y-2.5 pt-2">
                  {systemBarsData.map((s) => (
                    <div key={s.name}>
                      <div className="flex justify-between text-[10.5px] font-semibold text-slate-700 mb-1">
                        <span>{s.name}</span>
                        <span className="font-bold text-slate-900">{s.count}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(s.count / 14) * 100}%`, backgroundColor: s.color }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-100 mt-3">
                Distribuição nos sistemas corporativos
              </div>
            </div>
          </div>

          {/* Tabela de Últimos Incidentes Registados (Fiel à Imagem 5) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Database size={15} className="text-[#1d64c2]" />
                Últimos incidentes registados
              </h3>
              <button
                onClick={() => onOpenModal('digital')}
                className="text-xs text-[#1d64c2] font-bold hover:underline cursor-pointer"
              >
                + Registar incidente
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[9.5px] font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Categoria</th>
                    <th className="py-2.5 px-3">Sistema</th>
                    <th className="py-2.5 px-3">Província</th>
                    <th className="py-2.5 px-3">Data de ocorrência</th>
                    <th className="py-2.5 px-3">Estado</th>
                    <th className="py-2.5 px-3">Impacto</th>
                    <th className="py-2.5 px-3">Responsável</th>
                    <th className="py-2.5 px-3 text-right">Acções</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tableIncidents.map((inc) => (
                    <tr key={inc.code} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-bold text-slate-800">{inc.code}</td>
                      <td className="py-2 px-3 text-slate-700">{inc.category}</td>
                      <td className="py-2 px-3 font-semibold text-slate-800">{inc.system}</td>
                      <td className="py-2 px-3 text-slate-600">{inc.province}</td>
                      <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">{inc.date}</td>
                      <td className="py-2 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-bold ${
                          inc.state === 'Resolvido'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inc.state === 'Em curso'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {inc.state}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                          inc.impact === 'Alto'
                            ? 'bg-red-50 text-red-700'
                            : inc.impact === 'Médio'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {inc.impact}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-600">{inc.responsible}</td>
                      <td className="py-2 px-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setViewDetail(inc)}
                          className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-100 cursor-pointer"
                          title="Ver detalhes"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => onEditRecord('digital', inc)}
                          className="p-1 rounded text-slate-400 hover:text-amber-600 hover:bg-slate-100 cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer">
                          <MoreVertical size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="p-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Mostrando 5 de 48 registos</span>
              <div className="flex items-center gap-1 font-semibold">
                <button className="p-1 rounded hover:bg-slate-200 cursor-pointer"><ChevronLeft size={14} /></button>
                <span className="w-6 h-6 rounded bg-[#1d64c2] text-white flex items-center justify-center font-bold text-[11px]">1</span>
                <span className="w-6 h-6 rounded hover:bg-slate-200 flex items-center justify-center cursor-pointer">2</span>
                <span className="w-6 h-6 rounded hover:bg-slate-200 flex items-center justify-center cursor-pointer">3</span>
                <span className="w-6 h-6 rounded hover:bg-slate-200 flex items-center justify-center cursor-pointer">4</span>
                <span className="w-6 h-6 rounded hover:bg-slate-200 flex items-center justify-center cursor-pointer">5</span>
                <span>...</span>
                <span className="w-6 h-6 rounded hover:bg-slate-200 flex items-center justify-center cursor-pointer">10</span>
                <button className="p-1 rounded hover:bg-slate-200 cursor-pointer"><ChevronRight size={14} /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Lateral Direita: Estado da IA + Alertas + Acções Rápidas (3.5 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Card: Estado da IA */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BrainCircuit size={18} className="text-[#1d64c2]" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                  Estado da IA
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Operacional
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Modelos activos</span>
                <span className="font-bold text-slate-800">3</span>
              </div>
              <div className="flex justify-between">
                <span>Última análise</span>
                <span className="font-medium text-slate-800">28/04/2025 13:45</span>
              </div>
              <div className="flex justify-between">
                <span>Precisão estimada</span>
                <span className="font-bold text-emerald-700">92,4%</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('ai')}
              className="w-full pt-2 text-center text-xs text-[#1d64c2] font-bold hover:underline flex items-center justify-center gap-1 cursor-pointer border-t border-slate-100"
            >
              <span>Ver detalhes da IA</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Card: Alertas Recentes */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Alertas recentes
              </h3>
              <span className="text-[10px] text-[#1d64c2] font-bold hover:underline cursor-pointer">
                Ver todos
              </span>
            </div>

            <div className="space-y-2.5">
              {recentAlerts.map((a, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${a.dot}`}></span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-800 leading-tight">{a.title}</div>
                    <div className="text-[10.5px] text-slate-500 truncate">{a.desc}</div>
                    <div className="text-[9.5px] text-slate-400 mt-0.5">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card: Acções Rápidas */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
              Acções rápidas
            </h3>

            <button
              onClick={() => onOpenModal('digital')}
              className="w-full py-2 px-3 bg-[#1d64c2] hover:bg-[#15509d] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Plus size={15} />
              <span>Registar incidente</span>
            </button>

            <button
              onClick={runQualityAudit}
              className="w-full py-2 px-3 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <FileCheck size={15} />
              <span>Verificar qualidade dos dados</span>
            </button>

            <button
              onClick={() => exportDigitalPDF(records, '2026-09')}
              className="w-full py-2 px-3 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Download size={15} />
              <span>Gerar relatório técnico</span>
            </button>

            <button
              onClick={() => exportXLSX(records, 'UTIP_Modulo4_Digital.xlsx')}
              className="w-full py-2 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <FileSpreadsheet size={15} className="text-emerald-600" />
              <span>Exportar dados</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
