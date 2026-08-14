import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import { findOrCreateGist, pushToGist, pullFromGist } from '../services/gistService'

let autoSyncTimeout = null

const triggerAutoSync = (get) => {
  const { githubToken, gistId, syncToGist } = get()
  if (!githubToken || !gistId) return

  if (autoSyncTimeout) clearTimeout(autoSyncTimeout)
  autoSyncTimeout = setTimeout(() => {
    syncToGist()
  }, 2000) // 2-second debounce for auto-pushing changes
}

const useSyllabusStore = create(
  persist(
    (set, get) => ({
      syllabi: [],
      selectedSyllabusId: null,

      // Cloud Sync State
      githubToken: '',
      gistId: '',
      gistUrl: '',
      lastSyncedAt: null,
      syncStatus: 'local', // 'local' | 'synced' | 'syncing' | 'error'
      syncError: '',

      // ── Cloud Sync Actions ──────────────────────────────────────────
      setGithubToken: async (token) => {
        const cleanToken = token.trim()
        if (!cleanToken) {
          set({
            githubToken: '',
            gistId: '',
            gistUrl: '',
            syncStatus: 'local',
            syncError: '',
          })
          return
        }

        set({ syncStatus: 'syncing', syncError: '' })
        try {
          const { syllabi } = get()
          const { gistId, remoteData, gistUrl } = await findOrCreateGist(cleanToken, syllabi)
          
          let updatedSyllabi = syllabi
          // If remote data exists and local is empty, or remote has data, prompt/merge
          if (remoteData && Array.isArray(remoteData.syllabi) && remoteData.syllabi.length > 0) {
            // If local syllabi is empty, adopt remote syllabi automatically
            if (syllabi.length === 0) {
              updatedSyllabi = remoteData.syllabi
            }
          }

          set({
            githubToken: cleanToken,
            gistId,
            gistUrl,
            syllabi: updatedSyllabi,
            selectedSyllabusId: updatedSyllabi[0]?.id ?? null,
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
            syncError: '',
          })
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError: err.message || 'Failed to connect to GitHub Gist.',
          })
          throw err
        }
      },

      syncToGist: async () => {
        const { githubToken, gistId, syllabi } = get()
        if (!githubToken || !gistId) return

        set({ syncStatus: 'syncing', syncError: '' })
        try {
          await pushToGist(githubToken, gistId, syllabi)
          set({
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
            syncError: '',
          })
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError: err.message || 'Failed to push data to Gist.',
          })
        }
      },

      syncFromGist: async () => {
        const { githubToken, gistId } = get()
        if (!githubToken || !gistId) return

        set({ syncStatus: 'syncing', syncError: '' })
        try {
          const remoteSyllabi = await pullFromGist(githubToken, gistId)
          set((state) => ({
            syllabi: Array.isArray(remoteSyllabi) ? remoteSyllabi : [],
            selectedSyllabusId:
              state.selectedSyllabusId && remoteSyllabi.some((s) => s.id === state.selectedSyllabusId)
                ? state.selectedSyllabusId
                : (remoteSyllabi[0]?.id ?? null),
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
            syncError: '',
          }))
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError: err.message || 'Failed to pull data from Gist.',
          })
        }
      },

      disconnectGist: () => {
        set({
          githubToken: '',
          gistId: '',
          gistUrl: '',
          syncStatus: 'local',
          lastSyncedAt: null,
          syncError: '',
        })
      },

      // ── Backup File Import / Export ─────────────────────────────────
      exportBackup: () => {
        const { syllabi } = get()
        const backupData = {
          version: 1,
          exportedAt: new Date().toISOString(),
          syllabi,
        }
        const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const dateStr = new Date().toISOString().split('T')[0]
        a.href = url
        a.download = `learntrack-backup-${dateStr}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },

      importBackup: (jsonData) => {
        try {
          let parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData
          const importedSyllabi = parsed.syllabi ?? (Array.isArray(parsed) ? parsed : null)
          if (!Array.isArray(importedSyllabi)) {
            throw new Error('Invalid backup file format.')
          }
          set({
            syllabi: importedSyllabi,
            selectedSyllabusId: importedSyllabi[0]?.id ?? null,
          })
          triggerAutoSync(get)
          return { success: true, count: importedSyllabi.length }
        } catch (err) {
          return { success: false, error: err.message }
        }
      },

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
        triggerAutoSync(get)
      },

      updateSyllabus: (id, patch) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === id ? { ...s, ...patch } : s
          ),
        }))
        triggerAutoSync(get)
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
        triggerAutoSync(get)
      },

      selectSyllabus: (id) => set({ selectedSyllabusId: id }),

      reorderSyllabi: (newSyllabiOrder) => {
        set({ syllabi: newSyllabiOrder })
        triggerAutoSync(get)
      },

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
        triggerAutoSync(get)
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
        triggerAutoSync(get)
      },

      deleteCourse: (syllabusId, courseId) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId
              ? { ...s, courses: s.courses.filter((c) => c.id !== courseId) }
              : s
          ),
        }))
        triggerAutoSync(get)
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
        triggerAutoSync(get)
      },

      reorderCourses: (syllabusId, newCourseOrder) => {
        set((state) => ({
          syllabi: state.syllabi.map((s) =>
            s.id === syllabusId ? { ...s, courses: newCourseOrder } : s
          ),
        }))
        triggerAutoSync(get)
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
      name: 'syllabus-tracker-store',
      version: 1,
      // Exclude error states from persist
      partialize: (state) => {
        const { syncError, ...rest } = state
        return rest
      },
    }
  )
)

export default useSyllabusStore
