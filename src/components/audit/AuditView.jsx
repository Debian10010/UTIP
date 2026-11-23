import React, { useState } from 'react'
import {
  History,
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  User,
  Clock,
  FileText,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function AuditView() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('Todas')

  // Registos Oficiais de Auditoria e Rastreabilidade do Sistema UTIP
  const auditLogs = [
    {
      id: 'AUD-9021',
      timestamp: '2026-11-23 15:30:12',
      operator: 'admin.demo (Comandante-Geral)',
      institution: 'UTIP',
      action: 'LOGIN_SUCESSO',
      details: 'Sessão iniciada com sucesso via autenticação segura central UTIP.',
      ipAddress: '10.200.1.4',
      status: 'Sucesso',
    },
    {
      id: 'AUD-9020',
      timestamp: '2026-11-23 14:45:00',
      operator: 'com.dist.pemba (Comandante Distrital)',
      institution: 'PRM',
      action: 'INSERCAO_REGISTO_M1',
      details: 'Submissão de registo estratégico distrital — Distrito de Pemba, Cabo Delgado.',
      ipAddress: '10.200.5.21',
      status: 'Sucesso',
    },
    {
      id: 'AUD-9019',
      timestamp: '2026-11-23 13:10:44',
      operator: 'com.prov.sofala (Comandante Provincial)',
      institution: 'PRM',
      action: 'VALIDACAO_REGISTO',
      details: 'Homologação de 14 ocorrências criminais distritais na Província de Sofala.',
      ipAddress: '10.200.3.18',
      status: 'Sucesso',
    },
    {
      id: 'AUD-9018',
      timestamp: '2026-11-23 11:22:05',
      operator: 'diretor.sernic (Director-Geral SERNIC)',
      institution: 'SERNIC',
      action: 'CONSULTA_DOSSIE',
      details: 'Acesso autorizado ao dossiê confidencial DOS-2026-0881 (Narcóticos).',
      ipAddress: '10.200.2.10',
      status: 'Sucesso',
    },
    {
      id: 'AUD-9017',
      timestamp: '2026-11-23 09:15:33',
      operator: 'analista.m4 (Analista Central M4)',
      institution: 'UTIP',
      action: 'EXPORTACAO_RELATORIO',
      details: 'Emissão oficial de relatório consolidado SIIP-UTIP (PDF institucional).',
      ipAddress: '10.200.1.15',
      status: 'Sucesso',
    },
    {
      id: 'AUD-9016',
      timestamp: '2026-11-22 22:40:19',
      operator: 'chefe.esquadra (1.ª Esquadra KaMpfumo)',
      institution: 'PRM',
      action: 'INSERCAO_OPERACIONAL_M3',
      details: 'Registo de patrulha e rondas de piquete nocturno no distrito urbano KaMpfumo.',
      ipAddress: '10.200.8.44',
      status: 'Sucesso',
    },
  ]

  const filteredLogs = auditLogs.filter((l) => {
    const matchesSearch =
      l.operator.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.id.toLowerCase().includes(search.toLowerCase())
    const matchesAction = filterAction === 'Todas' || l.action.includes(filterAction)
    return matchesSearch && matchesAction
  })

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <History className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                RASTREABILIDADE FORENSE
              </span>
              <span className="text-xs text-blue-200">Integridade e Não-Repúdio</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Auditoria e Histórico de Actividade
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Registo imutável de acessos, alterações, validações e exportações realizadas no SIIP-UTIP.
            </p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654] flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Pesquisar por utilizador, acção, IP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C6A45C]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="p-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white"
          >
            <option value="Todas">Todas as Acções</option>
            <option value="LOGIN">Autenticação (Login)</option>
            <option value="INSERCAO">Inserção de Dados</option>
            <option value="VALIDACAO">Validação / Homologação</option>
            <option value="EXPORTACAO">Exportação de Relatórios</option>
            <option value="DOSSIE">Acesso a Dossiês</option>
          </select>
        </div>
      </div>

      {/* Tabela de Logs */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#091322] border-b border-[#1e3654] text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Código / Data e Hora</th>
                <th className="py-3 px-4">Operador / Instituição</th>
                <th className="py-3 px-4">Operação Executada</th>
                <th className="py-3 px-4">Detalhes e Rastreabilidade</th>
                <th className="py-3 px-4 text-center">IP de Origem</th>
                <th className="py-3 px-4 text-center">Resultado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16273f] text-slate-300">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#13233a] transition">
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-bold text-[#38bdf8]">{log.id}</div>
                    <div className="text-[10px] text-slate-400">{log.timestamp}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{log.operator}</div>
                    <span className="text-[10px] font-bold text-slate-400">{log.institution}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono font-bold text-amber-300 border border-slate-700">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-sm">
                    {log.details}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-[11px] text-slate-400">
                    {log.ipAddress}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-700/50">
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
