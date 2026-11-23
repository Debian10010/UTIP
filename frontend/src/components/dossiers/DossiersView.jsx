import React, { useState } from 'react'
import {
  FolderLock,
  Search,
  FileText,
  ShieldAlert,
  Lock,
  UserCheck,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Eye,
  Download,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { PROVINCES } from '../../constants'

export default function DossiersView() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('Todos')
  const [selectedDossier, setSelectedDossier] = useState(null)

  // Dossiês Oficiais de Investigação Criminal (SERNIC)
  const initialDossiers = [
    {
      id: 'DOS-2026-0881',
      title: 'Rede Transnacional de Tráfico de Narcóticos e Branqueamento',
      unit: 'Brigada Central de Narcóticos — Direcção Central do SERNIC',
      province: 'Cidade de Maputo',
      district: 'KaMpfumo',
      status: 'Em Investigação Activa',
      classification: 'SECRETO / RESERVADO SERNIC',
      leadInvestigator: 'Inspector Principal A. Cossa (SERNIC-INV-012)',
      openedDate: '2026-01-14',
      targetsCount: 6,
      piecesCount: 28,
      summary: 'Operação de inteligência criminal em articulação com unidades provinciais visando desmantelamento de entreposto de distribuição de estupefacientes no corredor sul.',
    },
    {
      id: 'DOS-2026-0904',
      title: 'Subtracção de Recursos Minerais e Contrabando de Rubis',
      unit: 'Direcção Provincial do SERNIC — Cabo Delgado',
      province: 'Cabo Delgado',
      district: 'Montepuez',
      status: 'Instrução Preparatória',
      classification: 'CONFIDENCIAL',
      leadInvestigator: 'Subinspector M. Nhantumbo (SERNIC-CD-034)',
      openedDate: '2026-02-02',
      targetsCount: 11,
      piecesCount: 42,
      summary: 'Dossiê instaurado para apurar circuitos de extracção ilícita e canais transfronteiriços de evasão cambial na zona mineira de Montepuez.',
    },
    {
      id: 'DOS-2026-0922',
      title: 'Associação Criminosa e Extorsão Mediante Sequestro',
      unit: 'Departamento de Investigação Criminal — Sofala',
      province: 'Sofala',
      district: 'Beira',
      status: 'Mandados Emitidos',
      classification: 'MUITO SECRETO',
      leadInvestigator: 'Perito Criminalístico Chefe E. Macamo',
      openedDate: '2026-03-10',
      targetsCount: 4,
      piecesCount: 19,
      summary: 'Investigação especializada referente a tentativas frustradas de rapto de empresários no centro da cidade da Beira. Suspeitos sob vigilância electrónica autorizada.',
    },
    {
      id: 'DOS-2026-0935',
      title: 'Fraude Financeira Digital e Clonagem de Identidades Bancárias',
      unit: 'Gabinete de Crimes Cibernéticos — SERNIC / UTIP M4',
      province: 'Nampula',
      district: 'Nampula',
      status: 'Em Investigação Activa',
      classification: 'RESERVADO',
      leadInvestigator: 'Técnico Especialista J. Sitoe',
      openedDate: '2026-04-18',
      targetsCount: 8,
      piecesCount: 35,
      summary: 'Esquema informático de falsificação de credenciais em carteiras móveis e instituições bancárias nos distritos urbanos do norte.',
    },
  ]

  const filtered = initialDossiers.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.province.toLowerCase().includes(search.toLowerCase()) ||
      d.district.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = selectedStatus === 'Todos' || d.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#450a0a] text-white rounded-2xl shadow-xl border border-red-500/30">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-red-400 flex items-center justify-center shrink-0">
            <FolderLock className="w-6 h-6 text-red-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-red-400 text-slate-900 px-2 py-0.5 rounded-full">
                SERNIC EXCLUSIVO
              </span>
              <span className="text-xs text-red-200">Investigação Criminal & Instrução Processual</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Investigação e Dossiês Criminais
            </h1>
            <p className="text-xs text-red-100 mt-0.5">
              Gestão de autos de investigação, evidências forenses, mandados judiciais e cadeia de custódia do SERNIC.
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('Abertura de Auto de Investigação Criminal: funcionalidade restrita a Instrutores Processuais do SERNIC.')}
          className="px-4 py-2.5 bg-red-400 hover:bg-red-300 text-slate-950 rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus size={16} />
          <span>Novo Dossiê Criminal</span>
        </button>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654] flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Pesquisar por número do auto, crime, província..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-red-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="p-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white"
          >
            <option value="Todos">Todos os Estados</option>
            <option value="Em Investigação Activa">Em Investigação Activa</option>
            <option value="Instrução Preparatória">Instrução Preparatória</option>
            <option value="Mandados Emitidos">Mandados Emitidos</option>
          </select>
        </div>
      </div>

      {/* Lista de Dossiês */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] p-5 hover:border-red-500/50 transition shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#1e3654] pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-red-400">{d.id}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950/80 text-red-300 border border-red-700/60 font-semibold">
                  {d.classification}
                </span>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                {d.status}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white">{d.title}</h3>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">{d.summary}</p>
            </div>

            <div className="pt-2 border-t border-[#16273f] text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center justify-between">
                <span>Unidade: <strong className="text-slate-200">{d.unit}</strong></span>
              </div>
              <div className="flex items-center justify-between">
                <span>Território: <strong className="text-slate-200">{d.province} ({d.district})</strong></span>
                <span>Instrutor: <strong className="text-slate-200">{d.leadInvestigator}</strong></span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span>Alvos: <strong className="text-amber-400">{d.targetsCount}</strong></span>
                <span>Peças no Auto: <strong className="text-sky-400">{d.piecesCount}</strong></span>
                <span>Instaurado: <strong className="text-slate-300">{d.openedDate}</strong></span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedDossier(d)}
                className="px-3 py-1.5 bg-[#16273f] hover:bg-[#1f3757] text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Eye size={13} />
                <span>Consultar Peças</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Detalhes do Dossiê */}
      {selectedDossier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#0f1c2e] border border-[#1e3654] rounded-2xl w-full max-w-xl text-slate-100 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1e3654] pb-3">
              <div>
                <span className="font-mono text-xs text-red-400 font-bold">{selectedDossier.id}</span>
                <h3 className="font-bold text-base text-white">{selectedDossier.title}</h3>
              </div>
              <button onClick={() => setSelectedDossier(null)} className="p-1 text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="p-3 bg-[#091322] rounded-xl border border-[#1e3654]">
                <div className="font-bold text-[#C6A45C] text-[11px] uppercase mb-1">Resumo Executivo da Investigação</div>
                <p className="leading-relaxed">{selectedDossier.summary}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className="p-2 bg-[#091322] rounded-lg border border-[#1e3654]">
                  <span className="text-slate-400 block">Classificação de Segurança:</span>
                  <span className="font-bold text-red-400">{selectedDossier.classification}</span>
                </div>
                <div className="p-2 bg-[#091322] rounded-lg border border-[#1e3654]">
                  <span className="text-slate-400 block">Investigador Titular:</span>
                  <span className="font-bold text-white">{selectedDossier.leadInvestigator}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#1e3654]">
              <button
                onClick={() => setSelectedDossier(null)}
                className="px-4 py-2 bg-[#091322] text-slate-300 rounded-xl text-xs hover:bg-[#16273f]"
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
