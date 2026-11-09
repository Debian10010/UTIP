import React, { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const DEFAULT_ADMIN = {
  username: 'admin.demo',
  password: 'UTIP-Demo-2026!',
  name: 'Comandante UTIP',
  role: 'admin',
  roleTitle: 'Administrador de Sistema',
  initials: 'CU',
  unit: 'Direcção Geral de Inteligência',
  permissions: ['all', 'manage_users', 'governance', 'export', 'validate', 'edit', 'delete'],
}

const DEMO_USERS = {
  'admin.demo': DEFAULT_ADMIN,
  'analista.demo': {
    username: 'analista.demo',
    password: 'UTIP-Analise-2026!',
    name: 'Analista de Operações',
    role: 'analyst',
    roleTitle: 'Analista de Informações',
    initials: 'AO',
    unit: 'Sala de Análise e Cenários',
    permissions: ['view', 'create', 'edit_own', 'export_reports'],
  },
}

export function AuthProvider({ children }) {
  // Inicialização padrão já autenticado para acesso imediato ao sistema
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

    await new Promise((resolve) => setTimeout(resolve, 300))

    const account = DEMO_USERS[username?.trim()]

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
      } catch (e) {
        console.warn('Storage indisponível', e)
      }
      setLoading(false)
      return { success: true }
    } else {
      setLoading(false)
      const err = 'Credenciais de demonstração inválidas. Verifique o utilizador e a palavra-passe.'
      setAuthError(err)
      return { success: false, error: err }
    }
  }

  const logout = () => {
    setUser(null)
    try {
      sessionStorage.removeItem('utip_auth_user')
    } catch (e) {
      console.warn('Erro ao limpar sessão', e)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        loading,
        authError,
        setAuthError,
        login,
        logout,
        demoUsers: Object.values(DEMO_USERS).map(({ username, password, roleTitle, role }) => ({
          username,
          password,
          roleTitle,
          role,
        })),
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
