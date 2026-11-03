import React, { useState } from 'react'
import {
  Users,
  Shield,
  KeyRound,
  UserCheck,
  UserX,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  Plus,
  RefreshCw,
} from 'lucide-react'

const DEMO_USERS = [
  {
    id: 'USR-001',
    username: 'admin.demo',
    name: 'Superintendente Principal Mabote',
    role: 'Administrador de Sistema',
    level: 'Nível 1 — Acesso Total',
    department: 'Direcção de Tecnologias e Comunicações PRM',
    province: 'Nacional (Comando Geral)',
    status: 'Activo',
    lastLogin: 'Há 5 minutos',
  },
  {
    id: 'USR-002',
    username: 'comandante.demo',
    name: 'Comandante Geral da PRM',
    role: 'Comandante Geral / Direcção Superior',
    level: 'Nível 1 — Comando Estratégico',
    department: 'Comando Geral da Polícia',
    province: 'Nacional',
    status: 'Activo',
    lastLogin: 'Hoje, 08:30',
  },
  {
    id: 'USR-003',
    username: 'analista.demo',
    name: 'Inspector Chefe Cossa',
    role: 'Analista de Inteligência Policial',
    level: 'Nível 2 — Análise e Produção',
    department: 'UTIP — Secção de Informação Operacional',
    province: 'Cidade de Maputo',
    status: 'Activo',
    lastLogin: 'Hoje, 09:15',
  },
  {
    id: 'USR-004',
    username: 'provincial.demo',
    name: 'Subinspector Mondlane',
    role: 'Responsável Provincial de Inteligência',
    level: 'Nível 2 — Provincial',
    department: 'Comando Provincial de Cabo Delgado',
    province: 'Cabo Delgado',
    status: 'Activo',
    lastLogin: 'Ontem, 16:45',
  },
  {
    id: 'USR-005',
    username: 'operador.demo',
    name: 'Sargento Ajudante Tembe',
    role: 'Operador de Registos Autorizado',
    level: 'Nível 3 — Inserção e Recolha',
    department: 'Centro de Operações Policiais',
    province: 'Província de Maputo',
    status: 'Activo',
    lastLogin: 'Hoje, 07:50',
  },
  {
    id: 'USR-006',
    username: 'auditor.demo',
    name: 'Dra. Graça Nhantumbo',
    role: 'Auditora de Conformidade e Direitos',
    level: 'Nível 2 — Inspecção e Auditoria',
    department: 'Gabinete de Inspecção e Auditoria PRM',
    province: 'Nacional',
    status: 'Activo',
    lastLogin: '28 Out 2026',
  },
]

export default function UsersView() {
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState(DEMO_USERS)

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase()) ||
      u.province.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      {/* Header Institucional */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#C6A45C]/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#245B8F] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
            <Users size={24} className="text-[#C6A45C]" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
              CONTROLO DE ACESSOS INSTITUCIONAIS (RBAC)
            </div>
            <h1 className="text-xl md:text-2xl font-black text-white">
              Gestão de Utilizadores e Perfis de Segurança
            </h1>
            <p className="text-xs text-slate-300 font-medium">
              Segregação formal de funções, privilégios de consulta, inserção e homologação de inteligência
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Para criar novos utilizadores, utilize o comando administrativo do sistema.')}
            className="px-3.5 py-1.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0f243b] text-xs font-bold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Plus size={15} /> Novo Utilizador
          </button>
        </div>
      </div>

      {/* Matriz de Perfis e Permissões */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Administrador de Sistema</div>
          <div className="text-sm font-black text-[#163A5F] mt-0.5">Gestão Técnica & Logs</div>
          <div className="text-[11px] text-slate-500 mt-1">Configuração, backups e integridade da base MERN</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Comandante / Direcção</div>
          <div className="text-sm font-black text-red-700 mt-0.5">Homologação & Decisão</div>
          <div className="text-[11px] text-slate-500 mt-1">Acesso a todos os relatórios e directrizes operacionais</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Analista de Inteligência</div>
          <div className="text-sm font-black text-blue-700 mt-0.5">Recolha & Avaliação IA</div>
          <div className="text-[11px] text-slate-500 mt-1">Criação de registos, análise criminal e simulações</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Auditor de Conformidade</div>
          <div className="text-sm font-black text-emerald-700 mt-0.5">Inspecção e Rastreio</div>
          <div className="text-[11px] text-slate-500 mt-1">Supervisão de dados simulados e trilhas de auditoria</div>
        </div>
      </div>

      {/* Tabela de Utilizadores */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar por nome, utilizador ou província..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
            />
          </div>
          <span className="text-xs text-slate-500 font-semibold">{filtered.length} utilizadores registados</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0f243b] text-white border-b border-slate-200">
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Utilizador</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Nome Oficial</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Função & Perfil</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Departamento / Província</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Último Acesso</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px] text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3 font-mono font-bold text-[#163A5F]">{user.username}</td>
                  <td className="p-3 font-semibold text-slate-900">{user.name}</td>
                  <td className="p-3">
                    <span className="font-bold text-slate-800">{user.role}</span>
                    <div className="text-[10px] text-slate-400">{user.level}</div>
                  </td>
                  <td className="p-3 text-slate-600">
                    <div>{user.department}</div>
                    <div className="text-[10px] text-[#C6A45C] font-semibold">{user.province}</div>
                  </td>
                  <td className="p-3 text-slate-500">{user.lastLogin}</td>
                  <td className="p-3 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                      {user.status}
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
