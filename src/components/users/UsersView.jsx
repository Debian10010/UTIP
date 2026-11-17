import React, { useState, useEffect } from 'react'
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
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react'
import { fetchUsers, createUser, deleteUser } from '../../services/apiClient'
import { PROVINCES } from '../../constants'

const ROLES_LIST = [
  { value: 'admin_nacional', label: '1. Administrador Nacional da UTIP', level: 'Nível 1 – Controlo Total e Governação' },
  { value: 'direcao_nacional', label: '2. Direcção / Coordenação Nacional', level: 'Nível 1 – Comando Estratégico e Relatórios' },
  { value: 'responsavel_provincial', label: '3. Responsável Provincial', level: 'Nível 2 – Gestão e Validação Provincial' },
  { value: 'tecnico_recolha', label: '4. Técnico Provincial de Recolha', level: 'Nível 3 – Inserção nos 4 Questionários' },
  { value: 'analista', label: '5. Analista de Inteligência Policial', level: 'Nível 2 – Produção Analítica e Preditiva' },
  { value: 'validador', label: '6. Responsável pela Validação', level: 'Nível 2 – Homologação Formal e Auditoria' },
  { value: 'utilizador_ministerio', label: '7. Utilizador do Ministério do Interior', level: 'Nível 1 – Consulta de Indicadores Agregados' },
  { value: 'dirigente_executivo', label: '8. Dirigente com Acesso ao Relatório Executivo', level: 'Nível 1 – Despacho Ministerial e Decisão' },
]

export default function UsersView() {
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [feedbackMsg, setFeedbackMsg] = useState(null)

  // Formulário de Novo Utilizador
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: 'analista',
    department: 'UTIP – Unidade Técnica de Inteligência Policial',
    province: 'Nacional',
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await fetchUsers()
      setUsers(data)
    } catch (err) {
      console.warn('Erro ao carregar utilizadores do MongoDB Atlas:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenModal = () => {
    setFormData({
      name: '',
      username: '',
      password: '',
      role: 'analista',
      department: 'UTIP – Unidade Técnica de Inteligência Policial',
      province: 'Nacional',
    })
    setFormError(null)
    setIsModalOpen(true)
  }

  const handleSubmitUser = async (e) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.username.trim() || !formData.password.trim()) {
      setFormError('Por favor preencha todos os campos obrigatórios (Nome, Utilizador e Palavra-passe).')
      return
    }

    if (formData.password.length < 6) {
      setFormError('A palavra-passe deve conter pelo menos 6 caracteres.')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const selectedRoleObj = ROLES_LIST.find((r) => r.value === formData.role)
      const payload = {
        ...formData,
        roleTitle: selectedRoleObj ? selectedRoleObj.label : 'Analista de Informações',
      }

      await createUser(payload)
      setIsModalOpen(false)
      setFeedbackMsg('Utilizador registado com sucesso no MongoDB Atlas!')
      setTimeout(() => setFeedbackMsg(null), 4000)
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Falha ao criar utilizador na base de dados.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (u) => {
    if (u.username === 'admin.demo') {
      alert('O utilizador administrador principal (admin.demo) não pode ser eliminado.')
      return
    }

    if (confirm(`Tem a certeza que deseja eliminar o utilizador ${u.name} (${u.username}) da base de dados?`)) {
      try {
        await deleteUser(u.id || u._id)
        setFeedbackMsg(`Utilizador ${u.username} removido da base de dados.`)
        setTimeout(() => setFeedbackMsg(null), 3500)
        await loadData()
      } catch (err) {
        alert(err.message || 'Erro ao eliminar utilizador.')
      }
    }
  }

  const filtered = users.filter(
    (u) =>
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.username || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.role || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.roleTitle || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.province || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      {/* Notificação Flutuante de Sucesso */}
      {feedbackMsg && (
        <div className="p-3 bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-white hover:text-emerald-200">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header Institucional */}
      <div className="bg-[#163A5F] text-white p-5 rounded-2xl border border-[#C6A45C]/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#245B8F] border-2 border-[#C6A45C] flex items-center justify-center shadow-lg shrink-0">
            <Users size={24} className="text-[#C6A45C]" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A45C]">
              CONTROLO DE ACESSOS INSTITUCIONAIS (RBAC) • MONGODB ATLAS
            </div>
            <h1 className="text-xl md:text-2xl font-black text-white">
              Gestão de Utilizadores e Perfis de Segurança
            </h1>
            <p className="text-xs text-slate-300 font-medium">
              Segregação formal de funções, privilégios de consulta, inserção e homologação de inteligência policial
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            title="Actualizar dados do MongoDB Atlas"
            className="p-2 bg-[#245B8F] hover:bg-[#1a446c] text-white rounded-lg transition cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleOpenModal}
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
          <div className="text-[11px] text-slate-500 mt-1">Configuração, integridade e utilizadores do MongoDB Atlas</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Comandante / Direcção</div>
          <div className="text-sm font-black text-red-700 mt-0.5">Homologação & Decisão</div>
          <div className="text-[11px] text-slate-500 mt-1">Acesso a todos os relatórios e directrizes operacionais</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Analista de Inteligência</div>
          <div className="text-sm font-black text-blue-700 mt-0.5">Recolha & Avaliação</div>
          <div className="text-[11px] text-slate-500 mt-1">Criação de registos nos Módulos 1 a 4 e relatórios</div>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Auditor de Conformidade</div>
          <div className="text-sm font-black text-emerald-700 mt-0.5">Inspecção e Rastreio</div>
          <div className="text-[11px] text-slate-500 mt-1">Supervisão de conformidade e trilhas de auditoria</div>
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
          <span className="text-xs text-slate-500 font-semibold">
            {filtered.length} utilizadores registados na base de dados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0f243b] text-white border-b border-slate-200">
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Utilizador</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Nome Oficial</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Função & Perfil</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Departamento / Província</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px] text-center">Estado</th>
                <th className="p-3 font-bold uppercase tracking-wider text-[10px] text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    <RefreshCw size={20} className="animate-spin mx-auto mb-2 text-[#C6A45C]" />
                    Carregando utilizadores do MongoDB Atlas...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    Nenhum utilizador encontrado na base de dados.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id || u._id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3 font-mono font-bold text-[#163A5F]">{u.username}</td>
                    <td className="p-3 font-semibold text-slate-900">{u.name}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-800">{u.roleTitle || u.role}</span>
                      <div className="text-[10px] text-slate-400">Perfil: {u.role}</div>
                    </td>
                    <td className="p-3 text-slate-600">
                      <div>{u.department}</div>
                      <div className="text-[10px] text-[#C6A45C] font-semibold">{u.province || 'Nacional'}</div>
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        {u.active !== false ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {u.username !== 'admin.demo' ? (
                        <button
                          onClick={() => handleDelete(u)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Eliminar utilizador da base de dados"
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Administrador</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Criação de Novo Utilizador */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-[#163A5F] text-white p-4 flex items-center justify-between border-b border-[#C6A45C]/40">
              <div className="flex items-center gap-2">
                <Users size={20} className="text-[#C6A45C]" />
                <h3 className="text-base font-bold text-white">Criar Novo Utilizador Institucional</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitUser} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase text-[10px]">
                  Nome Completo / Oficial *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Superintendente Armando Sitoe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase text-[10px]">
                    Nome de Utilizador / Login *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: asitoe"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase text-[10px]">
                    Palavra-passe *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase text-[10px]">
                  Perfil e Nível de Acesso (RBAC) *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                >
                  {ROLES_LIST.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label} ({r.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase text-[10px]">
                    Departamento / Unidade
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Ex: Divisão de Análise Criminal"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase text-[10px]">
                    Província de Jurisdição
                  </label>
                  <select
                    value={formData.province}
                    onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#163A5F]/30"
                  >
                    <option value="Nacional">Nacional (Comando Geral)</option>
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
                O novo utilizador será criado directamente no MongoDB Atlas e poderá iniciar sessão imediatamente com as suas credenciais.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-[#163A5F] hover:bg-[#0f243b] text-white rounded-lg font-bold flex items-center gap-1.5 shadow transition"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Registando no Atlas...
                    </>
                  ) : (
                    <>
                      <UserCheck size={14} /> Registar Utilizador
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
