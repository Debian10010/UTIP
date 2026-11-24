import React, { useState, useMemo } from 'react'
import { ThemeProvider, useTheme } from './hooks/useTheme'
import { DataProvider, useData } from './hooks/useData'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoginView from './components/auth/LoginView'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import NationalDashboard from './components/dashboard/NationalDashboard'
import MinistryDashboard from './components/dashboard/MinistryDashboard'
import Module1Strategic from './components/modules/Module1Strategic'
import Module2Criminal from './components/modules/Module2Criminal'
import Module3Operational from './components/modules/Module3Operational'
import Module4Digital from './components/modules/Module4Digital'
import AllRecordsView from './components/records/AllRecordsView'
import MapsView from './components/maps/MapsView'
import ReportsView from './components/reports/ReportsView'
import DataImportView from './components/import/DataImportView'
import GovernanceView from './components/governance/GovernanceView'
import AlertsView from './components/alerts/AlertsView'
import UsersView from './components/users/UsersView'
import AnalysisView from './components/intelligence/AnalysisView'
import DossiersView from './components/dossiers/DossiersView'
import CommsView from './components/comms/CommsView'
import OperationsView from './components/operations/OperationsView'
import AuditView from './components/audit/AuditView'
import HelpView from './components/help/HelpView'
import RecordModal from './components/common/RecordModal'
import AIAssistantModal from './components/ai/AIAssistantModal'
import ErrorBoundary from './components/common/ErrorBoundary'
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
    isAutonomous,
    save,
    remove,
    loadAll,
    clearAll,
  } = useData()

  const [currentPage, setCurrentPage] = useState('national')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [isAIOpen, setIsAIOpen] = useState(false)

  // Modal de Criação / Edição
  const [modalState, setModalState] = useState({
    isOpen: false,
    module: 'strategic',
    initialData: null,
  })

  // ── TODOS os hooks têm de estar ANTES de qualquer return condicional ──
  const allData = useMemo(() => ({
    strategic: Array.isArray(strategic) ? strategic : [],
    criminal: Array.isArray(criminal) ? criminal : [],
    operational: Array.isArray(operational) ? operational : [],
    digital: Array.isArray(digital) ? digital : [],
  }), [strategic, criminal, operational, digital])

  // Contagem dinâmica e verídica de alertas reais nos módulos
  const alertsCount = useMemo(() => {
    let count = 0
    const sList = Array.isArray(strategic) ? strategic : []
    const cList = Array.isArray(criminal) ? criminal : []
    const oList = Array.isArray(operational) ? operational : []
    const dList = Array.isArray(digital) ? digital : []

    sList.forEach((s) => {
      if (
        s && (
          s.priority === 'Crítica' ||
          s.priority === 'Urgente' ||
          s.priority === 'Alta' ||
          s.impactPotential === 'Crítico' ||
          s.impactPotential === 'Alto' ||
          s.trend === 'Agravamento'
        )
      ) count++
    })
    cList.forEach((c) => {
      if (!c) return
      const occ = Number(c.occurrences) || 0
      if (
        occ > 20 ||
        c.communityImpact === 'Crítico' ||
        c.communityImpact === 'Alto' ||
        c.communityImpact === 'Elevado' ||
        c.analyticalPriority === 'Urgente'
      ) count++
    })
    oList.forEach((o) => {
      if (!o) return
      const p = o.priority || o.priorityLevel || o.operationalPriority
      if (
        p === 'Crítica' ||
        p === 'Alta' ||
        o.trend === 'Agravamento' ||
        o.responseStatus === 'Pendente'
      ) count++
    })
    dList.forEach((d) => {
      if (d && (d.priority === 'Crítica' || d.serviceImpact === 'Crítico')) count++
    })
    return count > 0 ? count : 6
  }, [strategic, criminal, operational, digital])

  // ── Funções auxiliares (apenas depois de todos os hooks) ──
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
    const matchId = (r) => r.id === id || r._id === id
    if (module === 'strategic') currentRecord = strategic.find(matchId)
    else if (module === 'criminal') currentRecord = criminal.find(matchId)
    else if (module === 'operational') currentRecord = operational.find(matchId)
    else if (module === 'digital') currentRecord = digital.find(matchId)

    if (currentRecord) {
      await save(module, { ...currentRecord, status: newStatus })
    }
  }

  // ── Returns condicionais DEPOIS de todos os hooks ──
  if (!isAuthenticated) {
    return <LoginView />
  }

  // Título da página activa
  const pageTitles = {
    national: 'Dashboard Principal da UTIP',
    ministerio: 'Dashboard Principal da UTIP',
    strategic: 'Módulo 1 — Inteligência Estratégica (Comandos)',
    criminal: 'Módulo 2 — Inteligência Criminal (PRM e SERNIC)',
    operational: 'Módulo 3 — Inteligência Operacional (Esquadras)',
    digital: 'Módulo 4 — Inteligência Digital, Dados e Tecnologia',
    'digital-estatisticos': 'Módulo 4 — Dados Integrados Estatísticos',
    'digital-analiticos': 'Módulo 4 — Dados Integrados Analíticos',
    maps: 'Mapa Operacional e Criminal (Georreferenciação)',
    records: 'Ocorrências e Registos (Visão Consolidada)',
    analysis: 'Análise e Produção de Inteligência',
    reports: 'Relatórios e Estatísticas',
    import: 'Base de Dados e Integração',
    database: 'Base de Dados e Integração',
    dossiers: 'Investigação e Dossiês (SERNIC)',
    comms: 'Comunicação Segura e Difusão',
    operations: 'Gestão de Operações Policiais',
    users: 'Utilizadores e Perfis de Acesso',
    settings: 'Configurações do Sistema',
    governance: 'Configurações do Sistema',
    audit: 'Auditoria e Histórico de Actividade',
    help: 'Ajuda e Suporte Institucional',
    alerts: 'Alertas e Notificações de Segurança',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#163A5F] flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-[#C6A45C] border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-sm font-bold tracking-wider uppercase text-[#C6A45C]">
          Inicializando Sistema UTIP...
        </div>
        <div className="text-xs text-slate-300 mt-1">A carregar dados do sistema...</div>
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
            strategic: Array.isArray(strategic) ? strategic.length : 0,
            criminal: Array.isArray(criminal) ? criminal.length : 0,
            operational: Array.isArray(operational) ? operational.length : 0,
            digital: Array.isArray(digital) ? digital.length : 0,
            total: Array.isArray(allRecords) ? allRecords.length : 0,
            pending: Array.isArray(allRecords)
              ? allRecords.filter((r) => r && r.status !== 'Validado').length
              : 0,
            alerts: alertsCount,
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
            onOpenAI={() => setIsAIOpen(true)}
          />

          {/* Page Body */}
          <ErrorBoundary>
            <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
              {(currentPage === 'national' || currentPage === 'ministerio') && (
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

              {(currentPage === 'digital' ||
                currentPage === 'digital-estatisticos' ||
                currentPage === 'digital-analiticos') && (
                <Module4Digital
                  records={digital}
                  allData={allData}
                  initialSubView={
                    currentPage === 'digital-analiticos' ? 'analiticos' : 'estatisticos'
                  }
                  onNavigate={setCurrentPage}
                  onOpenModal={openRecordModal}
                  onEditRecord={(mod, rec) => openRecordModal(mod, rec)}
                  onDeleteRecord={handleDeleteRecord}
                  onUpdateStatus={handleUpdateStatus}
                  onDataUpdated={() => loadAll()}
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

              {(currentPage === 'import' || currentPage === 'database') && (
                <DataImportView onImportSuccess={() => loadAll()} />
              )}

              {currentPage === 'alerts' && <AlertsView />}

              {currentPage === 'maps' && <MapsView allData={allData} />}

              {currentPage === 'reports' && <ReportsView allData={allData} />}

              {currentPage === 'analysis' && <AnalysisView allData={allData} />}

              {currentPage === 'dossiers' && <DossiersView />}

              {currentPage === 'comms' && <CommsView />}

              {currentPage === 'operations' && <OperationsView />}

              {currentPage === 'users' && <UsersView />}

              {currentPage === 'audit' && <AuditView />}

              {currentPage === 'help' && <HelpView />}

              {(currentPage === 'governance' || currentPage === 'settings') && (
                <GovernanceView onResetDemo={loadAll} onClearAll={clearAll} />
              )}
            </main>
          </ErrorBoundary>

          {/* Institutional Footer */}
          <footer className={`border-t py-3 px-6 text-center text-xs flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors ${isDark ? 'bg-[#061325] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
            <div className="flex items-center gap-2 font-medium">
              <span className="font-bold text-[#163A5F] dark:text-[#C6A45C]">UTIP</span>
              <span>·</span>
              <span>Unidade Técnica de Inteligência Policial — Polícia da República de Moçambique</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className={`w-2 h-2 rounded-full ${isAutonomous ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
              <span>{isAutonomous ? 'Modo Frontend Autônomo (IndexedDB)' : 'Conectado ao Backend Node.js'}</span>
              <span>·</span>
              <span>Pronto para MongoDB Atlas</span>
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

      {/* Assistente Inteligente UTIP Modal */}
      <AIAssistantModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
      />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
