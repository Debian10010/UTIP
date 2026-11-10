import React, { useState } from 'react'
import { ThemeProvider, useTheme } from './hooks/useTheme'
import { DataProvider, useData } from './hooks/useData'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoginView from './components/auth/LoginView'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import NationalDashboard from './components/dashboard/NationalDashboard'
import Module1Strategic from './components/modules/Module1Strategic'
import Module2Criminal from './components/modules/Module2Criminal'
import Module3Operational from './components/modules/Module3Operational'
import Module4Digital from './components/modules/Module4Digital'
import AllRecordsView from './components/records/AllRecordsView'
import MapsView from './components/maps/MapsView'
import ReportsView from './components/reports/ReportsView'
import GovernanceView from './components/governance/GovernanceView'
import AlertsView from './components/alerts/AlertsView'
import UsersView from './components/users/UsersView'
import RecordModal from './components/common/RecordModal'
import { exportNationalPDF } from './services/exportService'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

function AppContent() {
  const { isAuthenticated } = useAuth()
  const { theme, isDark, isLight } = useTheme()
  const {
    strategic,
    criminal,
    operational,
    digital,
    allRecords,
    loading,
    toast,
    save,
    remove,
    resetDemo,
    clearAll,
  } = useData()

  const [currentPage, setCurrentPage] = useState('national')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  // Modal de CriaÃ§Ã£o / EdiÃ§Ã£o
  const [modalState, setModalState] = useState({
    isOpen: false,
    module: 'strategic',
    initialData: null,
  })

  // Se nÃ£o estiver autenticado, exibe o ecrÃ£ de login
  if (!isAuthenticated) {
    return <LoginView />
  }

  const openRecordModal = (module = 'strategic', initialData = null) => {
    setModalState({ isOpen: true, module, initialData })
  }

  const closeRecordModal = () => {
    setModalState({ isOpen: false, module: 'strategic', initialData: null })
  }

  const handleSaveRecord = async (formData) => {
    await save(modalState.module, formData)
  }

  const handleDeleteRecord = async (module, id) => {
    await remove(module, id)
  }

  const handleUpdateStatus = async (module, id, newStatus) => {
    let currentRecord = null
    if (module === 'strategic') currentRecord = strategic.find((r) => r.id === id)
    else if (module === 'criminal') currentRecord = criminal.find((r) => r.id === id)
    else if (module === 'operational') currentRecord = operational.find((r) => r.id === id)
    else if (module === 'digital') currentRecord = digital.find((r) => r.id === id)

    if (currentRecord) {
      await save(module, { ...currentRecord, status: newStatus })
    }
  }

  const allData = { strategic, criminal, operational, digital }

  // TÃ­tulo da pÃ¡gina activa
  const pageTitles = {
    national: 'Dashboard Nacional',
    strategic: 'MÃ³dulo 1 â€” InteligÃªncia EstratÃ©gica',
    criminal: 'MÃ³dulo 2 â€” InteligÃªncia Criminal',
    operational: 'MÃ³dulo 3 â€” InteligÃªncia Operacional e Territorial',
    digital: 'MÃ³dulo 4 â€” InteligÃªncia Digital, Dados e IA',
    records: 'Centro de Registos Integrados',
    alerts: 'Alertas e NotificaÃ§Ãµes de SeguranÃ§a',
    maps: 'Mapa de MoÃ§ambique & GeorreferÃªncia',
    reports: 'RelatÃ³rios Integrados',
    users: 'GestÃ£o de Utilizadores & Perfis',
    settings: 'ConfiguraÃ§Ãµes do Sistema',
    governance: 'ConfiguraÃ§Ãµes & GovernaÃ§Ã£o de Dados',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#163A5F] flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-[#C6A45C] border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-sm font-bold tracking-wider uppercase text-[#C6A45C]">
          Inicializando Sistema UTIP...
        </div>
        <div className="text-xs text-slate-300 mt-1">Carregando persistÃªncia IndexedDB</div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-150 ${isDark ? 'bg-[#040d1a] text-slate-100' : 'bg-[#f1f5f9] text-slate-800'}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold text-white bg-slate-900 border border-slate-700 animate-slide-in">
          {toast.type === 'warning' ? (
            <AlertCircle size={16} className="text-amber-400" />
          ) : toast.type === 'info' ? (
            <Info size={16} className="text-blue-400" />
          ) : (
            <CheckCircle2 size={16} className="text-emerald-400" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Main Layout Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onOpenRecordModal={openRecordModal}
          recordCounts={{
            strategic: strategic.length,
            criminal: criminal.length,
            operational: operational.length,
            digital: digital.length,
            total: allRecords.length,
            pending: allRecords.filter((r) => r.status !== 'Validado').length,
          }}
        />

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
          {/* Top Navbar */}
          <Navbar
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            currentPage={currentPage}
            onNavigate={setCurrentPage}
            globalSearch={globalSearch}
            setGlobalSearch={setGlobalSearch}
            activePageTitle={pageTitles[currentPage] || 'UTIP'}
          />

          {/* Page Body */}
          <main className="flex-1 p-3 md:p-6 max-w-7xl w-full mx-auto space-y-4">
            {currentPage === 'national' && (
              <NationalDashboard
                data={allData}
                onNavigate={setCurrentPage}
                onOpenRecordModal={openRecordModal}
                onExportReport={() => exportNationalPDF(allData, '2026-09')}
              />
            )}

            {currentPage === 'strategic' && (
              <Module1Strategic
                records={strategic}
                onOpenModal={openRecordModal}
                onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                onDeleteRecord={handleDeleteRecord}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {currentPage === 'criminal' && (
              <Module2Criminal
                records={criminal}
                onOpenModal={openRecordModal}
                onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                onDeleteRecord={handleDeleteRecord}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {currentPage === 'operational' && (
              <Module3Operational
                records={operational}
                onOpenModal={openRecordModal}
                onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                onDeleteRecord={handleDeleteRecord}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {currentPage === 'digital' && (
              <Module4Digital
                records={digital}
                allData={allData}
                onOpenModal={openRecordModal}
                onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                onDeleteRecord={handleDeleteRecord}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {currentPage === 'records' && (
              <AllRecordsView
                allData={allData}
                onOpenModal={openRecordModal}
                onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                onDeleteRecord={handleDeleteRecord}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {currentPage === 'alerts' && <AlertsView />}

            {currentPage === 'maps' && <MapsView allData={allData} />}

            {currentPage === 'reports' && <ReportsView allData={allData} />}

            {currentPage === 'users' && <UsersView />}

            {(currentPage === 'governance' || currentPage === 'settings') && (
              <GovernanceView onResetDemo={resetDemo} onClearAll={clearAll} />
            )}
          </main>

          {/* Institutional Footer */}
          <footer className="bg-white border-t border-slate-200 py-3 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <span className="font-bold text-[#163A5F]">UTIP</span>
              <span>Â·</span>
              <span>Unidade TÃ©cnica de InteligÃªncia Policial â€” PolÃ­cia da RepÃºblica de MoÃ§ambique</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>IndexedDB Persistente Local</span>
              <span>Â·</span>
              <span>DADOS SIMULADOS</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Reusable Record Modal */}
      <RecordModal
        isOpen={modalState.isOpen}
        onClose={closeRecordModal}
        module={modalState.module}
        initialData={modalState.initialData}
        onSave={handleSaveRecord}
      />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>`r`n      <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>`r`n    </ThemeProvider>
  )
}


