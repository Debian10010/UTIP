import React, { createContext, useContext, useState, useEffect } from 'react'
import { API_BASE_URL, setAuthToken, getAuthToken } from '../services/apiClient'

const AuthContext = createContext(null)

const DEFAULT_ADMIN = {
  username: 'admin.demo',
  password: 'UTIP-Demo-2026!',
  name: 'Comandante UTIP',
  role: 'admin',
  roleTitle: 'Administrador de Sistema',
  initials: 'CU',
  unit: 'Comando Geral da Polícia',
  permissions: ['all', 'manage_users', 'governance', 'export', 'validate', 'edit', 'delete'],
}

const FALLBACK_USERS = {
  'admin.demo': DEFAULT_ADMIN,
  'analista.demo': {
    username: 'analista.demo',
    password: 'UTIP-Demo-2026!',
    name: 'Analista de Operações',
    role: 'analista',
    roleTitle: 'Analista de Informações',
    initials: 'AO',
    unit: 'Sala de Análise e Cenários',
    permissions: ['view', 'create', 'edit_own', 'export_reports'],
  },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('utip_auth_user')
      return saved ? JSON.parse(saved) : DEFAULT_ADMIN
    } catch {
      return DEFAULT_ADMIN
    }
  })
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState(null)

  const login = async (username, password) => {
    setLoading(true)
    setAuthError(null)

    const cleanUser = username?.trim().toLowerCase()

    // 1. Tenta autenticar directamente no MongoDB Atlas através da API REST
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
      console.warn('Aviso: Backend indisponível para login directo, a verificar fallback local:', netErr.message)
    }

    // 2. Fallback de contingência caso o backend esteja temporariamente inalcançável
    const account = FALLBACK_USERS[cleanUser]
    if (account && account.password === password) {
      const sessionUser = {
        username: account.username,
        name: account.name,
        role: account.role,
        roleTitle: account.roleTitle,
        initials: account.initials,
        unit: account.unit,
        permissions: account.permissions,
        loginAt: new Date().toISOString(),
      }
      setUser(sessionUser)
      try {
        sessionStorage.setItem('utip_auth_user', JSON.stringify(sessionUser))
      } catch {}
      setLoading(false)
      return { success: true }
    }

    setLoading(false)
    const err = 'Credenciais incorrectas ou utilizador não encontrado na base de dados.'
    setAuthError(err)
    return { success: false, error: err }
  }

  const logout = () => {
    setUser(null)
    setAuthToken(null)
    try {
      sessionStorage.removeItem('utip_auth_user')
    } catch {}
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin' || user?.role === 'comandante',
        loading,
        authError,
        setAuthError,
        login,
        logout,
        demoUsers: [
          { username: 'admin.demo', password: 'UTIP-Demo-2026!', roleTitle: 'Administrador de Sistema (Comandante)', role: 'admin' },
          { username: 'analista.demo', password: 'UTIP-Demo-2026!', roleTitle: 'Analista de Informações', role: 'analista' },
        ],
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser utilizado dentro de AuthProvider')
  return ctx
}
