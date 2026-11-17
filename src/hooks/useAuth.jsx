import React, { createContext, useContext, useState, useEffect } from 'react'
import { API_BASE_URL, setAuthToken, getAuthToken } from '../services/apiClient'

const AuthContext = createContext(null)

export const OFFICIAL_DEMO_PROFILES = [
  {
    username: 'admin.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Comandante Geral UTIP',
    role: 'admin_nacional',
    roleTitle: 'Administrador Nacional da UTIP',
    initials: 'CG',
    province: 'Nacional',
    unit: 'Comando Geral da PRM — UTIP Central',
    functionalId: 'PRM-DIR-001',
    permissions: ['all', 'manage_users', 'governance', 'export', 'validate', 'edit', 'delete', 'view_executive', 'export_executive'],
  },
  {
    username: 'direcao.nacional',
    password: 'UTIP-Demo-2026!',
    name: 'Coordenador Nacional de Inteligência',
    role: 'direcao_nacional',
    roleTitle: 'Direcção / Coordenação Nacional de Inteligência',
    initials: 'CN',
    province: 'Nacional',
    unit: 'Direcção de Inteligência Policial PRM',
    functionalId: 'PRM-INT-002',
    permissions: ['view', 'consolidate', 'validate', 'export_reports', 'view_executive', 'export_executive', 'alerts_management'],
  },
  {
    username: 'resp.provincial',
    password: 'UTIP-Demo-2026!',
    name: 'Chefe de Secção Provincial de Sofala',
    role: 'responsavel_provincial',
    roleTitle: 'Responsável Provincial de Inteligência',
    initials: 'RP',
    province: 'Sofala',
    unit: 'Comando Provincial da PRM — Sofala',
    functionalId: 'PRM-PROV-003',
    permissions: ['view_provincial', 'create', 'edit_provincial', 'validate_provincial', 'export_reports'],
  },
  {
    username: 'tecnico.recolha',
    password: 'UTIP-Demo-2026!',
    name: 'Técnico de Recolha de Cabo Delgado',
    role: 'tecnico_recolha',
    roleTitle: 'Técnico Provincial de Recolha',
    initials: 'TR',
    province: 'Cabo Delgado',
    unit: 'Secção de Informações Policiais de Pemba',
    functionalId: 'PRM-REC-004',
    permissions: ['view_provincial', 'create', 'edit_draft'],
  },
  {
    username: 'analista.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Analista Chefe de Cenários',
    role: 'analista',
    roleTitle: 'Analista de Inteligência Policial',
    initials: 'AC',
    province: 'Nacional',
    unit: 'Gabinete de Análise Prospectiva e Tendências',
    functionalId: 'PRM-ANA-005',
    permissions: ['view', 'create', 'edit_own', 'ai_analysis', 'export_reports', 'filter_center'],
  },
  {
    username: 'validador.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Oficial Superior de Validação',
    role: 'validador',
    roleTitle: 'Responsável pela Validação de Informação',
    initials: 'OV',
    province: 'Nacional',
    unit: 'Gabinete de Controlo de Qualidade e Validação PRM',
    functionalId: 'PRM-VAL-006',
    permissions: ['view', 'validate', 'return_correction', 'audit_records'],
  },
  {
    username: 'ministerio.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Assessor Técnico do Ministério do Interior',
    role: 'utilizador_ministerio',
    roleTitle: 'Utilizador do Ministério do Interior',
    initials: 'MI',
    province: 'Nacional',
    unit: 'Gabinete Técnico — Ministério do Interior (MINT)',
    functionalId: 'MINT-TEC-007',
    permissions: ['view_national', 'view_executive', 'filter_center', 'export_reports'],
  },
  {
    username: 'dirigente.executivo',
    password: 'UTIP-Demo-2026!',
    name: 'Ministro / Dirigente Superior do MINT',
    role: 'dirigente_executivo',
    roleTitle: 'Dirigente com Acesso ao Relatório Executivo',
    initials: 'DE',
    province: 'Nacional',
    unit: 'Gabinete do Ministro do Interior — Moçambique',
    functionalId: 'MINT-DIR-008',
    permissions: ['view_executive', 'export_executive', 'view_national', 'ai_chat'],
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
      const timeoutId = setTimeout(() => controller.abort(), 6000)

      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      const data = await res.json()

      if (res.ok && data.success && data.token) {
        setAuthToken(data.token)

        const sessionUser = {
          id: data.user.id || data.user._id,
          username: data.user.username,
          name: data.user.name,
          role: data.user.role,
          roleTitle: data.user.roleTitle,
          province: data.user.province,
          department: data.user.department,
          functionalId: data.user.functionalId || 'PRM-001',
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
      } else if (res.status === 401 || res.status === 400) {
        setLoading(false)
        const errMsg = data.message || 'Credenciais inválidas. Verifique os dados introduzidos.'
        setAuthError(errMsg)
        return { success: false, error: errMsg }
      }
    } catch (netErr) {
      console.warn('API indisponível, usando autenticação segura local:', netErr.message)
    }

    // Fallback com verificação dos 8 perfis oficiais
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

  const hasPermission = (perm) => {
    if (!user) return false
    if (user.role === 'admin' || user.role === 'admin_nacional') return true
    if (user.permissions?.includes('all')) return true
    return user.permissions?.includes(perm) || false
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
