// Hook central de estado da aplicaÃ§Ã£o com IndexedDB e Fallback seguro
// Desacoplamento Frontend/Backend: opera 100% de forma autÃ´noma e resiliente no browser
// e sincroniza com Node.js/Express e MongoDB Atlas quando o Backend estiver disponÃ­vel.
import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import {
  getAll,
  saveRecord as dbSave,
  deleteRecord as dbDelete,
  clearStore,
  setSetting,
  getSetting,
  STORES,
} from '../services/db'
import { demoStrategic, demoCriminal, demoOperational, demoDigital } from '../services/demoData'
import {
  checkBackendHealth,
  getBackendStatus,
  persistModuleRecord,
  removeModuleRecord,
} from '../services/apiClient'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [strategic, setStrategic] = useState(demoStrategic)
  const [criminal, setCriminal] = useState(demoCriminal)
  const [operational, setOperational] = useState(demoOperational)
  const [digital, setDigital] = useState(demoDigital)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [backendMode, setBackendMode] = useState('autonomous') // 'autonomous' | 'connected'

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }, [])

  // Carregar dados do IndexedDB
  const loadAll = useCallback(async () => {
    try {
      const [s, c, o, d] = await Promise.all([
        getAll(STORES.strategic),
        getAll(STORES.criminal),
        getAll(STORES.operational),
        getAll(STORES.digital),
      ])
      if (s && s.length > 0) setStrategic(s)
      if (c && c.length > 0) setCriminal(c)
      if (o && o.length > 0) setOperational(o)
      if (d && d.length > 0) setDigital(d)
    } catch (e) {
      console.warn('Aviso: Utilizando dados em memÃ³ria (IndexedDB indisponÃ­vel):', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Inicializar com demo data se for primeira vez
  useEffect(() => {
    let isMounted = true
    async function init() {
      // Sondagem assÃ­ncrona nÃ£o bloqueante do estado da API
      checkBackendHealth().then((health) => {
        if (isMounted) {
          setBackendMode(health.mode)
        }
      })

      try {
        const initialized = await getSetting('demo-loaded-v7')
        if (!initialized) {
          try {
            await clearStore(STORES.strategic)
            await clearStore(STORES.criminal)
            await clearStore(STORES.operational)
            await clearStore(STORES.digital)
            await Promise.all([
              ...demoStrategic.map((r) => dbSave(STORES.strategic, r)),
              ...demoCriminal.map((r) => dbSave(STORES.criminal, r)),
              ...demoOperational.map((r) => dbSave(STORES.operational, r)),
              ...demoDigital.map((r) => dbSave(STORES.digital, r)),
            ])
            await setSetting('demo-loaded-v7', true)
          } catch (storageErr) {
            console.warn('IndexedDB write error, using memory fallback:', storageErr)
          }
        }
      } catch (err) {
        console.warn('IndexedDB read error, using memory fallback:', err)
      } finally {
        if (isMounted) {
          await loadAll()
        }
      }
    }
    init()

    // Safety timeout: nunca deixar o ecrÃ£ bloqueado em loading por mais de 1.5s
    const timer = setTimeout(() => {
      if (isMounted) setLoading(false)
    }, 1500)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [loadAll])

  // CRUD genÃ©rico por store
  const save = useCallback(
    async (store, record) => {
      const full = {
        ...record,
        id: record.id || `rec-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      }
      try {
        await persistModuleRecord(store, full)
        await loadAll()
      } catch (e) {
        console.warn('Fallback save in-memory:', e)
        if (store === STORES.strategic) setStrategic((p) => [...p.filter((x) => x.id !== full.id), full])
        if (store === STORES.criminal) setCriminal((p) => [...p.filter((x) => x.id !== full.id), full])
        if (store === STORES.operational) setOperational((p) => [...p.filter((x) => x.id !== full.id), full])
        if (store === STORES.digital) setDigital((p) => [...p.filter((x) => x.id !== full.id), full])
      }
      showToast('Registo guardado com sucesso.')
      return full
    },
    [loadAll, showToast]
  )

  const remove = useCallback(
    async (store, id) => {
      try {
        await removeModuleRecord(store, id)
        await loadAll()
      } catch (e) {
        console.warn('Fallback delete in-memory:', e)
        if (store === STORES.strategic) setStrategic((p) => p.filter((x) => x.id !== id))
        if (store === STORES.criminal) setCriminal((p) => p.filter((x) => x.id !== id))
        if (store === STORES.operational) setOperational((p) => p.filter((x) => x.id !== id))
        if (store === STORES.digital) setDigital((p) => p.filter((x) => x.id !== id))
      }
      showToast('Registo eliminado.', 'warning')
    },
    [loadAll, showToast]
  )

  const resetDemo = useCallback(async () => {
    setLoading(true)
    try {
      await Promise.all([
        clearStore(STORES.strategic),
        clearStore(STORES.criminal),
        clearStore(STORES.operational),
        clearStore(STORES.digital),
      ])
      await Promise.all([
        ...demoStrategic.map((r) => dbSave(STORES.strategic, r)),
        ...demoCriminal.map((r) => dbSave(STORES.criminal, r)),
        ...demoOperational.map((r) => dbSave(STORES.operational, r)),
        ...demoDigital.map((r) => dbSave(STORES.digital, r)),
      ])
      await setSetting('demo-loaded-v7', true)
      await loadAll()
      showToast('Dados de demonstraÃ§Ã£o restaurados.')
    } catch (e) {
      console.warn('Reset demo error, restoring in-memory state:', e)
      setStrategic(demoStrategic)
      setCriminal(demoCriminal)
      setOperational(demoOperational)
      setDigital(demoDigital)
      setLoading(false)
      showToast('Dados restaurados em memÃ³ria.')
    }
  }, [loadAll, showToast])

  const clearAll = useCallback(async () => {
    try {
      await Promise.all([
        clearStore(STORES.strategic),
        clearStore(STORES.criminal),
        clearStore(STORES.operational),
        clearStore(STORES.digital),
      ])
    } catch (e) {
      console.warn('Clear all error:', e)
    }
    setStrategic([])
    setCriminal([])
    setOperational([])
    setDigital([])
    showToast('Todos os registos foram apagados.', 'warning')
  }, [showToast])

  const allRecords = [...strategic, ...criminal, ...operational, ...digital]

  return (
    <DataContext.Provider
      value={{
        strategic,
        criminal,
        operational,
        digital,
        allRecords,
        loading,
        toast,
        backendMode,
        isAutonomous: backendMode === 'autonomous',
        backendStatus: getBackendStatus(),
        save,
        remove,
        resetDemo,
        clearAll,
        showToast,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData deve ser utilizado dentro de DataProvider')
  return ctx
}

