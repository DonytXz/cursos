import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'

const CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Full Stack',
  'Data Science',
  'Machine Learning',
  'Cloud & DevOps',
  'Cybersecurity',
  'Mobile Development',
  'Soft Skills',
  'Leadership',
  'Design & UX',
  'Architecture',
  'Other',
]

const defaultForm = { title: '', description: '', category: '', tags: '' }

export default function SyllabusForm({ onClose, onSave, initialData = null }) {
  const [form, setForm] = useState(defaultForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title ?? '',
        description: initialData.description ?? '',
        category: initialData.category ?? '',
        tags: (initialData.tags ?? []).join(', '),
      })
    }
  }, [initialData])

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Title is required.'
    return errs
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
    onClose()
  }

  const inputStyle = {
    background: 'oklch(18% 0.03 265)',
    border: '1px solid oklch(30% 0.03 265)',
    color: 'oklch(90% 0.01 265)',
    borderRadius: '10px',
    padding: '10px 14px',
    width: '100%',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s',
  }
  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: 'oklch(65% 0.06 265)',
    marginBottom: '6px',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 animate-scale-in"
        style={{
          background: 'oklch(14% 0.025 265)',
          border: '1px solid oklch(30% 0.03 265)',
          boxShadow: '0 25px 60px oklch(5% 0.01 265 / 0.8)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-xl font-bold"
            style={{ color: 'oklch(95% 0.01 265)', fontFamily: 'var(--font-display)' }}
          >
            {initialData ? 'Edit Syllabus' : 'New Syllabus'}
          </h2>
          <button
            id="syllabus-form-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: 'oklch(60% 0.03 265)' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label style={labelStyle} htmlFor="syllabus-title">
              Title <span style={{ color: 'oklch(65% 0.25 15)' }}>*</span>
            </label>
            <input
              id="syllabus-title"
              type="text"
              placeholder="e.g. Frontend Mastery"
              style={{
                ...inputStyle,
                ...(errors.title ? { borderColor: 'oklch(65% 0.25 15)' } : {}),
              }}
              value={form.title}
              onChange={(e) => { setForm((f) => ({ ...f, title: e.target.value })); setErrors({}) }}
            />
            {errors.title && (
              <p className="mt-1 text-xs" style={{ color: 'oklch(65% 0.25 15)' }}>{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle} htmlFor="syllabus-desc">Description</label>
            <textarea
              id="syllabus-desc"
              rows={3}
              placeholder="What is the goal of this learning path?"
              style={{ ...inputStyle, resize: 'none', lineHeight: '1.5' }}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* Category */}
          <div>
            <label style={labelStyle} htmlFor="syllabus-category">Category</label>
            <select
              id="syllabus-category"
              style={inputStyle}
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label style={labelStyle} htmlFor="syllabus-tags">Tags (comma separated)</label>
            <input
              id="syllabus-tags"
              type="text"
              placeholder="e.g. React, Hooks, Performance"
              style={inputStyle}
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              id="syllabus-form-cancel-btn"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
              style={{
                background: 'oklch(24% 0.03 265)',
                color: 'oklch(70% 0.03 265)',
                border: '1px solid oklch(30% 0.03 265)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="syllabus-form-save-btn"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
                boxShadow: '0 4px 16px oklch(55% 0.25 265 / 0.3)',
              }}
            >
              {initialData ? 'Save Changes' : 'Create Syllabus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
