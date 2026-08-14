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
} from '@dnd-kit/sortable'
import { Plus, Pencil, Trash2, BookOpen, Tag, Calendar } from 'lucide-react'
import useSyllabusStore from '../store/useSyllabusStore'
import CourseItem from './CourseItem'
import CourseForm from './CourseForm'
import ProgressBar from './ProgressBar'
import EmptyState from './EmptyState'

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export default function CourseList({ syllabus, onEditSyllabus, onDeleteSyllabus }) {
  const { addCourse, updateCourse, deleteCourse, toggleComplete, reorderCourses, getProgress } =
    useSyllabusStore()

  const [courseFormOpen, setCourseFormOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const progress = getProgress(syllabus.id)

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = syllabus.courses.findIndex((c) => c.id === active.id)
    const newIndex = syllabus.courses.findIndex((c) => c.id === over.id)
    reorderCourses(syllabus.id, arrayMove(syllabus.courses, oldIndex, newIndex))
  }

  const handleSaveCourse = (data) => {
    if (editingCourse) {
      updateCourse(syllabus.id, editingCourse.id, data)
    } else {
      addCourse(syllabus.id, data)
    }
    setEditingCourse(null)
  }

  const openEditCourse = (course) => {
    setEditingCourse(course)
    setCourseFormOpen(true)
  }

  const handleDeleteSyllabus = () => {
    if (deleteConfirm) {
      onDeleteSyllabus(syllabus.id)
    } else {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
    }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden animate-slide-in">
      {/* Header */}
      <div
        className="flex-shrink-0 p-6 pb-4"
        style={{ borderBottom: '1px solid oklch(22% 0.03 265)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {syllabus.category && (
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1"
                  style={{
                    background: 'oklch(55% 0.25 265 / 0.15)',
                    color: 'oklch(70% 0.2 265)',
                    border: '1px solid oklch(55% 0.25 265 / 0.25)',
                  }}
                >
                  <Tag size={10} />
                  {syllabus.category}
                </span>
              )}
              {(syllabus.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: 'oklch(24% 0.03 265)',
                    color: 'oklch(60% 0.03 265)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
            <h1
              className="text-2xl font-bold leading-tight truncate"
              style={{ color: 'oklch(95% 0.01 265)', fontFamily: 'var(--font-display)' }}
            >
              {syllabus.title}
            </h1>
            {syllabus.description && (
              <p className="mt-1 text-sm" style={{ color: 'oklch(60% 0.03 265)' }}>
                {syllabus.description}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-2">
              <Calendar size={12} style={{ color: 'oklch(45% 0.03 265)' }} />
              <span className="text-xs" style={{ color: 'oklch(45% 0.03 265)' }}>
                Created {formatDate(syllabus.createdAt)}
              </span>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              id="edit-syllabus-btn"
              onClick={() => onEditSyllabus(syllabus)}
              className="p-2 rounded-xl transition-colors hover:bg-white/5"
              style={{ color: 'oklch(55% 0.05 265)' }}
              title="Edit syllabus"
            >
              <Pencil size={16} />
            </button>
            <button
              id="delete-syllabus-btn"
              onClick={handleDeleteSyllabus}
              className="p-2 rounded-xl transition-all hover:bg-white/5"
              style={{ color: deleteConfirm ? 'oklch(65% 0.25 15)' : 'oklch(55% 0.05 265)' }}
              title={deleteConfirm ? 'Click again to confirm delete' : 'Delete syllabus'}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {syllabus.courses.length > 0 && (
          <div className="mt-4">
            <ProgressBar {...progress} />
          </div>
        )}
      </div>

      {/* Course list */}
      <div className="flex-1 overflow-y-auto p-6 pt-4">
        {/* Add course button */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen size={15} style={{ color: 'oklch(55% 0.25 265)' }} />
            <span className="text-sm font-medium" style={{ color: 'oklch(65% 0.05 265)' }}>
              {syllabus.courses.length} {syllabus.courses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>
          <button
            id="add-course-btn"
            onClick={() => { setEditingCourse(null); setCourseFormOpen(true) }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
              boxShadow: '0 2px 12px oklch(55% 0.25 265 / 0.25)',
            }}
          >
            <Plus size={15} />
            Add Course
          </button>
        </div>

        {syllabus.courses.length === 0 ? (
          <EmptyState
            type="courses"
            onAction={() => { setEditingCourse(null); setCourseFormOpen(true) }}
          />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={syllabus.courses.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {syllabus.courses.map((course) => (
                  <CourseItem
                    key={course.id}
                    course={course}
                    syllabusId={syllabus.id}
                    onToggle={toggleComplete}
                    onDelete={deleteCourse}
                    onEdit={openEditCourse}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Course Form Modal */}
      {courseFormOpen && (
        <CourseForm
          initialData={editingCourse}
          onClose={() => { setCourseFormOpen(false); setEditingCourse(null) }}
          onSave={handleSaveCourse}
        />
      )}
    </div>
  )
}
