import React, { useState, useRef } from 'react'
import {
  X,
  Cloud,
  CloudUpload,
  CloudDownload,
  Key,
  ExternalLink,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  LogOut,
  HelpCircle,
} from 'lucide-react'
import useSyllabusStore from '../store/useSyllabusStore'

export default function SyncModal({ onClose }) {
  const {
    githubToken,
    gistId,
    gistUrl,
    lastSyncedAt,
    syncStatus,
    syncError,
    setGithubToken,
    syncToGist,
    syncFromGist,
    disconnectGist,
    exportBackup,
    importBackup,
  } = useSyllabusStore()

  const [tokenInput, setTokenInput] = useState(githubToken || '')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [showHelp, setShowHelp] = useState(false)
  const fileInputRef = useRef(null)

  const handleConnect = async (e) => {
    e.preventDefault()
    if (!tokenInput.trim()) return
    setLoading(true)
    setMsg({ text: '', type: '' })
    try {
      await setGithubToken(tokenInput.trim())
      setMsg({ text: 'Successfully connected to GitHub Gist!', type: 'success' })
    } catch (err) {
      setMsg({ text: err.message || 'Failed to connect. Verify your GitHub Token.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handlePush = async () => {
    setLoading(true)
    setMsg({ text: '', type: '' })
    try {
      await syncToGist()
      setMsg({ text: 'Successfully pushed local data to Gist!', type: 'success' })
    } catch (err) {
      setMsg({ text: err.message || 'Push failed.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handlePull = async () => {
    setLoading(true)
    setMsg({ text: '', type: '' })
    try {
      await syncFromGist()
      setMsg({ text: 'Successfully pulled data from Gist!', type: 'success' })
    } catch (err) {
      setMsg({ text: err.message || 'Pull failed.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result
      const res = importBackup(content)
      if (res.success) {
        setMsg({ text: `Imported ${res.count} syllabi successfully!`, type: 'success' })
      } else {
        setMsg({ text: res.error || 'Failed to import backup file.', type: 'error' })
      }
    }
    reader.readAsText(file)
    e.target.value = '' // reset input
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
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 animate-scale-in max-h-[90vh] overflow-y-auto"
        style={{
          background: 'oklch(14% 0.025 265)',
          border: '1px solid oklch(30% 0.03 265)',
          boxShadow: '0 25px 60px oklch(5% 0.01 265 / 0.8)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div
              className="p-2 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
                color: '#fff',
              }}
            >
              <Cloud size={20} />
            </div>
            <div>
              <h2
                className="text-lg font-bold"
                style={{ color: 'oklch(95% 0.01 265)', fontFamily: 'var(--font-display)' }}
              >
                Data Sync & Backups
              </h2>
              <p className="text-xs" style={{ color: 'oklch(60% 0.03 265)' }}>
                Sync across devices via GitHub Gist or export offline JSON backups
              </p>
            </div>
          </div>
          <button
            id="sync-modal-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: 'oklch(60% 0.03 265)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Feedback Message */}
        {(msg.text || syncError) && (
          <div
            className="flex items-center gap-2 p-3 rounded-xl mb-4 text-xs font-medium animate-fade-in"
            style={{
              background:
                (msg.type === 'error' || syncError)
                  ? 'oklch(65% 0.25 15 / 0.15)'
                  : 'oklch(70% 0.2 155 / 0.15)',
              border: `1px solid ${
                (msg.type === 'error' || syncError) ? 'oklch(65% 0.25 15 / 0.3)' : 'oklch(70% 0.2 155 / 0.3)'
              }`,
              color: (msg.type === 'error' || syncError) ? 'oklch(75% 0.2 15)' : 'oklch(80% 0.15 155)',
            }}
          >
            {(msg.type === 'error' || syncError) ? (
              <AlertCircle size={16} className="flex-shrink-0" />
            ) : (
              <CheckCircle2 size={16} className="flex-shrink-0" />
            )}
            <span className="flex-1">{msg.text || syncError}</span>
          </div>
        )}

        {/* Section 1: GitHub Gist Cloud Sync */}
        <div
          className="rounded-xl p-4 mb-5"
          style={{ background: 'oklch(18% 0.03 265 / 0.6)', border: '1px solid oklch(25% 0.03 265)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'oklch(90% 0.01 265)' }}>
              <Key size={16} style={{ color: 'oklch(65% 0.25 265)' }} />
              GitHub Gist Cloud Sync
            </h3>

            {githubToken && (
              <span
                className="text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1"
                style={{
                  background:
                    syncStatus === 'synced'
                      ? 'oklch(70% 0.2 155 / 0.15)'
                      : syncStatus === 'syncing'
                      ? 'oklch(75% 0.2 65 / 0.15)'
                      : 'oklch(65% 0.25 15 / 0.15)',
                  color:
                    syncStatus === 'synced'
                      ? 'oklch(80% 0.15 155)'
                      : syncStatus === 'syncing'
                      ? 'oklch(85% 0.18 65)'
                      : 'oklch(75% 0.2 15)',
                }}
              >
                {syncStatus === 'syncing' && <RefreshCw size={10} className="animate-spin" />}
                {syncStatus === 'synced' && '☁️ Synced'}
                {syncStatus === 'syncing' && 'Syncing...'}
                {syncStatus === 'error' && 'Sync Error'}
              </span>
            )}
          </div>

          {!githubToken ? (
            <form onSubmit={handleConnect} className="space-y-3">
              <p className="text-xs" style={{ color: 'oklch(65% 0.03 265)' }}>
                Enter a GitHub Personal Access Token (PAT) with <code>gist</code> permission to sync your syllabi automatically.
              </p>

              <div className="relative">
                <input
                  type="password"
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  style={inputStyle}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowHelp(!showHelp)}
                  className="text-xs flex items-center gap-1 transition-colors hover:underline"
                  style={{ color: 'oklch(65% 0.2 265)' }}
                >
                  <HelpCircle size={13} />
                  How do I create a GitHub Token?
                </button>

                <button
                  type="submit"
                  disabled={loading || !tokenInput.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5"
                  style={{
                    background: 'linear-gradient(135deg, oklch(55% 0.25 265), oklch(65% 0.28 295))',
                  }}
                >
                  {loading && <RefreshCw size={12} className="animate-spin" />}
                  Connect Gist
                </button>
              </div>

              {showHelp && (
                <div
                  className="p-3 rounded-lg text-xs space-y-1.5 mt-2 animate-fade-in"
                  style={{ background: 'oklch(12% 0.02 265)', color: 'oklch(70% 0.03 265)' }}
                >
                  <p className="font-semibold text-white">How to generate a GitHub Token:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Go to GitHub settings &rarr; <strong>Developer Settings</strong> &rarr; <strong>Personal Access Tokens (classic)</strong>.</li>
                    <li>Click <strong>Generate new token</strong>.</li>
                    <li>Check the <strong><code>gist</code></strong> scope (Create gists).</li>
                    <li>Generate, copy, and paste token here.</li>
                  </ol>
                </div>
              )}
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'oklch(60% 0.03 265)' }}>Gist status:</span>
                {gistUrl ? (
                  <a
                    href={gistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:underline"
                    style={{ color: 'oklch(70% 0.2 265)' }}
                  >
                    View on GitHub <ExternalLink size={11} />
                  </a>
                ) : (
                  <span style={{ color: 'oklch(80% 0.02 265)' }}>Connected</span>
                )}
              </div>

              {lastSyncedAt && (
                <p className="text-xs" style={{ color: 'oklch(50% 0.03 265)' }}>
                  Last synced: {new Date(lastSyncedAt).toLocaleString()}
                </p>
              )}

              {/* Manual Push / Pull controls */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handlePush}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/5 disabled:opacity-50"
                  style={{
                    background: 'oklch(22% 0.03 265)',
                    color: 'oklch(85% 0.02 265)',
                    border: '1px solid oklch(30% 0.03 265)',
                  }}
                >
                  <CloudUpload size={14} style={{ color: 'oklch(65% 0.25 265)' }} />
                  Push to Cloud
                </button>

                <button
                  type="button"
                  onClick={handlePull}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/5 disabled:opacity-50"
                  style={{
                    background: 'oklch(22% 0.03 265)',
                    color: 'oklch(85% 0.02 265)',
                    border: '1px solid oklch(30% 0.03 265)',
                  }}
                >
                  <CloudDownload size={14} style={{ color: 'oklch(70% 0.2 155)' }} />
                  Pull from Cloud
                </button>
              </div>

              {/* Disconnect */}
              <button
                type="button"
                onClick={() => {
                  disconnectGist()
                  setTokenInput('')
                  setMsg({ text: 'Disconnected from GitHub Gist.', type: 'info' })
                }}
                className="text-xs flex items-center gap-1 pt-1 transition-colors hover:underline"
                style={{ color: 'oklch(65% 0.25 15)' }}
              >
                <LogOut size={12} />
                Disconnect Token
              </button>
            </div>
          )}
        </div>

        {/* Section 2: Offline File Backup (JSON) */}
        <div
          className="rounded-xl p-4"
          style={{ background: 'oklch(18% 0.03 265 / 0.6)', border: '1px solid oklch(25% 0.03 265)' }}
        >
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2" style={{ color: 'oklch(90% 0.01 265)' }}>
            <Download size={16} style={{ color: 'oklch(70% 0.2 155)' }} />
            Offline File Backups
          </h3>
          <p className="text-xs mb-3" style={{ color: 'oklch(60% 0.03 265)' }}>
            Export your syllabi directly to a <code>.json</code> file or restore from a previously exported backup file.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              id="export-json-btn"
              onClick={exportBackup}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:bg-white/5 active:scale-95"
              style={{
                background: 'oklch(24% 0.03 265)',
                color: 'oklch(90% 0.02 265)',
                border: '1px solid oklch(35% 0.03 265)',
              }}
            >
              <Download size={14} />
              Export (.json)
            </button>

            <button
              type="button"
              id="import-json-btn"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:bg-white/5 active:scale-95"
              style={{
                background: 'oklch(24% 0.03 265)',
                color: 'oklch(90% 0.02 265)',
                border: '1px solid oklch(35% 0.03 265)',
              }}
            >
              <Upload size={14} />
              Import (.json)
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
