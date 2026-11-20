import React, { createContext, useContext, useState, useEffect } from 'react'
import { API_BASE_URL, setAuthToken, getAuthToken } from '../services/apiClient'

const AuthContext = createContext(null)

export const OFFICIAL_DEMO_PROFILES = [
  {
    username: 'admin.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Comandante-Geral da PRM',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    positionTitle: 'Comandante-Geral da PRM / Administrador UTIP',
    role: 'admin_nacional',
    roleTitle: 'Administrador Nacional da UTIP',
    initials: 'CG',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Comando Geral da PRM — UTIP Central',
    functionalId: 'PRM-DIR-001',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao', 'administracao', 'executivo_mint', 'all', 'manage_users', 'governance'],
  },
  {
    username: 'ministro.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Ministro do Interior',
    institution: 'MINT',
    organicUnit: 'Gabinete Ministerial',
    positionTitle: 'Ministro do Interior da República de Moçambique',
    role: 'dirigente_executivo',
    roleTitle: 'Ministro do Interior — Decisão Superior',
    initials: 'MI',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete do Ministro do Interior — MINT',
    functionalId: 'MINT-MIN-001',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'exportacao', 'executivo_mint', 'view_executive', 'export_executive', 'view_national', 'ai_chat'],
  },
  {
    username: 'diretor.sernic',
    password: 'UTIP-Demo-2026!',
    name: 'Director-Geral do SERNIC',
    institution: 'SERNIC',
    organicUnit: 'Direcção Central',
    positionTitle: 'Director-Geral do SERNIC',
    role: 'direcao_nacional',
    roleTitle: 'Director-Geral do SERNIC — Investigação Criminal',
    initials: 'DS',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Direcção Central do SERNIC — Maputo',
    functionalId: 'SERNIC-DIR-001',
    authorizedModules: [2, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao', 'view_executive'],
  },
  {
    username: 'com.prov.sofala',
    password: 'UTIP-Demo-2026!',
    name: 'Comandante Provincial da PRM — Sofala',
    institution: 'PRM',
    organicUnit: 'Comando Provincial',
    positionTitle: 'Comandante Provincial da PRM',
    role: 'responsavel_provincial',
    roleTitle: 'Comandante Provincial da PRM de Sofala',
    initials: 'CP',
    province: 'Sofala',
    territorialLevel: 'Provincial',
    unit: 'Comando Provincial da PRM — Sofala',
    functionalId: 'PRM-PROV-003',
    authorizedModules: [1, 2, 3],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao', 'view_provincial'],
  },
  {
    username: 'dir.prov.nampula',
    password: 'UTIP-Demo-2026!',
    name: 'Director Provincial do SERNIC — Nampula',
    institution: 'SERNIC',
    organicUnit: 'Direcção Provincial',
    positionTitle: 'Director Provincial do SERNIC',
    role: 'responsavel_provincial',
    roleTitle: 'Director Provincial do SERNIC de Nampula',
    initials: 'DP',
    province: 'Nampula',
    territorialLevel: 'Provincial',
    unit: 'Direcção Provincial do SERNIC — Nampula',
    functionalId: 'SERNIC-PROV-004',
    authorizedModules: [2],
    permissions: ['consulta', 'insercao', 'edicao', 'validacao', 'exportacao', 'view_provincial'],
  },
  {
    username: 'com.dist.pemba',
    password: 'UTIP-Demo-2026!',
    name: 'Comandante Distrital da PRM — Pemba',
    institution: 'PRM',
    organicUnit: 'Comando Distrital',
    positionTitle: 'Comandante Distrital da PRM',
    role: 'tecnico_recolha',
    roleTitle: 'Comandante Distrital da PRM de Pemba',
    initials: 'CD',
    province: 'Cabo Delgado',
    district: 'Pemba',
    territorialLevel: 'Distrital',
    unit: 'Comando Distrital da PRM — Pemba',
    functionalId: 'PRM-DIST-005',
    authorizedModules: [2, 3],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'view_provincial'],
  },
  {
    username: 'chefe.esquadra',
    password: 'UTIP-Demo-2026!',
    name: 'Comandante da 1.ª Esquadra — Maputo',
    institution: 'PRM',
    organicUnit: 'Esquadra',
    positionTitle: 'Comandante de Esquadra Policial',
    role: 'tecnico_recolha',
    roleTitle: 'Comandante da 1.ª Esquadra de Maputo Cidade',
    initials: 'CE',
    province: 'Maputo Cidade',
    territorialLevel: 'Local',
    unit: '1.ª Esquadra da PRM — Maputo Cidade',
    functionalId: 'PRM-ESQ-006',
    authorizedModules: [3],
    permissions: ['consulta', 'insercao', 'edicao'],
  },
  {
    username: 'analista.central',
    password: 'UTIP-Demo-2026!',
    name: 'Analista Central de Inteligência UTIP',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    positionTitle: 'Analista de Inteligência Integrada',
    role: 'analista',
    roleTitle: 'Analista de Inteligência Policial',
    initials: 'AC',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete de Análise Prospectiva e Tendências — UTIP',
    functionalId: 'PRM-ANA-007',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'ai_analysis', 'view_national'],
  },
  // Aliases de compatibilidade histórica
  {
    username: 'dirigente.executivo',
    password: 'UTIP-Demo-2026!',
    name: 'Ministro do Interior (Gabinete Executivo)',
    institution: 'MINT',
    organicUnit: 'Gabinete Ministerial',
    positionTitle: 'Ministro do Interior',
    role: 'dirigente_executivo',
    roleTitle: 'Dirigente com Acesso ao Relatório Executivo',
    initials: 'MI',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete do Ministro do Interior — Moçambique',
    functionalId: 'MINT-DIR-008',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'exportacao', 'executivo_mint', 'view_executive', 'export_executive', 'view_national', 'ai_chat'],
  },
  {
    username: 'analista.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Analista Chefe de Cenários',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    positionTitle: 'Analista Chefe de Cenários',
    role: 'analista',
    roleTitle: 'Analista de Inteligência Policial',
    initials: 'AC',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete de Análise Prospectiva e Tendências',
    functionalId: 'PRM-ANA-005',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'ai_analysis', 'view_national'],
  },
  {
    username: 'validador.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Oficial Superior de Validação',
    institution: 'PRM',
    organicUnit: 'Comando-Geral',
    positionTitle: 'Oficial de Validação e Qualidade',
    role: 'validador',
    roleTitle: 'Responsável pela Validação de Informação',
    initials: 'OV',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete de Controlo de Qualidade e Validação PRM',
    functionalId: 'PRM-VAL-006',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'validacao', 'exportacao', 'view_national'],
  },
  {
    username: 'ministerio.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Assessor Técnico do Ministério do Interior',
    institution: 'MINT',
    organicUnit: 'Gabinete Ministerial',
    positionTitle: 'Assessor Técnico do Ministro',
    role: 'utilizador_ministerio',
    roleTitle: 'Utilizador do Ministério do Interior',
    initials: 'MI',
    province: 'Nacional',
    territorialLevel: 'Nacional',
    unit: 'Gabinete Técnico — Ministério do Interior (MINT)',
    functionalId: 'MINT-TEC-007',
    authorizedModules: [1, 2, 3, 4],
    permissions: ['consulta', 'exportacao', 'executivo_mint', 'view_national', 'view_executive'],
  },
]

const FALLBACK_USERS = OFFICIAL_DEMO_PROFILES.reduce((acc, curr) => {
  acc[curr.username] = curr
  return acc
}, {})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('utip_auth_user')
      return saved ? JSON.parse(saved) : OFFICIAL_DEMO_PROFILES[0]
    } catch {
      return OFFICIAL_DEMO_PROFILES[0]
    }
  })
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState(null)

  const login = async (username, password) => {
    setLoading(true)
    setAuthError(null)

    const cleanUser = username?.trim().toLowerCase()

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 4000)

      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (res.ok) {
        const data = await res.json()
        if (data.success && data.token) {
          setAuthToken(data.token)

          const sessionUser = {
            id: data.user.id || data.user._id,
            username: data.user.username,
            name: data.user.name,
            institution: data.user.institution || 'PRM',
            organicUnit: data.user.organicUnit || 'Comando-Geral',
            positionTitle: data.user.positionTitle || data.user.roleTitle || 'Oficial UTIP',
            role: data.user.role,
            roleTitle: data.user.roleTitle,
            province: data.user.province || 'Nacional',
            territorialLevel: data.user.territorialLevel || 'Nacional',
            department: data.user.department,
            functionalId: data.user.functionalId || 'PRM-001',
            authorizedModules: data.user.authorizedModules || [1, 2, 3, 4],
            permissions: data.user.permissions || ['all'],
            initials: data.user.name
              ? data.user.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              : 'UT',
            loginAt: new Date().toISOString(),
          }

          setUser(sessionUser)
          try {
            sessionStorage.setItem('utip_auth_user', JSON.stringify(sessionUser))
          } catch {}

          setLoading(false)
          return { success: true }
        }
      }
    } catch (netErr) {
      console.warn('API indisponível, usando autenticação segura local:', netErr.message)
    }

    // Fallback com verificação dos perfis institucionais oficiais
    const fallbackUser = FALLBACK_USERS[cleanUser]
    if (fallbackUser && fallbackUser.password === password) {
      setUser(fallbackUser)
      try {
        sessionStorage.setItem('utip_auth_user', JSON.stringify(fallbackUser))
      } catch {}
      setLoading(false)
      return { success: true }
    }

    setLoading(false)
    const errMsg = 'Utilizador ou palavra-passe incorrectos. Use os utilizadores institucionais autorizados.'
    setAuthError(errMsg)
    return { success: false, error: errMsg }
  }

  const logout = () => {
    setUser(null)
    setAuthToken(null)
    sessionStorage.removeItem('utip_auth_user')
  }

  const switchProfile = (username) => {
    const target = FALLBACK_USERS[username]
    if (target) {
      setUser(target)
      sessionStorage.setItem('utip_auth_user', JSON.stringify(target))
    }
  }

  // Verificações funcionais de permissões e escopo territorial
  const hasPermission = (perm) => {
    if (!user) return false
    if (user.role === 'admin' || user.role === 'admin_nacional') return true
    if (user.permissions?.includes('all')) return true
    return user.permissions?.includes(perm) || false
  }

  const canAccessModule = (modNumber) => {
    if (!user) return false
    if (user.role === 'admin' || user.role === 'admin_nacional') return true
    if (user.permissions?.includes('all')) return true
    if (!user.authorizedModules || !user.authorizedModules.length) return true
    return user.authorizedModules.includes(Number(modNumber))
  }

  const canCreate = () => {
    return hasPermission('insercao') || hasPermission('create') || hasPermission('all')
  }

  const canEdit = () => {
    return hasPermission('edicao') || hasPermission('edit') || hasPermission('all')
  }

  const canValidate = () => {
    return hasPermission('validacao') || hasPermission('validate') || hasPermission('all')
  }

  const canExport = () => {
    return hasPermission('exportacao') || hasPermission('export') || hasPermission('all')
  }

  const isMinisterial = () => {
    if (!user) return false
    return user.institution === 'MINT' || hasPermission('executivo_mint') || user.role === 'dirigente_executivo' || user.role === 'utilizador_ministerio' || user.role === 'admin_nacional'
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        authError,
        login,
        logout,
        switchProfile,
        hasPermission,
        canAccessModule,
        canCreate,
        canEdit,
        canValidate,
        canExport,
        isMinisterial,
        officialProfiles: OFFICIAL_DEMO_PROFILES,
        demoUsers: OFFICIAL_DEMO_PROFILES,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser utilizado dentro de um AuthProvider')
  return ctx
}
