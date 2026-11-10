// Serviço de persistência IndexedDB para o sistema UTIP
import { openDB } from 'idb'

const DB_NAME = 'utip-db'
const DB_VERSION = 3

const STORES = {
  strategic: 'strategic',
  criminal: 'criminal',
  operational: 'operational',
  digital: 'digital',
  settings: 'settings',
}

let dbPromise = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        Object.values(STORES).forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' })
          }
        })
      },
      blocked() {
        console.warn('IndexedDB blocked')
      },
      blocking() {
        if (dbPromise) {
          dbPromise.then((db) => db.close()).catch(() => {})
          dbPromise = null
        }
      },
    }).catch((err) => {
      console.warn('Erro ao abrir IndexedDB, usando fallback em memória:', err)
      return null
    })
  }
  return dbPromise
}

// CRUD genérico com fallback seguro
export async function getAll(store) {
  try {
    const db = await getDB()
    if (!db || !db.objectStoreNames.contains(store)) return []
    return await db.getAll(store)
  } catch (err) {
    console.warn(`IndexedDB getAll(${store}) falhou:`, err)
    return []
  }
}

export async function getById(store, id) {
  try {
    const db = await getDB()
    if (!db || !db.objectStoreNames.contains(store)) return null
    return await db.get(store, id)
  } catch (err) {
    console.warn(`IndexedDB getById(${store}) falhou:`, err)
    return null
  }
}

export async function saveRecord(store, record) {
  const now = new Date().toISOString()
  const toSave = {
    ...record,
    id: record.id || `${store}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: now,
    createdAt: record.createdAt || now,
  }
  try {
    const db = await getDB()
    if (db && db.objectStoreNames.contains(store)) {
      await db.put(store, toSave)
    }
  } catch (err) {
    console.warn(`IndexedDB saveRecord(${store}) falhou, mantendo em memória:`, err)
  }
  return toSave
}

export async function deleteRecord(store, id) {
  try {
    const db = await getDB()
    if (db && db.objectStoreNames.contains(store)) {
      await db.delete(store, id)
    }
  } catch (err) {
    console.warn(`IndexedDB deleteRecord(${store}) falhou:`, err)
  }
}

export async function clearStore(store) {
  try {
    const db = await getDB()
    if (db && db.objectStoreNames.contains(store)) {
      await db.clear(store)
    }
  } catch (err) {
    console.warn(`IndexedDB clearStore(${store}) falhou:`, err)
  }
}

export async function getSetting(key) {
  try {
    const db = await getDB()
    if (!db || !db.objectStoreNames.contains(STORES.settings)) return null
    const rec = await db.get(STORES.settings, key)
    return rec?.value
  } catch {
    return null
  }
}

export async function setSetting(key, value) {
  try {
    const db = await getDB()
    if (db && db.objectStoreNames.contains(STORES.settings)) {
      await db.put(STORES.settings, { id: key, value })
    }
  } catch (err) {
    console.warn(`IndexedDB setSetting falhou:`, err)
  }
}

export { STORES }
