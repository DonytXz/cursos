import React, { useState } from 'react'
import { Menu, X, Cloud } from 'lucide-react'
import useSyllabusStore from './store/useSyllabusStore'
import Sidebar from './components/Sidebar'
import CourseList from './components/CourseList'
import SyllabusForm from './components/SyllabusForm'
import SyncModal from './components/SyncModal'
import EmptyState from './components/EmptyState'

export default function App() {
  const {
    syllabi,
    selectedSyllabusId,
    selectSyllabus,
    createSyllabus,
    updateSyllabus,
    deleteSyllabus,
    getSelectedSyllabus,
    githubToken,
  } = useSyllabusStore()

  const [syllabusFormOpen, setSyllabusFormOpen] = useState(false)
  const [syncModalOpen, setSyncModalOpen] = useState(false)
  const [editingSyllabus, setEditingSyllabus] = useState(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const selectedSyllabus = getSelectedSyllabus()

  const handleSaveSyllabus = (data) => {
    if (editingSyllabus) {
      updateSyllabus(editingSyllabus.id, data)
    } else {
      createSyllabus(data)
    }
    setEditingSyllabus(null)
  }

  const openNewSyllabus = () => {
    setEditingSyllabus(null)
    setSyllabusFormOpen(true)
    setMobileNavOpen(false)
  }

  const openEditSyllabus = (syllabus) => {
    setEditingSyllabus(syllabus)
    setSyllabusFormOpen(true)
  }

  const handleDeleteSyllabus = (id) => {
    deleteSyllabus(id)
  }

  return (
    <div className="flex h-full overflow-hidden" style={{ background: 'oklch(10% 0.02 265)' }}>
      {/* Sidebar */}
      <Sidebar
        onNewSyllabus={openNewSyllabus}
        onOpenSyncModal={() => setSyncModalOpen(true)}
        isMobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      {/* Main content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Mobile topbar */}
        <div
          className="flex md:hidden items-center justify-between px-4 py-3 flex-shrink-0"
          style={{
            background: 'oklch(12% 0.022 265)',
            borderBottom: '1px solid oklch(20% 0.025 265)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="p-2 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: 'oklch(70% 0.03 265)' }}
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span
              className="text-sm font-bold"
              style={{ color: 'oklch(85% 0.02 265)', fontFamily: 'var(--font-display)' }}
            >
              {selectedSyllabus?.title ?? 'LearnTrack'}
            </span>
          </div>

          <button
            onClick={() => setSyncModalOpen(true)}
            className="p-2 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: githubToken ? 'oklch(70% 0.2 155)' : 'oklch(60% 0.03 265)' }}
            title="Sync & Backup"
          >
            <Cloud size={18} />
          </button>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-hidden">
          {selectedSyllabus ? (
            <CourseList
              key={selectedSyllabus.id}
              syllabus={selectedSyllabus}
              onEditSyllabus={openEditSyllabus}
              onDeleteSyllabus={handleDeleteSyllabus}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <EmptyState type="syllabi" onAction={openNewSyllabus} />
            </div>
          )}
        </div>
      </main>

      {/* Syllabus Form Modal */}
      {syllabusFormOpen && (
        <SyllabusForm
          initialData={editingSyllabus}
          onClose={() => { setSyllabusFormOpen(false); setEditingSyllabus(null) }}
          onSave={handleSaveSyllabus}
        />
      )}

      {/* Sync & Backup Modal */}
      {syncModalOpen && (
        <SyncModal onClose={() => setSyncModalOpen(false)} />
      )}
    </div>
  )
}

