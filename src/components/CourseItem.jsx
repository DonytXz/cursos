import React, { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, ExternalLink, CheckCircle2, Circle, Trash2, Pencil, Clock } from 'lucide-react'

const PRIORITY_CONFIG = {
  High:   { label: 'High',   color: 'oklch(65% 0.25 15)',  bg: 'oklch(65% 0.25 15 / 0.12)'  },
  Medium: { label: 'Med',    color: 'oklch(75% 0.2 65)',   bg: 'oklch(75% 0.2 65 / 0.12)'   },
  Low:    { label: 'Low',    color: 'oklch(65% 0.2 200)',  bg: 'oklch(65% 0.2 200 / 0.12)'  },
}

export default function CourseItem({ course, syllabusId, onToggle, onDelete, onEdit }) {
  const [hovered, setHovered] = useState(false)
  const priority = PRIORITY_CONFIG[course.priority] ?? PRIORITY_CONFIG.Medium

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: course.id,
  })


  const combinedStyle = {
    transform: `${CSS.Transform.toString(transform) ?? ''} ${hovered && !isDragging ? 'translateY(-1px)' : ''}`,
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
    background: hovered ? 'oklch(22% 0.035 265)' : 'oklch(18% 0.03 265 / 0.7)',
    border: '1px solid oklch(28% 0.03 265)',
    boxShadow: hovered && !isDragging ? '0 4px 20px oklch(5% 0.01 265 / 0.4)' : 'none',
  }

  return (
    <div
      ref={setNodeRef}
      style={combinedStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative rounded-xl transition-all duration-200"
    >
      <div className="flex items-center gap-3 p-3.5">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="flex-shrink-0 cursor-grab active:cursor-grabbing touch-none"
          style={{ color: 'oklch(40% 0.03 265)', padding: '2px' }}
          aria-label="Drag to reorder"
        >
          <GripVertical size={16} />
        </button>

        {/* Completion toggle */}
        <button
          id={`toggle-complete-${course.id}`}
          onClick={() => onToggle(syllabusId, course.id)}
          className="flex-shrink-0 transition-transform hover:scale-110 active:scale-95"
          aria-label={course.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {course.isCompleted ? (
            <CheckCircle2 size={20} style={{ color: 'oklch(70% 0.2 155)' }} />
          ) : (
            <Circle size={20} style={{ color: 'oklch(45% 0.03 265)' }} />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={course.url}
              target="_blank"
              rel="noopener noreferrer"
              id={`course-link-${course.id}`}
              className="text-sm font-medium hover:underline flex items-center gap-1.5 min-w-0 group/link"
              style={{
                color: course.isCompleted ? 'oklch(50% 0.03 265)' : 'oklch(88% 0.02 265)',
                textDecoration: course.isCompleted ? 'line-through' : 'none',
              }}
              title={course.url}
            >
              <span className="truncate">{course.title}</span>
              <ExternalLink size={12} className="flex-shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
            </a>

            {/* Priority badge */}
            <span
              className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ color: priority.color, background: priority.bg }}
            >
              {priority.label}
            </span>
          </div>

          {/* Meta row */}
          {course.duration && (
            <div className="flex items-center gap-1 mt-1">
              <Clock size={11} style={{ color: 'oklch(45% 0.03 265)' }} />
              <span className="text-xs" style={{ color: 'oklch(50% 0.03 265)' }}>
                {course.duration}
              </span>
            </div>
          )}
        </div>

        {/* Action buttons (edit + delete) */}
        <div
          className="flex items-center gap-1 flex-shrink-0 transition-all duration-150"
          style={{ opacity: hovered ? 1 : 0 }}
        >
          <button
            id={`edit-course-${course.id}`}
            onClick={() => onEdit(course)}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: 'oklch(55% 0.05 265)' }}
            aria-label="Edit course"
          >
            <Pencil size={14} />
          </button>
          <button
            id={`delete-course-${course.id}`}
            onClick={() => onDelete(syllabusId, course.id)}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: 'oklch(55% 0.2 15)' }}
            aria-label="Delete course"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
