// UTIP – Serviço de Integração API / Backend (Node.js, Express, MongoDB Atlas)
// Persistência Total: Liga o Frontend ao MongoDB Atlas e gere autenticação JWT.

import {
  getAll as idbGetAll,
  saveRecord as idbSave,
  deleteRecord as idbDelete,
  clearStore,
  STORES,
} from './db'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://utip-back-end.vercel.app'

let backendAvailability = {
  tested: false,
  online: false,
  lastChecked: null,
}

// ─── Gestão de Tokens JWT ──────────────────────────────────────────────────────
export function getAuthToken() {
  if (typeof window === 'undefined') return null
  return (
    localStorage.getItem('utip_auth_token') ||
    sessionStorage.getItem('utip_auth_token')
  )
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return
  if (token) {
    localStorage.setItem('utip_auth_token', token)
    sessionStorage.setItem('utip_auth_token', token)
  } else {
    localStorage.removeItem('utip_auth_token')
    sessionStorage.removeItem('utip_auth_token')
  }
}

export function getAuthHeaders() {
  const token = getAuthToken()
  const headers = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

/**
 * Garante a posse de um token válido autenticando com o backend (com timeout de 3s)
 */
export async function ensureApiToken() {
  let token = getAuthToken()
  if (token) return token

  try {
    const controller = new AbortController()
    const tid = setTimeout(() => controller.abort(), 3000)
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin.demo',
        password: 'UTIP-Demo-2026!',
      }),
      signal: controller.signal,
    })
    clearTimeout(tid)
    if (res.ok) {
      const data = await res.json()
      if (data.token) {
        setAuthToken(data.token)
        return data.token
      }
    }
  } catch (err) {
    console.warn('Não foi possível obter token automático:', err.message)
  }
  return null
}

/**
 * Verifica a disponibilidade do Backend sem bloquear a aplicação
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000)

    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    const isOnline = res.ok
    backendAvailability = {
      tested: true,
      online: isOnline,
      lastChecked: Date.now(),
    }
    return { online: isOnline, mode: isOnline ? 'connected' : 'autonomous' }
  } catch {
    backendAvailability = {
      tested: true,
      online: false,
      lastChecked: Date.now(),
    }
    return { online: false, mode: 'autonomous' }
  }
}

/**
 * Obtém o estado atual da ligação com o Backend
 */
export function getBackendStatus() {
  return {
    ...backendAvailability,
    apiUrl: API_BASE_URL,
    readyForMongo: true,
  }
}

// ─── Carregamento Consolidado de Registos (MongoDB Atlas) ─────────────────────
export async function fetchAllRecords() {
  await ensureApiToken()
  const headers = getAuthHeaders()

  try {
    const controller = new AbortController()
    const tid = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(`${API_BASE_URL}/api/records/all`, {
      method: 'GET',
      headers,
      signal: controller.signal,
    })
    clearTimeout(tid)

    if (res.status === 401) {
      // Token expirado ou inválido: renova e tenta de novo
      setAuthToken(null)
      await ensureApiToken()
      const controller2 = new AbortController()
      const tid2 = setTimeout(() => controller2.abort(), 5000)
      const retryRes = await fetch(`${API_BASE_URL}/api/records/all`, {
        method: 'GET',
        headers: getAuthHeaders(),
        signal: controller2.signal,
      })
      clearTimeout(tid2)
      if (retryRes.ok) {
        const json = await retryRes.json()
        backendAvailability.online = true
        return json.data
      }
    }

    if (res.ok) {
      const json = await res.json()
      backendAvailability.online = true
      return json.data
    }
  } catch (err) {
    console.warn('Aviso: Falha ao consultar MongoDB Atlas:', err.message)
    backendAvailability.online = false
  }

  return null
}

// ─── Persistência no MongoDB Atlas (Criação e Edição) ─────────────────────────
export async function persistModuleRecord(moduleName, record) {
  await ensureApiToken()
  const headers = getAuthHeaders()

  // Determina se é um registo existente no MongoDB Atlas ou um novo
  const isExisting = Boolean(
    record._id ||
      (record.id &&
        !record.id.toString().startsWith('rec-') &&
        !record.id.toString().startsWith('MOD'))
  )
  const targetId = record._id || record.id

  let res
  if (isExisting && targetId) {
    // Actualização (PUT)
    res = await fetch(`${API_BASE_URL}/api/records/${moduleName}/${targetId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(record),
    })
  } else {
    // Nova Recolha (POST)
    const payload = { ...record }
    delete payload.id
    delete payload._id

    res = await fetch(`${API_BASE_URL}/api/records/${moduleName}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })
  }

  if (res.status === 401) {
    setAuthToken(null)
    await ensureApiToken()
    // Repete o pedido com novo token
    const retryHeaders = getAuthHeaders()
    if (isExisting && targetId) {
      res = await fetch(`${API_BASE_URL}/api/records/${moduleName}/${targetId}`, {
        method: 'PUT',
        headers: retryHeaders,
        body: JSON.stringify(record),
      })
    } else {
      const payload = { ...record }
      delete payload.id
      delete payload._id
      res = await fetch(`${API_BASE_URL}/api/records/${moduleName}`, {
        method: 'POST',
        headers: retryHeaders,
        body: JSON.stringify(payload),
      })
    }
  }

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    throw new Error(errData.message || `Erro ${res.status} ao guardar na base de dados`)
  }

  const json = await res.json()
  const saved = json.data || json

  // Sincroniza também no IndexedDB local para contingência offline
  try {
    const storeName = STORES[moduleName] || moduleName
    await idbSave(storeName, { ...saved, id: saved._id || saved.id })
  } catch {}

  return {
    ...saved,
    id: saved._id || saved.id,
  }
}

// ─── Remoção de Registos (MongoDB Atlas) ──────────────────────────────────────
export async function removeModuleRecord(moduleName, recordId) {
  await ensureApiToken()
  const headers = getAuthHeaders()

  const res = await fetch(`${API_BASE_URL}/api/records/${moduleName}/${recordId}`, {
    method: 'DELETE',
    headers,
  })

  if (res.status === 401) {
    setAuthToken(null)
    await ensureApiToken()
    await fetch(`${API_BASE_URL}/api/records/${moduleName}/${recordId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })
  }

  try {
    const storeName = STORES[moduleName] || moduleName
    await idbDelete(storeName, recordId)
  } catch {}

  return true
}

// ─── Gestão de Utilizadores (MongoDB Atlas) ──────────────────────────────────
export async function fetchUsers() {
  await ensureApiToken()
  const res = await fetch(`${API_BASE_URL}/api/auth/users`, {
    headers: getAuthHeaders(),
  })

  if (res.status === 401) {
    setAuthToken(null)
    await ensureApiToken()
    const retryRes = await fetch(`${API_BASE_URL}/api/auth/users`, {
      headers: getAuthHeaders(),
    })
    if (retryRes.ok) {
      const json = await retryRes.json()
      return json.users || []
    }
  }

  if (!res.ok) {
    throw new Error('Falha ao obter lista de utilizadores da base de dados.')
  }

  const json = await res.json()
  return json.users || []
}

export async function createUser(userData) {
  await ensureApiToken()
  const res = await fetch(`${API_BASE_URL}/api/auth/users`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(userData),
  })

  if (res.status === 401) {
    setAuthToken(null)
    await ensureApiToken()
    const retryRes = await fetch(`${API_BASE_URL}/api/auth/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(userData),
    })
    const json = await retryRes.json()
    if (!retryRes.ok) {
      throw new Error(json.message || 'Erro ao criar utilizador.')
    }
    return json.user
  }

  const json = await res.json()
  if (!res.ok) {
    throw new Error(json.message || 'Erro ao criar utilizador.')
  }
  return json.user
}

export async function deleteUser(userId) {
  await ensureApiToken()
  const res = await fetch(`${API_BASE_URL}/api/auth/users/${userId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })

  const json = await res.json()
  if (!res.ok) {
    throw new Error(json.message || 'Erro ao eliminar utilizador.')
  }
  return json
}

export async function sendAIChat(message) {
  await ensureApiToken()
  try {
    const res = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ message }),
    })
    const data = await res.json()
    return data
  } catch (err) {
    console.error('Erro na chamada ao Assistente de IA:', err)
    return {
      success: false,
      reply: 'Não foi possível comunicar com o servidor de Inteligência Artificial no momento. Por favor tente novamente.',
    }
  }
}

export default {
  API_BASE_URL,
  checkBackendHealth,
  getBackendStatus,
  fetchAllRecords,
  persistModuleRecord,
  removeModuleRecord,
  fetchUsers,
  createUser,
  deleteUser,
  getAuthToken,
  setAuthToken,
}
