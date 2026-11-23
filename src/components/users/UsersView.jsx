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
  Mail,
  BadgeAlert,
  UserX,
} from 'lucide-react'
import { fetchUsers, createUser, deleteUser } from '../../services/apiClient'
import { PROVINCES } from '../../constants'
import {
  INSTITUTIONS,
  TERRITORIAL_LEVELS,
  SYSTEM_MODULES,
  PERMISSION_OPTIONS,
  FUNCTIONAL_PROFILES,
  getDistrictsForProvince,
  getUnitsForDistrict,
} from '../../constants/institutionalHierarchy'
import { useAuth } from '../../hooks/useAuth'

export default function UsersView() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [selectedInstitutionFilter, setSelectedInstitutionFilter] = useState('Todas')
  const [selectedLevelFilter, setSelectedLevelFilter] = useState('Todos')
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('Todos')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [feedbackMsg, setFeedbackMsg] = useState(null)

  // Formulário com suporte completo a Perfis, Território e Segregação
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    institutionalId: '',
    email: '',
    institution: 'PRM',
    functionalProfile: 'PRM_ESQUADRA_M3',
    territorialLevel: 'Esquadra',
    province: 'Cidade de Maputo',
    district: 'KaMpfumo',
    originUnit: '1.ª Esquadra da PRM — KaMpfumo',
    authorizedModules: [3],
    permissions: ['consulta', 'insercao', 'edicao'],
    status: 'Activo', // 'Activo' | 'Suspenso'
  })

  // Perfis funcionais disponíveis para a instituição e nível seleccionados
  const availableProfiles = useMemo(() => {
    return FUNCTIONAL_PROFILES.filter((p) => {
      // Perfis gerais (UTIP) ou compatíveis com a instituição seleccionada
      if (formData.institution === 'UTIP') {
        return p.institution === 'UTIP' || p.category.includes('Geral')
      }
      if (formData.institution === 'SERNIC') {
        return p.institution === 'SERNIC' || p.id === 'RESPONSAVEL_DISTRITAL_M2'
      }
      if (formData.institution === 'PRM') {
        return p.institution === 'PRM' || p.category.includes('Módulo 1') || p.category.includes('Módulo 3')
      }
      return true
    })
  }, [formData.institution])

  // Distritos disponíveis condicionados à província seleccionada
  const availableDistricts = useMemo(() => {
    return getDistrictsForProvince(formData.province)
  }, [formData.province])

  // Esquadras ou unidades disponíveis condicionadas ao distrito e instituição
  const availableUnits = useMemo(() => {
    if (!formData.district) return []
    return getUnitsForDistrict(formData.province, formData.district, formData.institution)
  }, [formData.province, formData.district, formData.institution])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await fetchUsers()
      if (data && data.length) {
        setUsers(data)
      } else {
        setUsers(fallbackDemoUsers)
      }
    } catch (err) {
      console.warn('Usando utilizadores institucionais de contingência:', err)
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
      institutionalId: '',
      email: '',
      institution: 'PRM',
      functionalProfile: 'PRM_ESQUADRA_M3',
      territorialLevel: 'Esquadra',
      province: 'Cidade de Maputo',
      district: 'KaMpfumo',
      originUnit: '1.ª Esquadra da PRM — KaMpfumo',
      authorizedModules: [3],
      permissions: ['consulta', 'insercao', 'edicao'],
      status: 'Activo',
    })
    setFormError(null)
    setIsModalOpen(true)
  }

  // Mudança de Instituição
  const handleInstitutionChange = (newInst) => {
    let defaultProfileId = 'COMANDO_DISTRITAL_M1'
    let defaultLevel = 'Distrital'
    let defaultMods = [1]
    let defaultPerms = ['consulta', 'insercao', 'edicao']
    let defaultUnit = ''

    if (newInst === 'SERNIC') {
      defaultProfileId = 'SERNIC_UNIDADE_M2'
      defaultLevel = 'Unidade'
      defaultMods = [2]
      defaultPerms = ['consulta', 'insercao', 'edicao']
    } else if (newInst === 'UTIP') {
      defaultProfileId = 'ANALISTA_M4'
      defaultLevel = 'Nacional'
      defaultMods = [1, 2, 3, 4]
      defaultPerms = ['consulta', 'insercao', 'edicao', 'exportacao']
    }

    const dists = getDistrictsForProvince(formData.province)
    const initialDist = dists[0] || ''
    const units = getUnitsForDistrict(formData.province, initialDist, newInst)
    defaultUnit = units[0] || ''

    setFormData((prev) => ({
      ...prev,
      institution: newInst,
      functionalProfile: defaultProfileId,
      territorialLevel: defaultLevel,
      district: initialDist,
      originUnit: defaultUnit,
      authorizedModules: defaultMods,
      permissions: defaultPerms,
    }))
  }

  // Mudança de Perfil Funcional
  const handleProfileChange = (profileId) => {
    const profObj = FUNCTIONAL_PROFILES.find((p) => p.id === profileId)
    if (!profObj) return

    setFormData((prev) => ({
      ...prev,
      functionalProfile: profileId,
      territorialLevel: profObj.level || prev.territorialLevel,
      authorizedModules: profObj.authorizedModules || prev.authorizedModules,
      permissions: profObj.defaultPermissions || prev.permissions,
    }))
  }

  // Mudança de Província (actualiza distritos e unidades)
  const handleProvinceChange = (newProv) => {
    const dists = getDistrictsForProvince(newProv)
    const newDistrict = dists[0] || ''
    const units = getUnitsForDistrict(newProv, newDistrict, formData.institution)
    const newUnit = units[0] || ''

    setFormData((prev) => ({
      ...prev,
      province: newProv,
      district: newDistrict,
      originUnit: newUnit,
    }))
  }

  // Mudança de Distrito (actualiza unidades)
  const handleDistrictChange = (newDist) => {
    const units = getUnitsForDistrict(formData.province, newDist, formData.institution)
    const newUnit = units[0] || ''

    setFormData((prev) => ({
      ...prev,
      district: newDist,
      originUnit: newUnit,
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

    const profObj = FUNCTIONAL_PROFILES.find((p) => p.id === formData.functionalProfile)
    const roleTitle = profObj?.label || formData.functionalProfile

    const payload = {
      ...formData,
      role: formData.functionalProfile,
      roleTitle,
      department: `${formData.institution} — ${formData.territorialLevel}`,
      active: formData.status === 'Activo',
    }

    try {
      await createUser(payload)
      setIsModalOpen(false)
      setFeedbackMsg(`Utilizador ${formData.name} registado com sucesso no sistema UTIP!`)
      setTimeout(() => setFeedbackMsg(null), 4000)
      await loadData()
    } catch (err) {
      console.warn('Erro ao guardar no MongoDB, salvando localmente:', err)
      const localNewUser = {
        ...payload,
        id: `usr-${Date.now()}`,
      }
      setUsers((prev) => [localNewUser, ...prev])
      setIsModalOpen(false)
      setFeedbackMsg(`Utilizador ${formData.name} registado na estrutura local UTIP!`)
      setTimeout(() => setFeedbackMsg(null), 4000)
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = (u) => {
    const newStatus = u.status === 'Suspenso' || u.active === false ? 'Activo' : 'Suspenso'
    setUsers((prev) =>
      prev.map((usr) => {
        if (usr.username === u.username || usr.id === u.id) {
          return { ...usr, status: newStatus, active: newStatus === 'Activo' }
        }
        return usr
      })
    )
    setFeedbackMsg(`Estado do utilizador ${u.username} alterado para ${newStatus}.`)
    setTimeout(() => setFeedbackMsg(null), 3000)
  }

  const handleDelete = async (u) => {
    if (u.username === 'admin.demo' || u.role === 'ADMINISTRADOR_NACIONAL_UTIP') {
      alert('O utilizador administrador principal não pode ser eliminado.')
      return
    }

    if (confirm(`Tem a certeza que deseja eliminar o utilizador ${u.name} (${u.username}) do sistema UTIP?`)) {
      try {
        await deleteUser(u.id || u._id)
        setFeedbackMsg(`Utilizador ${u.username} removido da base de dados.`)
        setTimeout(() => setFeedbackMsg(null), 3500)
        await loadData()
      } catch (err) {
        setUsers((prev) => prev.filter((usr) => usr.username !== u.username))
        setFeedbackMsg(`Utilizador ${u.username} removido.`)
        setTimeout(() => setFeedbackMsg(null), 3000)
      }
    }
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.username || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.functionalProfile || u.role || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.province || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.district || '').toLowerCase().includes(search.toLowerCase())

    const matchesInst =
      selectedInstitutionFilter === 'Todas' || (u.institution || 'PRM') === selectedInstitutionFilter

    const matchesLevel =
      selectedLevelFilter === 'Todos' || (u.territorialLevel || 'Nacional') === selectedLevelFilter

    const isUserActive = u.status ? u.status === 'Activo' : u.active !== false
    const matchesStatus =
      selectedStatusFilter === 'Todos' ||
      (selectedStatusFilter === 'Activo' && isUserActive) ||
      (selectedStatusFilter === 'Suspenso' && !isUserActive)

    return matchesSearch && matchesInst && matchesLevel && matchesStatus
  })

  const instColors = {
    PRM: 'bg-blue-600/20 text-blue-400 border-blue-500/30',
    SERNIC: 'bg-red-600/20 text-red-400 border-red-500/30',
    UTIP: 'bg-sky-600/20 text-sky-400 border-sky-500/30',
    MINT: 'bg-amber-600/20 text-amber-400 border-amber-500/30',
  }

  return (
    <div className="space-y-6">
      {/* Notificação Flutuante */}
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
                SISTEMA INTEGRADO SIIP-UTIP
              </span>
              <span className="text-xs text-blue-200">PRM · SERNIC · UTIP · MINT</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              Utilizadores e Perfis de Acesso
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Controlo de acesso baseado em RBAC: 18 perfis funcionais, hierarquia territorial (Província → Distrito → Esquadra/Unidade) e segregação PRM/SERNIC.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus size={16} />
          <span>Criar Utilizador</span>
        </button>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="bg-[#0f1c2e] p-4 rounded-xl border border-[#1e3654] flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Pesquisar por nome, utilizador, perfil..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#091322] border border-[#1e3654] rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C6A45C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Filtro por Instituição */}
          <div className="flex items-center gap-1 bg-[#091322] p-1 rounded-lg border border-[#1e3654] text-xs">
            <span className="text-[10px] text-slate-400 px-2 font-bold uppercase">Instituição:</span>
            {['Todas', 'PRM', 'SERNIC', 'UTIP'].map((inst) => (
              <button
                key={inst}
                onClick={() => setSelectedInstitutionFilter(inst)}
                className={`px-2 py-1 rounded text-xs font-bold transition cursor-pointer ${
                  selectedInstitutionFilter === inst
                    ? 'bg-[#075CB5] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {inst}
              </button>
            ))}
          </div>

          {/* Filtro por Nível */}
          <div className="flex items-center gap-1 bg-[#091322] p-1 rounded-lg border border-[#1e3654] text-xs">
            <span className="text-[10px] text-slate-400 px-2 font-bold uppercase">Nível:</span>
            {['Todos', 'Nacional', 'Provincial', 'Distrital', 'Esquadra'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevelFilter(lvl)}
                className={`px-2 py-1 rounded text-xs font-bold transition cursor-pointer ${
                  selectedLevelFilter === lvl
                    ? 'bg-[#C6A45C] text-[#0A2E5C] shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <button
            onClick={loadData}
            title="Actualizar dados"
            className="p-2 bg-[#091322] hover:bg-[#16273f] text-slate-300 rounded-lg border border-[#1e3654] transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Tabela de Utilizadores e Perfis */}
      <div className="bg-[#0f1c2e] rounded-xl border border-[#1e3654] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#091322] border-b border-[#1e3654] text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Utilizador / Nome</th>
                <th className="py-3 px-4">Instituição & Perfil</th>
                <th className="py-3 px-4">Âmbito Territorial</th>
                <th className="py-3 px-4">Módulos</th>
                <th className="py-3 px-4">Permissões</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16273f] text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#C6A45C]" />
                    Carregando utilizadores do sistema...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    Nenhum utilizador encontrado para os filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const inst = u.institution || 'PRM'
                  const colorClass = instColors[inst] || 'bg-slate-700 text-slate-300'
                  const isUserActive = u.status ? u.status === 'Activo' : u.active !== false
                  const profLabel = u.functionalProfile || u.roleTitle || u.role || 'Utilizador'

                  return (
                    <tr key={u.id || u.username} className="hover:bg-[#13233a] transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{u.name}</span>
                          {u.institutionalId && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              {u.institutionalId}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-[#38bdf8]">@{u.username}</span>
                          {u.email && <span>· {u.email}</span>}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${colorClass}`}>
                            {inst}
                          </span>
                          <span className="font-semibold text-slate-200">{profLabel}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Nível: <span className="text-slate-300 font-medium">{u.territorialLevel || 'Nacional'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-200 font-medium">
                          <MapPin size={12} className="text-[#C6A45C] shrink-0" />
                          <span>{u.province || 'Nacional'}</span>
                          {u.district && <span className="text-slate-400">/ {u.district}</span>}
                        </div>
                        {(u.originUnit || u.station || u.unit) && (
                          <div className="text-[10px] text-slate-400 truncate max-w-xs mt-0.5">
                            {u.originUnit || u.station || u.unit}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex gap-1 flex-wrap">
                          {(u.authorizedModules || [1, 2, 3, 4]).map((m) => (
                            <span
                              key={m}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                m === 1
                                  ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50'
                                  : m === 2
                                  ? 'bg-red-900/50 text-red-300 border border-red-700/50'
                                  : m === 3
                                  ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-700/50'
                                  : 'bg-purple-900/50 text-purple-300 border border-purple-700/50'
                              }`}
                            >
                              M{m}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex gap-1 flex-wrap max-w-xs">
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

                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                            isUserActive
                              ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50 hover:bg-emerald-800/50'
                              : 'bg-rose-900/40 text-rose-300 border-rose-700/50 hover:bg-rose-800/50'
                          }`}
                          title="Clique para alternar estado"
                        >
                          {isUserActive ? 'Activo' : 'Suspenso'}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {u.username !== 'admin.demo' && u.role !== 'ADMINISTRADOR_NACIONAL_UTIP' && (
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

      {/* Modal de Criação de Utilizador com RBAC Dinâmico */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#0f1c2e] border border-[#1e3654] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto text-slate-100 shadow-2xl p-6">
            <div className="flex items-center justify-between border-b border-[#1e3654] pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#075CB5]/20 border border-[#075CB5] flex items-center justify-center text-[#38bdf8]">
                  <Users size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Novo Utilizador Institucional</h3>
                  <p className="text-xs text-slate-400">SIIP-UTIP: Configuração de Perfil, Território e Módulos</p>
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
                    <label className="block text-slate-300 mb-1 font-semibold">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Carlos Manuel Matsinhe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Identificação Institucional</label>
                    <input
                      type="text"
                      placeholder="ex: PRM-024 / SERNIC-105"
                      value={formData.institutionalId}
                      onChange={(e) => setFormData({ ...formData, institutionalId: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Nome de Utilizador *</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: carlos.matsinhe"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Email Institucional</label>
                    <input
                      type="email"
                      placeholder="ex: cmatsinhe@prm.gov.mz"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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

              {/* Secção 2: Instituição, Nível e Perfil */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center gap-2">
                  <span>2. Instituição, Nível Hierárquico e Perfil</span>
                </div>

                {/* Instituição: PRM, SERNIC, UTIP */}
                <div>
                  <label className="block text-slate-300 mb-1.5 font-semibold">Instituição *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'PRM', name: 'Polícia da República de Moçambique', color: 'bg-[#003B78] border-blue-400' },
                      { id: 'SERNIC', name: 'Serviço Nacional de Investigação Criminal', color: 'bg-[#991b1b] border-red-400' },
                      { id: 'UTIP', name: 'Unidade Técnica de Inteligência Policial', color: 'bg-[#0369a1] border-sky-400' },
                    ].map((inst) => {
                      const isSelected = formData.institution === inst.id
                      return (
                        <button
                          key={inst.id}
                          type="button"
                          onClick={() => handleInstitutionChange(inst.id)}
                          className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                            isSelected
                              ? `${inst.color} text-white font-bold shadow-md`
                              : 'bg-[#0f1c2e] border-[#1e3654] text-slate-400 hover:text-white'
                          }`}
                        >
                          <div className="font-black text-sm">{inst.id}</div>
                          <div className="text-[10px] truncate">{inst.name}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {/* Nível Hierárquico */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Nível Hierárquico *</label>
                    <select
                      value={formData.territorialLevel}
                      onChange={(e) => {
                        const newLvl = e.target.value
                        setFormData((prev) => ({
                          ...prev,
                          territorialLevel: newLvl,
                          province: newLvl === 'Nacional' ? 'Nacional' : prev.province === 'Nacional' ? 'Cidade de Maputo' : prev.province,
                        }))
                      }}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      {TERRITORIAL_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Perfil Funcional Oficial */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Perfil Funcional *</label>
                    <select
                      value={formData.functionalProfile}
                      onChange={(e) => handleProfileChange(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C]"
                    >
                      {availableProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label} ({p.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Secção 3: Localização Territorial Cascata (Província → Distrito → Esquadra/Unidade) */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center justify-between">
                  <span>3. Localização Territorial (Província → Distrito → Esquadra/Unidade)</span>
                  {formData.territorialLevel === 'Nacional' && (
                    <span className="text-[10px] text-amber-400 font-normal">Nível Nacional (Âmbito Geral)</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Província */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Província *</label>
                    <select
                      disabled={formData.territorialLevel === 'Nacional'}
                      value={formData.province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C] disabled:opacity-50"
                    >
                      <option value="Nacional">Nacional (Sede UTIP)</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Distrito (condicionado à província) */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Distrito</label>
                    <select
                      disabled={formData.territorialLevel === 'Nacional' || formData.territorialLevel === 'Provincial'}
                      value={formData.district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C] disabled:opacity-50"
                    >
                      <option value="">-- Seleccionar Distrito --</option>
                      {availableDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Esquadra ou Unidade de Origem (condicionado ao distrito e instituição) */}
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">
                      {formData.institution === 'SERNIC' ? 'Unidade SERNIC' : 'Esquadra da PRM'}
                    </label>
                    <select
                      disabled={
                        formData.territorialLevel === 'Nacional' ||
                        formData.territorialLevel === 'Provincial' ||
                        formData.territorialLevel === 'Distrital'
                      }
                      value={formData.originUnit}
                      onChange={(e) => setFormData({ ...formData, originUnit: e.target.value })}
                      className="w-full px-3 py-2 bg-[#0f1c2e] border border-[#1e3654] rounded-lg text-white focus:outline-none focus:border-[#C6A45C] disabled:opacity-50"
                    >
                      <option value="">-- Seleccionar Unidade --</option>
                      {availableUnits.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Secção 4: Módulos Autorizados e Permissões Granulares */}
              <div className="p-4 rounded-xl bg-[#091322] border border-[#1e3654] space-y-3">
                <div className="font-bold text-xs text-[#C6A45C] uppercase tracking-wider flex items-center gap-2">
                  <span>4. Módulos Autorizados e Permissões Específicas</span>
                </div>

                {/* Módulos */}
                <div>
                  <label className="block text-slate-300 mb-2 font-semibold">Módulos UTIP Autorizados *</label>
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
                  <label className="block text-slate-300 mb-2 font-semibold">Permissões Específicas *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PERMISSION_OPTIONS.map((p) => {
                      const isChecked = formData.permissions.includes(p.id)
                      return (
                        <div
                          key={p.id}
                          onClick={() => togglePermission(p.id)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                            isChecked
                              ? 'bg-[#C6A45C]/15 border-[#C6A45C] text-white'
                              : 'bg-[#0f1c2e] border-[#1e3654] text-slate-400 hover:text-white'
                          }`}
                        >
                          <div className="font-semibold text-xs text-slate-200">{p.label}</div>
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              isChecked ? 'bg-[#C6A45C] border-[#e2c17c] text-[#0A2E5C]' : 'border-slate-600'
                            }`}
                          >
                            {isChecked && <Check size={12} className="stroke-[3]" />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Estado da Conta */}
                <div className="pt-2 flex items-center gap-4">
                  <span className="font-semibold text-slate-300">Estado Inicial da Conta:</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="accountStatus"
                        value="Activo"
                        checked={formData.status === 'Activo'}
                        onChange={() => setFormData({ ...formData, status: 'Activo' })}
                        className="text-[#C6A45C]"
                      />
                      <span>Activo</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="accountStatus"
                        value="Suspenso"
                        checked={formData.status === 'Suspenso'}
                        onChange={() => setFormData({ ...formData, status: 'Suspenso' })}
                        className="text-rose-500"
                      />
                      <span>Suspenso</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Botões do Formulário */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1e3654]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#091322] hover:bg-[#16273f] text-slate-300 rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#C6A45C] hover:bg-[#b08f47] text-[#0A2E5C] font-black rounded-xl transition cursor-pointer flex items-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Gravando...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck size={16} />
                      <span>Registar Utilizador</span>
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

// Utilizadores institucionais de demonstração e contingência
const fallbackDemoUsers = [
  {
    id: 'usr-001',
    name: 'Comandante-Geral da PRM',
    username: 'admin.demo',
    institution: 'UTIP',
    functionalProfile: 'ADMINISTRADOR_NACIONAL_UTIP',
    role: 'ADMINISTRADOR_NACIONAL_UTIP',
    roleTitle: 'Administrador Nacional da UTIP',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    originUnit: 'Comando Geral da PRM — UTIP Central',
    institutionalId: 'UTIP-ADM-001',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'administracao', 'exportacao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-002',
    name: 'Ministro do Interior',
    username: 'ministro.demo',
    institution: 'MINT',
    functionalProfile: 'DIRECCAO_UTIP',
    role: 'DIRECCAO_UTIP',
    roleTitle: 'Ministro do Interior — Decisão Superior',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    originUnit: 'Gabinete do Ministro do Interior — MINT',
    institutionalId: 'MINT-MIN-001',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'exportacao', 'executivo_mint'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-003',
    name: 'Director-Geral do SERNIC',
    username: 'diretor.sernic',
    institution: 'SERNIC',
    functionalProfile: 'ANALISTA_NACIONAL_M2',
    role: 'ANALISTA_NACIONAL_M2',
    roleTitle: 'Director-Geral do SERNIC — Investigação Criminal',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    originUnit: 'Direcção Central do SERNIC — Maputo',
    institutionalId: 'SERNIC-DIR-001',
    authorizedModules: [2, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-004',
    name: 'Comandante Provincial da PRM — Sofala',
    username: 'com.prov.sofala',
    institution: 'PRM',
    functionalProfile: 'COMANDO_PROVINCIAL_M1',
    role: 'COMANDO_PROVINCIAL_M1',
    roleTitle: 'Comandante Provincial da PRM — Sofala',
    territorialLevel: 'Provincial',
    province: 'Sofala',
    district: '',
    originUnit: 'Comando Provincial da PRM — Sofala',
    institutionalId: 'PRM-PROV-003',
    authorizedModules: [1, 2, 3],
    permissions: ['consulta', 'validacao', 'exportacao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-005',
    name: 'Director Provincial do SERNIC — Nampula',
    username: 'dir.prov.nampula',
    institution: 'SERNIC',
    functionalProfile: 'ANALISTA_PROVINCIAL_M2',
    role: 'ANALISTA_PROVINCIAL_M2',
    roleTitle: 'Director Provincial do SERNIC — Nampula',
    territorialLevel: 'Provincial',
    province: 'Nampula',
    district: '',
    originUnit: 'Direcção Provincial do SERNIC — Nampula',
    institutionalId: 'SERNIC-PROV-004',
    authorizedModules: [2],
    permissions: ['consulta', 'validacao', 'exportacao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-006',
    name: 'Comandante Distrital da PRM — Pemba',
    username: 'com.dist.pemba',
    institution: 'PRM',
    functionalProfile: 'COMANDO_DISTRITAL_M1',
    role: 'COMANDO_DISTRITAL_M1',
    roleTitle: 'Comandante Distrital da PRM — Pemba',
    territorialLevel: 'Distrital',
    province: 'Cabo Delgado',
    district: 'Pemba',
    originUnit: 'Comando Distrital da PRM — Pemba',
    institutionalId: 'PRM-DIST-005',
    authorizedModules: [1, 2, 3],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-007',
    name: 'Comandante da 1.ª Esquadra — KaMpfumo',
    username: 'chefe.esquadra',
    institution: 'PRM',
    functionalProfile: 'PRM_ESQUADRA_M3',
    role: 'PRM_ESQUADRA_M3',
    roleTitle: 'Comandante da 1.ª Esquadra — Cidade de Maputo',
    territorialLevel: 'Esquadra',
    province: 'Cidade de Maputo',
    district: 'KaMpfumo',
    originUnit: '1.ª Esquadra da PRM — KaMpfumo',
    institutionalId: 'PRM-ESQ-006',
    authorizedModules: [3],
    permissions: ['consulta', 'insercao', 'edicao'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-008',
    name: 'Analista Central de Inteligência UTIP',
    username: 'analista.m4',
    institution: 'UTIP',
    functionalProfile: 'ANALISTA_M4',
    role: 'ANALISTA_M4',
    roleTitle: 'Analista M4 — Inteligência Digital e IA',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    originUnit: 'Gabinete Central de Análise e IA — UTIP',
    institutionalId: 'UTIP-ANA-007',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'ai_analysis'],
    status: 'Activo',
    active: true,
  },
  {
    id: 'usr-009',
    name: 'Auditor Superior do Sistema UTIP',
    username: 'auditor.demo',
    institution: 'UTIP',
    functionalProfile: 'AUDITOR',
    role: 'AUDITOR',
    roleTitle: 'Auditor Oficial do Sistema UTIP',
    territorialLevel: 'Nacional',
    province: 'Nacional',
    district: '',
    originUnit: 'Inspecção-Geral e Auditoria UTIP',
    institutionalId: 'UTIP-AUD-009',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'auditoria'],
    status: 'Activo',
    active: true,
  },
]
