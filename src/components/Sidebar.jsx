import React, { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, BookMarked, ChevronRight, GraduationCap, Cloud, GripVertical } from 'lucide-react'
import useSyllabusStore from '../store/useSyllabusStore'
import ProgressBar from './ProgressBar'

function SortableSyllabusItem({ syllabus, isActive, onSelect, progress }) {
  const [hovered, setHovered] = useState(false)
  const { completed, total, pct } = progress

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: syllabus.id,
  })

  const combinedStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
    background: isActive
      ? 'oklch(55% 0.25 265 / 0.15)'
      : hovered
      ? 'oklch(18% 0.03 265)'
      : 'transparent',
    border: isActive
      ? '1px solid oklch(55% 0.25 265 / 0.3)'
      : '1px solid transparent',
  }

  return (
    <div
      ref={setNodeRef}
      style={combinedStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative rounded-xl px-2.5 py-2.5 transition-all duration-150 flex items-center gap-1.5"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="flex-shrink-0 cursor-grab active:cursor-grabbing touch-none p-1 rounded transition-opacity"
        style={{
          color: hovered ? 'oklch(60% 0.03 265)' : 'oklch(35% 0.03 265)',
          opacity: hovered || isDragging ? 1 : 0.4,
        }}
        aria-label="Drag to reorder learning path"
      >
        <GripVertical size={14} />
      </button>

      {/* Main syllabus card clickable area */}
      <button
        id={`sidebar-syllabus-${syllabus.id}`}
        onClick={() => onSelect(syllabus.id)}
        className="flex-1 text-left min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-sm font-medium truncate"
            style={{ color: isActive ? 'oklch(75% 0.2 265)' : 'oklch(78% 0.02 265)' }}
          >
            {syllabus.title}
          </span>
          <ChevronRight
            size={14}
            className="flex-shrink-0 transition-transform group-hover:translate-x-0.5"
            style={{ color: isActive ? 'oklch(65% 0.2 265)' : 'oklch(40% 0.03 265)' }}
          />
        </div>

        {syllabus.category && (
          <p className="text-xs mt-0.5 truncate" style={{ color: 'oklch(45% 0.03 265)' }}>
            {syllabus.category}
          </p>
        )}

        {/* Mini progress */}
        {total > 0 && (
          <div className="mt-2">
            <ProgressBar
              completed={completed}
              total={total}
              pct={pct}
              size="sm"
              showLabel={false}
            />
            <p className="text-xs mt-1 tabular-nums" style={{ color: 'oklch(45% 0.03 265)' }}>
              {completed}/{total} complete
            </p>
          </div>
        )}
        {total === 0 && (
          <p className="text-xs mt-1" style={{ color: 'oklch(38% 0.03 265)' }}>
            No courses yet
          </p>
        )}
      </button>
    </div>
  )
}

export default function Sidebar({ onNewSyllabus, onOpenSyncModal, isMobileOpen, onMobileClose }) {
  const { syllabi, selectedSyllabusId, selectSyllabus, reorderSyllabi, getProgress, githubToken, syncStatus } =
    useSyllabusStore()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const handleSelect = (id) => {
    selectSyllabus(id)
    onMobileClose?.()
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = syllabi.findIndex((s) => s.id === active.id)
    const newIndex = syllabi.findIndex((s) => s.id === over.id)
    reorderSyllabi(arrayMove(syllabi, oldIndex, newIndex))
  }

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden modal-backdrop"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        id="sidebar"
        className={[
          'fixed md:relative z-40 md:z-auto',
          'flex flex-col h-full w-72 flex-shrink-0',
          'transition-transform duration-300 ease-out',
          'md:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        style={{
          background: 'oklch(12% 0.022 265)',
          borderRight: '1px solid oklch(20% 0.025 265)',
        }}
      >
        {/* Brand header */}
        <div
          className="flex items-center justify-between px-5 py-5 flex-shrink-0"
          style={{ borderBottom: '1px solid oklch(20% 0.025 265)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="p-2 rounded-xl flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
                boxShadow: '0 4px 12px oklch(55% 0.25 265 / 0.35)',
              }}
            >
              <GraduationCap size={18} strokeWidth={2} style={{ color: '#fff' }} />
            </div>
            <div className="min-w-0">
              <h1
                className="text-sm font-bold leading-tight"
                style={{ color: 'oklch(95% 0.01 265)', fontFamily: 'var(--font-display)' }}
              >
                LearnTrack
              </h1>
              <p className="text-xs" style={{ color: 'oklch(50% 0.03 265)' }}>
                LinkedIn Learning
              </p>
            </div>
          </div>

          <button
            id="open-sync-modal-btn"
            onClick={onOpenSyncModal}
            className="p-2 rounded-xl transition-all duration-150 hover:bg-white/5 relative"
            style={{
              color: githubToken ? 'oklch(70% 0.2 155)' : 'oklch(55% 0.05 265)',
            }}
            title={githubToken ? 'Cloud Sync active — Manage settings & backups' : 'Setup Cloud Sync & Backups'}
          >
            <Cloud size={18} />
            {githubToken && (
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full"
                style={{
                  background:
                    syncStatus === 'synced'
                      ? 'oklch(70% 0.2 155)'
                      : syncStatus === 'syncing'
                      ? 'oklch(75% 0.2 65)'
                      : 'oklch(65% 0.25 15)',
                }}
              />
            )}
          </button>
        </div>

        {/* New syllabus button */}
        <div className="px-4 pt-4 pb-2 flex-shrink-0">
          <button
            id="new-syllabus-btn"
            onClick={onNewSyllabus}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
              boxShadow: '0 2px 12px oklch(55% 0.25 265 / 0.3)',
            }}
          >
            <Plus size={16} />
            New Syllabus
          </button>
        </div>

        {/* Syllabus list with Drag-and-Drop */}
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {syllabi.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3 text-center px-4">
              <BookMarked size={32} strokeWidth={1.2} style={{ color: 'oklch(35% 0.03 265)' }} />
              <p className="text-xs" style={{ color: 'oklch(45% 0.03 265)' }}>
                No syllabi yet. Create your first one!
              </p>
            </div>
          ) : (
            <nav className="space-y-1 pt-1">
              <p
                className="text-xs font-semibold uppercase tracking-wider px-2 pb-1 pt-1"
                style={{ color: 'oklch(40% 0.03 265)' }}
              >
                Learning Paths
              </p>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={syllabi.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-1">
                    {syllabi.map((s) => (
                      <SortableSyllabusItem
                        key={s.id}
                        syllabus={s}
                        isActive={s.id === selectedSyllabusId}
                        onSelect={handleSelect}
                        progress={getProgress(s.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </nav>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-4 py-3 flex-shrink-0 flex items-center justify-between"
          style={{ borderTop: '1px solid oklch(18% 0.025 265)' }}
        >
          <p className="text-xs" style={{ color: 'oklch(40% 0.025 265)' }}>
            {syllabi.length} {syllabi.length === 1 ? 'syllabus' : 'syllabi'}
          </p>
          <button
            onClick={onOpenSyncModal}
            className="text-xs flex items-center gap-1 font-medium transition-colors hover:underline"
            style={{ color: githubToken ? 'oklch(70% 0.2 155)' : 'oklch(60% 0.05 265)' }}
          >
            <Cloud size={12} />
            {githubToken ? 'Gist Synced' : 'Sync & Backup'}
          </button>
        </div>
      </aside>
    </>
  )
}
