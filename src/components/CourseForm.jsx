import React, { useState, useEffect } from 'react'
import { X, ExternalLink } from 'lucide-react'

const PRIORITIES = ['High', 'Medium', 'Low']

const defaultForm = { title: '', url: '', duration: '', priority: 'Medium' }

function isValidUrl(str) {
  try {
    const u = new URL(str)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export default function CourseForm({ onClose, onSave, initialData = null }) {
  const [form, setForm] = useState(defaultForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title ?? '',
        url: initialData.url ?? '',
        duration: initialData.duration ?? '',
        priority: initialData.priority ?? 'Medium',
      })
    }
  }, [initialData])

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Course title is required.'
    if (!form.url.trim()) {
      errs.url = 'URL is required.'
    } else if (!isValidUrl(form.url)) {
      errs.url = 'Please enter a valid URL (https://…).'
    }
    return errs
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSave({ ...form, title: form.title.trim(), url: form.url.trim() })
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
  const errorStyle = { color: 'oklch(65% 0.25 15)', fontSize: '12px', marginTop: '4px' }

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
            {initialData ? 'Edit Course' : 'Add Course'}
          </h2>
          <button
            id="course-form-close-btn"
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
            <label style={labelStyle} htmlFor="course-title">
              Course Title <span style={{ color: 'oklch(65% 0.25 15)' }}>*</span>
            </label>
            <input
              id="course-title"
              type="text"
              placeholder="e.g. React Hooks in Depth"
              style={{
                ...inputStyle,
                ...(errors.title ? { borderColor: 'oklch(65% 0.25 15)' } : {}),
              }}
              value={form.title}
              onChange={(e) => { setForm((f) => ({ ...f, title: e.target.value })); setErrors((err) => ({ ...err, title: '' })) }}
            />
            {errors.title && <p style={errorStyle}>{errors.title}</p>}
          </div>

          {/* URL */}
          <div>
            <label style={labelStyle} htmlFor="course-url">
              LinkedIn Learning URL <span style={{ color: 'oklch(65% 0.25 15)' }}>*</span>
            </label>
            <div className="relative">
              <input
                id="course-url"
                type="url"
                placeholder="https://www.linkedin.com/learning/..."
                style={{
                  ...inputStyle,
                  paddingRight: '40px',
                  ...(errors.url ? { borderColor: 'oklch(65% 0.25 15)' } : {}),
                }}
                value={form.url}
                onChange={(e) => { setForm((f) => ({ ...f, url: e.target.value })); setErrors((err) => ({ ...err, url: '' })) }}
              />
              <ExternalLink
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'oklch(45% 0.03 265)' }}
              />
            </div>
            {errors.url && <p style={errorStyle}>{errors.url}</p>}
          </div>

          {/* Duration + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={labelStyle} htmlFor="course-duration">Duration</label>
              <input
                id="course-duration"
                type="text"
                placeholder="e.g. 2h 15m"
                style={inputStyle}
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
              />
            </div>
            <div>
              <label style={labelStyle} htmlFor="course-priority">Priority</label>
              <select
                id="course-priority"
                style={inputStyle}
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              id="course-form-cancel-btn"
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
              id="course-form-save-btn"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
                boxShadow: '0 4px 16px oklch(55% 0.25 265 / 0.3)',
              }}
            >
              {initialData ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
