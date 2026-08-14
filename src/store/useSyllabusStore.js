import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'

const useSyllabusStore = create(
  persist(
    (set, get) => ({
      syllabi: [],
      selectedSyllabusId: null,

      // ── Syllabus actions ──────────────────────────────────────────────
      createSyllabus: ({ title, description = '', category = '', tags = [] }) => {
        const newSyllabus = {
          id: uuidv4(),
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
          tags,
          createdAt: new Date().toISOString(),
          courses: [],
        }
        set((state) => ({
          syllabi: [...state.syllabi, newSyllabus],
          selectedSyllabusId: newSyllabus.id,
        }))
      },

      updateSyllabus: (id, patch) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === id ? { ...s, ...patch } : s
          ),
        }))
      },

      deleteSyllabus: (id) => {
        set((state) => {
          const remaining = state.syllabi.filter((s) => s.id !== id)
          const nextSelected =
            state.selectedSyllabusId === id
              ? (remaining[0]?.id ?? null)
              : state.selectedSyllabusId
          return { syllabi: remaining, selectedSyllabusId: nextSelected }
        })
      },

      selectSyllabus: (id) => set({ selectedSyllabusId: id }),

      // ── Course actions ────────────────────────────────────────────────
      addCourse: (syllabusId, { title, url, duration = '', priority = 'Medium' }) => {
        const newCourse = {
          id: uuidv4(),
          title: title.trim(),
          url: url.trim(),
          duration: duration.trim(),
          priority,
          isCompleted: false,
          addedAt: new Date().toISOString(),
        }
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId
              ? { ...s, courses: [...s.courses, newCourse] }
              : s
          ),
        }))
      },

      updateCourse: (syllabusId, courseId, patch) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId
              ? {
                  ...s,
                  courses: s.courses.map((c) =>
                    c.id === courseId ? { ...c, ...patch } : c
                  ),
                }
              : s
          ),
        }))
      },

      deleteCourse: (syllabusId, courseId) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId
              ? { ...s, courses: s.courses.filter((c) => c.id !== courseId) }
              : s
          ),
        }))
      },

      toggleComplete: (syllabusId, courseId) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId
              ? {
                  ...s,
                  courses: s.courses.map((c) =>
                    c.id === courseId ? { ...c, isCompleted: !c.isCompleted } : c
                  ),
                }
              : s
          ),
        }))
      },

      reorderCourses: (syllabusId, newCourseOrder) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId ? { ...s, courses: newCourseOrder } : s
          ),
        }))
      },

      // ── Selectors ─────────────────────────────────────────────────────
      getSelectedSyllabus: () => {
        const { syllabi, selectedSyllabusId } = get()
        return syllabi.find((s) => s.id === selectedSyllabusId) ?? null
      },

      getProgress: (syllabusId) => {
        const { syllabi } = get()
        const syllabus = syllabi.find((s) => s.id === syllabusId)
        if (!syllabus || syllabus.courses.length === 0)
          return { completed: 0, total: 0, pct: 0 }
        const completed = syllabus.courses.filter((c) => c.isCompleted).length
        const total = syllabus.courses.length
        return { completed, total, pct: Math.round((completed / total) * 100) }
      },
    }),
    {
      name: 'syllabus-tracker-store', // localStorage key
      version: 1,
    }
  )
)

export default useSyllabusStore
