import React from 'react'
import { BookOpen, Plus } from 'lucide-react'

export default function EmptyState({ type = 'syllabi', onAction }) {
  const config = {
    syllabi: {
      icon: <BookOpen size={48} strokeWidth={1.2} />,
      title: 'No learning paths yet',
      subtitle: 'Create your first syllabus to start organizing your LinkedIn Learning journey.',
      action: 'Create Syllabus',
    },
    courses: {
      icon: <BookOpen size={48} strokeWidth={1.2} />,
      title: 'No courses added',
      subtitle: 'Add your first LinkedIn Learning course to get started.',
      action: 'Add Course',
    },
  }

  const { icon, title, subtitle, action } = config[type] ?? config.syllabi

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-64 gap-5 text-center px-6 animate-fade-in">
      <div
        className="p-5 rounded-2xl"
        style={{
          color: 'oklch(55% 0.25 265)',
          background: 'oklch(18% 0.03 265 / 0.5)',
          border: '1px solid oklch(55% 0.25 265 / 0.2)',
        }}
      >
        {icon}
      </div>
      <div className="space-y-1.5">
        <h3 className="text-lg font-semibold" style={{ color: 'oklch(90% 0.02 265)', fontFamily: 'var(--font-display)' }}>
          {title}
        </h3>
        <p className="text-sm max-w-xs" style={{ color: 'oklch(60% 0.02 265)' }}>
          {subtitle}
        </p>
      </div>
      {onAction && (
        <button
          id="empty-state-action-btn"
          onClick={onAction}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
            color: '#fff',
            boxShadow: '0 4px 20px oklch(55% 0.25 265 / 0.35)',
          }}
        >
          <Plus size={16} />
          {action}
        </button>
      )}
    </div>
  )
}
