// Hook central de estado da aplicação conectado directamente ao MongoDB Atlas
// Suporta novas recolhas nos Módulos 1, 2, 3, 4 e Registos Integrados sem dados mockados.

import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import {
  getAll,
  saveRecord as dbSave,
  deleteRecord as dbDelete,
  clearStore,
  STORES,
} from '../services/db'
import {
  checkBackendHealth,
  getBackendStatus,
  fetchAllRecords,
  persistModuleRecord,
  removeModuleRecord,
} from '../services/apiClient'
import {
  demoStrategic,
  demoCriminal,
  demoOperational,
  demoDigital,
} from '../services/demoData'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  // Inicialização 100% limpa com arrays vazios (sem dados mockados)
  const [strategic, setStrategic] = useState([])
  const [criminal, setCriminal] = useState([])
  const [operational, setOperational] = useState([])
  const [digital, setDigital] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [backendMode, setBackendMode] = useState('connected')

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }, [])

  // Carregar dados reais da base de dados MongoDB Atlas
  const loadAll = useCallback(async () => {
    try {
      const records = await fetchAllRecords()

      if (records) {
        setStrategic(records.strategic || [])
        setCriminal(records.criminal || [])
        setOperational(records.operational || [])
        setDigital(records.digital || [])
        setBackendMode('connected')
      } else {
        // Fallback contingencial no IndexedDB caso a rede falhe
        const [s, c, o, d] = await Promise.all([
          getAll(STORES.strategic),
          getAll(STORES.criminal),
          getAll(STORES.operational),
          getAll(STORES.digital),
        ])
        setStrategic(s || [])
        setCriminal(c || [])
        setOperational(o || [])
        setDigital(d || [])
      }
    } catch (e) {
      console.warn('Aviso: Falha ao carregar dados do MongoDB Atlas:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Inicialização ao arrancar a aplicação
  useEffect(() => {
    let isMounted = true

    async function init() {
      await checkBackendHealth()
      if (isMounted) {
        await loadAll()
      }
    }

    init()

    const timer = setTimeout(() => {
      if (isMounted) setLoading(false)
    }, 2500)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [loadAll])

  // Guardar nova recolha ou actualizar registo existente no MongoDB Atlas
  const save = useCallback(
    async (store, record) => {
      try {
        const saved = await persistModuleRecord(store, record)
        await loadAll()
        showToast('Registo guardado com sucesso no MongoDB Atlas.')
        return saved
      } catch (e) {
        console.error('Erro ao persistir no MongoDB Atlas:', e)
        showToast(`Erro ao gravar registo: ${e.message}`, 'warning')
        throw e
      }
    },
    [loadAll, showToast]
  )

  // Eliminar registo do MongoDB Atlas
  const remove = useCallback(
    async (store, id) => {
      try {
        await removeModuleRecord(store, id)
        await loadAll()
        showToast('Registo removido com sucesso.', 'warning')
      } catch (e) {
        console.error('Erro ao eliminar no MongoDB Atlas:', e)
        showToast(`Erro ao eliminar registo: ${e.message}`, 'warning')
      }
    },
    [loadAll, showToast]
  )

  // Limpar registos locais se solicitado
  const clearAll = useCallback(async () => {
    try {
      await Promise.all([
        clearStore(STORES.strategic),
        clearStore(STORES.criminal),
        clearStore(STORES.operational),
        clearStore(STORES.digital),
      ])
    } catch (e) {
      console.warn('Erro ao limpar armazém local:', e)
    }
    setStrategic([])
    setCriminal([])
    setOperational([])
    setDigital([])
    showToast('Base local reiniciada.', 'warning')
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
        loadAll,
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
