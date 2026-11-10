// UTIP — Serviço de Integração API / Backend (Node.js, Express, MongoDB Atlas)
// Padrão de Desacoplamento Resiliente: Opera em Modo Autônomo (Offline-First / IndexedDB)
// e conecta-se suavemente à API quando o Backend estiver implantado.

import {
  getAll as idbGetAll,
  saveRecord as idbSave,
  deleteRecord as idbDelete,
  STORES,
} from './db'

const API_BASE_URL = import.meta.env.VITE_API_URL || ''

let backendAvailability = {
  tested: false,
  online: false,
  lastChecked: null,
}

/**
 * Verifica a disponibilidade do Backend sem bloquear a aplicação ou poluir o console com erros.
 * @returns {Promise<{ online: boolean, mode: string }>}
 */
export async function checkBackendHealth() {
  if (!API_BASE_URL && typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')) {
    // Na Vercel sem VITE_API_URL configurado, assume modo Frontend Autônomo imediato
    backendAvailability = { tested: true, online: false, lastChecked: Date.now() }
    return { online: false, mode: 'autonomous', reason: 'standalone_frontend' }
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 1200)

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
    apiUrl: API_BASE_URL || '(Não configurada — Modo Autônomo)',
    readyForMongo: true,
  }
}

/**
 * Carrega registos de um módulo específico.
 * Se o Backend estiver ativo, tenta a API; caso contrário, utiliza o IndexedDB local.
 */
export async function fetchModuleRecords(moduleName) {
  const storeName = STORES[moduleName] || moduleName

  // Tentativa no Backend se estiver online
  if (backendAvailability.online && API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/records/${moduleName}`)
      if (res.ok) {
        const json = await res.json()
        if (Array.isArray(json.data)) {
          return json.data
        }
      }
    } catch {
      // Falha silenciosa para fallback local
    }
  }

  // Fallback garantido no IndexedDB local
  return await idbGetAll(storeName)
}

/**
 * Guarda um registo no módulo especificado.
 * Sempre guarda no IndexedDB local para persistência imediata, e sincroniza com a API se disponível.
 */
export async function persistModuleRecord(moduleName, record) {
  const storeName = STORES[moduleName] || moduleName

  // Guarda localmente com ID garantido
  const savedLocal = await idbSave(storeName, record)

  // Sincronização assíncrona com o Backend se estiver configurado
  if (backendAvailability.online && API_BASE_URL) {
    try {
      await fetch(`${API_BASE_URL}/api/records/${moduleName}`, {
        method: record.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(savedLocal),
      })
    } catch {
      // Mantido localmente
    }
  }

  return savedLocal
}

/**
 * Elimina um registo pelo ID.
 */
export async function removeModuleRecord(moduleName, recordId) {
  const storeName = STORES[moduleName] || moduleName
  await idbDelete(storeName, recordId)

  if (backendAvailability.online && API_BASE_URL) {
    try {
      await fetch(`${API_BASE_URL}/api/records/${moduleName}/${recordId}`, {
        method: 'DELETE',
      })
    } catch {
      // Mantido localmente
    }
  }
}

export default {
  checkBackendHealth,
  getBackendStatus,
  fetchModuleRecords,
  persistModuleRecord,
  removeModuleRecord,
}
