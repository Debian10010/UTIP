// Serviço de persistência IndexedDB para o sistema UTIP
import { openDB } from 'idb'

const DB_NAME = 'utip-db'
const DB_VERSION = 1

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
    })
  }
  return dbPromise
}

// CRUD genérico
export async function getAll(store) {
  const db = await getDB()
  return db.getAll(store)
}

export async function getById(store, id) {
  const db = await getDB()
  return db.get(store, id)
}

export async function saveRecord(store, record) {
  const db = await getDB()
  const now = new Date().toISOString()
  const toSave = {
    ...record,
    id: record.id || `${store}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: now,
    createdAt: record.createdAt || now,
  }
  await db.put(store, toSave)
  return toSave
}

export async function deleteRecord(store, id) {
  const db = await getDB()
  await db.delete(store, id)
}

export async function clearStore(store) {
  const db = await getDB()
  await db.clear(store)
}

export async function getSetting(key) {
  const db = await getDB()
  const rec = await db.get(STORES.settings, key)
  return rec?.value
}

export async function setSetting(key, value) {
  const db = await getDB()
  await db.put(STORES.settings, { id: key, value })
}

export { STORES }
