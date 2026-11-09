// Hook central de estado da aplicação com IndexedDB
import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { getAll, saveRecord as dbSave, deleteRecord as dbDelete, clearStore, setSetting, getSetting, STORES } from '../services/db'
import { demoStrategic, demoCriminal, demoOperational, demoDigital } from '../services/demoData'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [strategic, setStrategic] = useState([])
  const [criminal, setCriminal] = useState([])
  const [operational, setOperational] = useState([])
  const [digital, setDigital] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }, [])

  // Carregar dados do IndexedDB
  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [s, c, o, d] = await Promise.all([
        getAll(STORES.strategic),
        getAll(STORES.criminal),
        getAll(STORES.operational),
        getAll(STORES.digital),
      ])
      setStrategic(s)
      setCriminal(c)
      setOperational(o)
      setDigital(d)
    } catch (e) {
      console.error('Erro ao carregar dados:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Inicializar com demo data se for primeira vez
  useEffect(() => {
    async function init() {
      const initialized = await getSetting('demo-loaded-v4')
      if (!initialized) {
        await clearStore(STORES.strategic)
        await Promise.all([
          ...demoStrategic.map((r) => dbSave(STORES.strategic, r)),
          ...demoCriminal.map((r) => dbSave(STORES.criminal, r)),
          ...demoOperational.map((r) => dbSave(STORES.operational, r)),
          ...demoDigital.map((r) => dbSave(STORES.digital, r)),
        ])
        await setSetting('demo-loaded-v4', true)
      }
      await loadAll()
    }
    init()
  }, [loadAll])

  // CRUD genérico por store
  const save = useCallback(async (store, record) => {
    const saved = await dbSave(store, record)
    await loadAll()
    showToast('Registo guardado com sucesso.')
    return saved
  }, [loadAll, showToast])

  const remove = useCallback(async (store, id) => {
    await dbDelete(store, id)
    await loadAll()
    showToast('Registo eliminado.')
  }, [loadAll, showToast])

  // Repor dados de demonstração
  const resetDemo = useCallback(async () => {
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
    await loadAll()
    showToast('Dados de demonstração repostos.', 'info')
  }, [loadAll, showToast])

  // Limpar todos os dados
  const clearAll = useCallback(async () => {
    await Promise.all([
      clearStore(STORES.strategic),
      clearStore(STORES.criminal),
      clearStore(STORES.operational),
      clearStore(STORES.digital),
    ])
    await setSetting('demo-loaded', false)
    await loadAll()
    showToast('Todos os dados foram eliminados.', 'warning')
  }, [loadAll, showToast])

  const allRecords = [...strategic, ...criminal, ...operational, ...digital]

  return (
    <DataContext.Provider value={{
      strategic, criminal, operational, digital,
      allRecords, loading, toast,
      save, remove, resetDemo, clearAll, loadAll, showToast,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
