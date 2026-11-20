import React, { useState, useEffect, useMemo } from 'react'
import {
  Users,
  Shield,
  KeyRound,
  UserCheck,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  X,
  AlertCircle,
  Building2,
  MapPin,
  Check,
  Layers,
  ChevronRight,
  ShieldCheck,
  FileText,
} from 'lucide-react'
import { fetchUsers, createUser, deleteUser } from '../../services/apiClient'
import { PROVINCES } from '../../constants'
import {
  INSTITUTIONS,
  TERRITORIAL_LEVELS,
  SYSTEM_MODULES,
  PERMISSION_OPTIONS,
} from '../../constants/institutionalHierarchy'
import { useAuth } from '../../hooks/useAuth'

export default function UsersView() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [selectedInstitutionFilter, setSelectedInstitutionFilter] = useState('Todas')
  const [selectedLevelFilter, setSelectedLevelFilter] = useState('Todos')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [feedbackMsg, setFeedbackMsg] = useState(null)

  // Estado do Formulário de Criação com Hierarquia Institucional
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    positionTitle: 'Analista Central de Inteligência Estratégica',
    role: 'analista',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao'],
  })

  // Lista dinâmica de unidades orgânicas e cargos da instituição seleccionada
  const currentInstitutionObj = useMemo(
    () => INSTITUTIONS.find((i) => i.id === formData.institution) || INSTITUTIONS[0],
    [formData.institution]
  )

  const availableOrganicUnits = currentInstitutionObj.levels

  const availablePositions = useMemo(() => {
    const unitPositions = currentInstitutionObj.positions[formData.organicUnit]
    if (unitPositions && unitPositions.length) return unitPositions
    // fallback para o primeiro nível
    const firstLevel = currentInstitutionObj.levels[0]?.id
    return currentInstitutionObj.positions[firstLevel] || ['Oficial Autorizado']
  }, [currentInstitutionObj, formData.organicUnit])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await fetchUsers()
      if (data && data.length) {
        setUsers(data)
      } else {
        // Fallback para utilizadores de demonstração
        setUsers(fallbackDemoUsers)
      }
    } catch (err) {
      console.warn('Usando utilizadores de contingência institucional:', err)
      setUsers(fallbackDemoUsers)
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
      institution: 'PRM',
      organicUnit: 'Comando-Geral',
      territorialLevel: 'Nacional',
      province: 'Nacional',
      district: '',
      positionTitle: 'Comandante-Geral da PRM',
      role: 'analista',
      authorizedModules: [1, 2, 3, 4],
      permissions: ['consulta', 'insercao', 'edicao'],
    })
    setFormError(null)
    setIsModalOpen(true)
  }

  const handleInstitutionChange = (newInst) => {
    const instObj = INSTITUTIONS.find((i) => i.id === newInst) || INSTITUTIONS[0]
    const defaultUnit = instObj.levels[0]?.id || ''
    const defaultPos = instObj.positions[defaultUnit]?.[0] || 'Oficial de Inteligência'

    // Ajusta módulos padrão por instituição
    let defaultMods = [1, 2, 3, 4]
    if (newInst === 'SERNIC') defaultMods = [2, 4]
    else if (newInst === 'MINT') defaultMods = [1, 2, 3, 4]

    setFormData((prev) => ({
      ...prev,
      institution: newInst,
      organicUnit: defaultUnit,
      positionTitle: defaultPos,
      authorizedModules: defaultMods,
      permissions: newInst === 'MINT' ? ['consulta', 'exportacao', 'executivo_mint'] : ['consulta', 'insercao', 'edicao'],
    }))
  }

  const handleOrganicUnitChange = (newUnit) => {
    const unitPositions = currentInstitutionObj.positions[newUnit] || []
    const defaultPos = unitPositions[0] || 'Oficial de Inteligência'

    let newLevel = 'Nacional'
    if (newUnit.includes('Provincial')) newLevel = 'Provincial'
    else if (newUnit.includes('Distrital')) newLevel = 'Distrital'
    else if (newUnit.includes('Esquadra') || newUnit.includes('Posto')) newLevel = 'Local'

    setFormData((prev) => ({
      ...prev,
      organicUnit: newUnit,
      positionTitle: defaultPos,
      territorialLevel: newLevel,
      province: newLevel === 'Nacional' ? 'Nacional' : prev.province === 'Nacional' ? 'Sofala' : prev.province,
    }))
  }

  const toggleModule = (modId) => {
    setFormData((prev) => {
      const exists = prev.authorizedModules.includes(modId)
      const updated = exists
        ? prev.authorizedModules.filter((m) => m !== modId)
        : [...prev.authorizedModules, modId]
      return { ...prev, authorizedModules: updated }
    })
  }

  const togglePermission = (permId) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(permId)
      const updated = exists
        ? prev.permissions.filter((p) => p !== permId)
        : [...prev.permissions, permId]
      return { ...prev, permissions: updated }
    })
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

    if (!formData.authorizedModules.length) {
      setFormError('Seleccione pelo menos um módulo autorizado para este utilizador.')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const payload = {
        ...formData,
        role: formData.permissions.includes('administracao') ? 'admin_nacional' : 'analista',
        roleTitle: formData.positionTitle,
        department: `${formData.institution} — ${formData.organicUnit}`,
      }

      await createUser(payload)
      setIsModalOpen(false)
      setFeedbackMsg(`Utilizador ${formData.name} registado com sucesso na hierarquia ${formData.institution}!`)
      setTimeout(() => setFeedbackMsg(null), 4000)
      await loadData()
    } catch (err) {
      console.warn('Erro ao guardar no MongoDB, salvando localmente:', err)
      // Fallback local caso MongoDB não esteja disponível
      const localNewUser = {
        ...formData,
        id: `usr-${Date.now()}`,
        roleTitle: formData.positionTitle,
        active: true,
      }
      setUsers((prev) => [localNewUser, ...prev])
      setIsModalOpen(false)
      setFeedbackMsg(`Utilizador ${formData.name} registado na estrutura institucional local!`)
      setTimeout(() => setFeedbackMsg(null), 4000)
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
        // Fallback local
        setUsers((prev) => prev.filter((usr) => usr.username !== u.username))
        setFeedbackMsg(`Utilizador ${u.username} removido.`)
        setTimeout(() => setFeedbackMsg(null), 3000)
      }
    }
  }

  const filtered = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.username || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.positionTitle || u.roleTitle || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.province || '').toLowerCase().includes(search.toLowerCase())

    const matchesInst =
      selectedInstitutionFilter === 'Todas' || (u.institution || 'PRM') === selectedInstitutionFilter

    const matchesLevel =
      selectedLevelFilter === 'Todos' || (u.territorialLevel || 'Nacional') === selectedLevelFilter

    return matchesSearch && matchesInst && matchesLevel
  })

  const instColors = {
    PRM: 'bg-blue-600/20 text-blue-400 border-blue-500/30',
    SERNIC: 'bg-red-600/20 text-red-400 border-red-500/30',
    MINT: 'bg-amber-600/20 text-amber-400 border-amber-500/30',
  }

  return (
    <div className="space-y-6">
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

      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#003B78] via-[#075CB5] to-[#0A2E5C] text-white rounded-2xl shadow-xl border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C6A45C] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 text-[#C6A45C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-[#C6A45C] text-[#0A2E5C] px-2 py-0.5 rounded-full">
                HIERARQUIA OFICIAL
              </span>
              <span className="text-xs text-blue-200">PRM · SERNIC · MINT</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Gestão de Utilizadores & Hierarquia Institucional
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Administração de utilizadores, unidades orgânicas, cargos funcionais e controlo de acessos por módulo.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus size={16} />
          <span>Registar Novo Utilizador</span>
        </button>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654] flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Pesquisar por nome, utilizador, cargo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C6A45C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Filtro por Instituição */}
          <div className="flex items-center gap-1 bg-[#091322] p-1 rounded-lg border border-[#1e3654] text-xs">
            <span className="text-[10px] text-slate-400 px-2 font-bold uppercase">Instituição:</span>
            {['Todas', 'PRM', 'SERNIC', 'MINT'].map((inst) => (
              <button
                key={inst}
                onClick={() => setSelectedInstitutionFilter(inst)}
                className={`px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer ${
                  selectedInstitutionFilter === inst
                    ? 'bg-[#075CB5] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {inst}
              </button>
            ))}
          </div>

          <button
            onClick={loadData}
            title="Recarregar Utilizadores"
            className="p-2 bg-[#091322] hover:bg-slate-800 text-slate-300 rounded-lg border border-[#1e3654] transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Tabela de Utilizadores */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="bg-[#091322] text-slate-400 border-b border-[#1e3654]">
              <tr>
                <th className="py-3 px-4 font-bold">Oficial / Utilizador</th>
                <th className="py-3 px-4 font-bold">Instituição</th>
                <th className="py-3 px-4 font-bold">Unidade Orgânica</th>
                <th className="py-3 px-4 font-bold">Cargo / Função</th>
                <th className="py-3 px-4 font-bold">Âmbito Territorial</th>
                <th className="py-3 px-4 font-bold">Módulos</th>
                <th className="py-3 px-4 font-bold">Permissões</th>
                <th className="py-3 px-4 text-right font-bold">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#C6A45C]" />
                      <span>A carregar utilizadores institucionais...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">
                    Nenhum utilizador encontrado com os filtros aplicados.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const inst = u.institution || 'PRM'
                  const mods = u.authorizedModules || [1, 2, 3, 4]
                  return (
                    <tr key={u.id || u.username} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white text-sm">{u.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{u.username}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                            instColors[inst] || 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {inst}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-200">{u.organicUnit || u.department || 'Comando-Geral'}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-300">
                        {u.positionTitle || u.roleTitle || 'Oficial de Inteligência'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-300 font-medium">
                          <MapPin size={12} className="text-[#38bdf8]" />
                          <span>{u.province || 'Nacional'}</span>
                        </div>
                        {u.territorialLevel && (
                          <div className="text-[10px] text-slate-400">{u.territorialLevel}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4].map((m) => {
                            const has = mods.includes(m)
                            return (
                              <span
                                key={m}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold ${
                                  has
                                    ? m === 1 ? 'bg-blue-600/30 text-blue-400' :
                                      m === 2 ? 'bg-red-600/30 text-red-400' :
                                      m === 3 ? 'bg-emerald-600/30 text-emerald-400' :
                                      'bg-purple-600/30 text-purple-400'
                                    : 'bg-slate-800 text-slate-600 opacity-40'
                                }`}
                                title={`Módulo ${m}`}
                              >
                                {m}
                              </span>
                            )
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(u.permissions || ['consulta']).slice(0, 3).map((p) => (
                            <span key={p} className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300">
                              {p}
                            </span>
                          ))}
                          {u.permissions?.length > 3 && (
                            <span className="text-[10px] text-slate-400">+{u.permissions.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {u.username !== 'admin.demo' && (
                          <button
                            onClick={() => handleDelete(u)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer"
                            title="Eliminar utilizador"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Criação de Utilizador com Hierarquia Institucional */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#0f1c2e] border border-[#1e3654] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto text-slate-100 shadow-2xl p-6">
            <div className="flex items-center justify-between border-b border-[#1e3654] pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#075CB5]/20 border border-[#075CB5] flex items-center justify-center text-[#38bdf8]">
                  <Users size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Registar Novo Utilizador Institucional</h3>
                  <p className="text-xs text-slate-400">Estrutura hierárquica oficial: PRM · SERNIC · MINT</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="p-3 mb-4 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitUser} className="space-y-5 text-xs">
              {/* Secção 1: Identificação Básica */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center gap-2">
                  <span>1. Identificação e Credenciais</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Nome Completo Oficial *</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: João Carlos Matusse"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Nome de Utilizador *</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: joao.matusse"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-slate-300 mb-1 font-semibold">Palavra-passe Inicial * (mín. 6 caracteres)</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>
                </div>
              </div>

              {/* Secção 2: Estrutura Institucional & Hierarquia */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center gap-2">
                  <span>2. Instituição e Unidade Orgânica</span>
                </div>

                {/* Instituição: PRM, SERNIC, MINT */}
                <div>
                  <label className="block text-slate-300 mb-1.5 font-semibold">Instituição de Origem *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {INSTITUTIONS.map((inst) => {
                      const isSelected = formData.institution === inst.id
                      return (
                        <button
                          key={inst.id}
                          type="button"
                          onClick={() => handleInstitutionChange(inst.id)}
                          className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                            isSelected
                              ? inst.id === 'PRM' ? 'bg-[#003B78] border-blue-400 text-white font-bold' :
                                inst.id === 'SERNIC' ? 'bg-[#991b1b] border-red-400 text-white font-bold' :
                                'bg-[#854d0e] border-amber-400 text-white font-bold'
                              : 'bg-[#0f1c2e] border-[#1e3654] text-slate-400 hover:text-white'
                          }`}
                        >
                          <div className="font-black text-sm">{inst.acronym}</div>
                          <div className="text-[10px] truncate">{inst.name}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {/* Unidade Orgânica */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Unidade Orgânica *</label>
                    <select
                      value={formData.organicUnit}
                      onChange={(e) => handleOrganicUnitChange(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      {availableOrganicUnits.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Cargo ou Função Formal */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Cargo / Função Formal *</label>
                    <select
                      value={formData.positionTitle}
                      onChange={(e) => setFormData({ ...formData, positionTitle: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      {availablePositions.map((pos) => (
                        <option key={pos} value={pos}>
                          {pos}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Nível Territorial */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Nível Territorial de Acesso *</label>
                    <select
                      value={formData.territorialLevel}
                      onChange={(e) => setFormData({ ...formData, territorialLevel: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      {TERRITORIAL_LEVELS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Província */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Província Atribuída *</label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      <option value="Nacional">Nacional (Sede / Comando Geral)</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Secção 3: Módulos Autorizados e Permissões Granulares */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center gap-2">
                  <span>3. Módulos Autorizados e Permissões de Acesso</span>
                </div>

                {/* Checkboxes de Módulos */}
                <div>
                  <label className="block text-slate-300 mb-2 font-semibold">Módulos do Sistema Autorizados *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SYSTEM_MODULES.map((m) => {
                      const isChecked = formData.authorizedModules.includes(m.id)
                      return (
                        <div
                          key={m.id}
                          onClick={() => toggleModule(m.id)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                            isChecked
                              ? 'bg-[#075CB5]/20 border-[#075CB5] text-white'
                              : 'bg-[#0f1c2e] border-[#1e3654] text-slate-400 hover:text-white'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-xs">{m.label}</div>
                            <div className="text-[10px] text-slate-400 truncate max-w-xs">{m.responsible}</div>
                          </div>
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              isChecked ? 'bg-[#075CB5] border-[#38bdf8] text-white' : 'border-slate-600'
                            }`}
                          >
                            {isChecked && <Check size={12} />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Permissões Granulares */}
                <div className="pt-2">
                  <label className="block text-slate-300 mb-2 font-semibold">Permissões Funcionais Atribuídas *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PERMISSION_OPTIONS.map((p) => {
                      const isChecked = formData.permissions.includes(p.id)
                      return (
                        <div
                          key={p.id}
                          onClick={() => togglePermission(p.id)}
                          className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition ${
                            isChecked
                              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                              : 'bg-[#0f1c2e] border-[#1e3654] text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="text-[11px] truncate">{p.label}</span>
                          <div
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                              isChecked ? 'bg-emerald-600 border-emerald-400 text-white' : 'border-slate-600'
                            }`}
                          >
                            {isChecked && <Check size={10} />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black shadow-lg transition cursor-pointer"
                >
                  {submitting ? 'A registar utilizador...' : 'Registar Utilizador Oficial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// Utilizadores padrão de contingência institucional
const fallbackDemoUsers = [
  {
    id: 'usr-001',
    name: 'Comandante-Geral da PRM',
    username: 'admin.demo',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    positionTitle: 'Comandante-Geral da PRM / Administrador UTIP',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao', 'administracao', 'executivo_mint'],
    active: true,
  },
  {
    id: 'usr-002',
    name: 'Ministro do Interior',
    username: 'ministro.demo',
    institution: 'MINT',
    organicUnit: 'Gabinete Ministerial',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    positionTitle: 'Ministro do Interior da República de Moçambique',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'exportacao', 'executivo_mint'],
    active: true,
  },
  {
    id: 'usr-003',
    name: 'Director-Geral do SERNIC',
    username: 'diretor.sernic',
    institution: 'SERNIC',
    organicUnit: 'Direcção Central',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    positionTitle: 'Director-Geral do SERNIC',
    authorizedModules: [2, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao'],
    active: true,
  },
  {
    id: 'usr-004',
    name: 'Comandante Provincial da PRM — Sofala',
    username: 'com.prov.sofala',
    institution: 'PRM',
    organicUnit: 'Comando Provincial',
    territorialLevel: 'Provincial',
    province: 'Sofala',
    positionTitle: 'Comandante Provincial da PRM',
    authorizedModules: [1, 2, 3],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao'],
    active: true,
  },
  {
    id: 'usr-005',
    name: 'Director Provincial do SERNIC — Nampula',
    username: 'dir.prov.nampula',
    institution: 'SERNIC',
    organicUnit: 'Direcção Provincial',
    territorialLevel: 'Provincial',
    province: 'Nampula',
    positionTitle: 'Director Provincial do SERNIC',
    authorizedModules: [2],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao'],
    active: true,
  },
  {
    id: 'usr-006',
    name: 'Comandante Distrital da PRM — Pemba',
    username: 'com.dist.pemba',
    institution: 'PRM',
    organicUnit: 'Comando Distrital',
    territorialLevel: 'Distrital',
    province: 'Cabo Delgado',
    district: 'Pemba',
    positionTitle: 'Comandante Distrital da PRM',
    authorizedModules: [2, 3],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao'],
    active: true,
  },
  {
    id: 'usr-007',
    name: 'Comandante da 1.ª Esquadra — Maputo',
    username: 'chefe.esquadra',
    institution: 'PRM',
    organicUnit: 'Esquadra',
    territorialLevel: 'Local',
    province: 'Maputo Cidade',
    positionTitle: 'Comandante de Esquadra Policial',
    authorizedModules: [3],
    permissions: ['consulta', 'insercao', 'edicao'],
    active: true,
  },
  {
    id: 'usr-008',
    name: 'Analista Central de Inteligência UTIP',
    username: 'analista.central',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    positionTitle: 'Analista Central de Inteligência Integrada',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'ai_analysis'],
    active: true,
  },
]
