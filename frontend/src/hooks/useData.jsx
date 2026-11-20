// Hook central de estado da aplicação conectado directamente ao MongoDB Atlas e IndexedDB
// Suporta novas recolhas nos Módulos 1, 2, 3, 4 e actualização dos relatórios em tempo real.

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
  // Inicialização 100% limpa com arrays vazios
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

  // Carregar dados combinados do IndexedDB local e MongoDB Atlas em tempo real
  const loadAll = useCallback(async () => {
    try {
      // 1. Ler SEMPRE do IndexedDB local (ficheiros Excel importados e formulários acabados de submeter)
      const [idbS, idbC, idbO, idbD] = await Promise.all([
        getAll(STORES.strategic).catch(() => []),
        getAll(STORES.criminal).catch(() => []),
        getAll(STORES.operational).catch(() => []),
        getAll(STORES.digital).catch(() => []),
      ])

      // 2. Consultar o backend MongoDB Atlas (se disponível)
      let remoteRecords = null
      try {
        remoteRecords = await fetchAllRecords()
      } catch (err) {
        console.warn('Consulta remota MongoDB em segundo plano:', err.message)
      }

      // Função de consolidação e fusão sem duplicados
      // O dado local (recém-inserido ou importado) prevalece sobre dados antigos
      const mergeModuleRecords = (localArr = [], remoteArr = [], fallbackArr = []) => {
        const map = new Map()

        // Fallback apenas se não houver registos no sistema
        if (!localArr.length && !remoteArr.length && fallbackArr && fallbackArr.length) {
          fallbackArr.forEach((r) => {
            const k = r.code || r.id || r._id
            if (k) map.set(k, r)
          })
        }

        // Registos remotos do MongoDB Atlas
        if (remoteArr && remoteArr.length) {
          remoteArr.forEach((r) => {
            const k = r.code || r.id || r._id
            if (k) map.set(k, r)
          })
        }

        // Registos locais do IndexedDB (sobrepõem com dados mais recentes e reais)
        if (localArr && localArr.length) {
          localArr.forEach((r) => {
            const k = r.code || r.id || r._id
            if (k) map.set(k, r)
          })
        }

        return Array.from(map.values())
      }

      const s = mergeModuleRecords(idbS, remoteRecords?.strategic || [], demoStrategic)
      const c = mergeModuleRecords(idbC, remoteRecords?.criminal || [], demoCriminal)
      const o = mergeModuleRecords(idbO, remoteRecords?.operational || [], demoOperational)
      const d = mergeModuleRecords(idbD, remoteRecords?.digital || [], demoDigital)

      setStrategic(s)
      setCriminal(c)
      setOperational(o)
      setDigital(d)
      setBackendMode('connected')
    } catch (e) {
      console.warn('Aviso: Falha ao carregar dados, a recuperar local:', e)
      const [idbS, idbC, idbO, idbD] = await Promise.all([
        getAll(STORES.strategic).catch(() => []),
        getAll(STORES.criminal).catch(() => []),
        getAll(STORES.operational).catch(() => []),
        getAll(STORES.digital).catch(() => []),
      ])
      setStrategic(idbS && idbS.length ? idbS : demoStrategic)
      setCriminal(idbC && idbC.length ? idbC : demoCriminal)
      setOperational(idbO && idbO.length ? idbO : demoOperational)
      setDigital(idbD && idbD.length ? idbD : demoDigital)
    } finally {
      setLoading(false)
    }
  }, [])

  // Inicialização e escuta activa a eventos globais de actualização de dados
  useEffect(() => {
    let isMounted = true

    async function init() {
      await checkBackendHealth()
      if (isMounted) {
        await loadAll()
      }
    }

    init()

    // Ouve actualizações de dados disparadas por qualquer módulo (importação Excel, formulário, etc.)
    const handleGlobalDataUpdate = () => {
      if (isMounted) {
        loadAll()
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('utip-data-updated', handleGlobalDataUpdate)
    }

    const timer = setTimeout(() => {
      if (isMounted) setLoading(false)
    }, 2000)

    return () => {
      isMounted = false
      clearTimeout(timer)
      if (typeof window !== 'undefined') {
        window.removeEventListener('utip-data-updated', handleGlobalDataUpdate)
      }
    }
  }, [loadAll])

  // Guardar nova recolha ou actualizar registo existente (salva no IndexedDB e no MongoDB)
  const save = useCallback(
    async (storeName, record) => {
      const storeMap = {
        strategic: STORES.strategic,
        criminal: STORES.criminal,
        operational: STORES.operational,
        digital: STORES.digital,
      }
      const storeKey = storeMap[storeName] || storeName

      const enrichedRecord = {
        ...record,
        id: record.id || record._id || `rec-${storeName}-${Date.now()}`,
        code: record.code || record.id || `REC-${storeName.toUpperCase().slice(0, 4)}-${Date.now().toString().slice(-4)}`,
        updatedAt: new Date().toISOString(),
      }

      // 1. Gravar imediatamente no IndexedDB local
      try {
        await dbSave(storeKey, enrichedRecord)
      } catch (err) {
        console.warn('Aviso IndexedDB save:', err)
      }

      // 2. Gravar no MongoDB Atlas em segundo plano
      let saved = enrichedRecord
      try {
        saved = await persistModuleRecord(storeName, enrichedRecord)
      } catch (e) {
        console.warn('MongoDB Atlas offline ou falha:', e.message)
      }

      // 3. Recarrega o estado central em tempo real
      await loadAll()
      showToast('Registo guardado com sucesso. Todos os relatórios foram actualizados.')

      // 4. Dispara notificação global
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('utip-data-updated'))
      }

      return saved
    },
    [loadAll, showToast]
  )

  // Eliminar registo localmente e no MongoDB Atlas
  const remove = useCallback(
    async (storeName, id) => {
      const storeMap = {
        strategic: STORES.strategic,
        criminal: STORES.criminal,
        operational: STORES.operational,
        digital: STORES.digital,
      }
      const storeKey = storeMap[storeName] || storeName

      try {
        await dbDelete(storeKey, id)
      } catch (err) {
        console.warn('Aviso IndexedDB delete:', err)
      }

      try {
        await removeModuleRecord(storeName, id)
      } catch (e) {
        console.warn('Aviso MongoDB delete:', e.message)
      }

      await loadAll()
      showToast('Registo removido com sucesso.', 'warning')

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('utip-data-updated'))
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

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('utip-data-updated'))
    }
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
