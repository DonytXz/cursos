import React from 'react'

export default function ProgressBar({ completed, total, pct, size = 'md', showLabel = true }) {
  const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' }
  const height = heights[size] ?? heights.md

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium" style={{ color: 'oklch(65% 0.15 265)' }}>
            Progress
          </span>
          <span className="text-xs font-semibold tabular-nums" style={{ color: 'oklch(80% 0.12 265)' }}>
            {completed}/{total} &bull; {pct}%
          </span>
        </div>
      )}
      <div className={`progress-bar-track ${height} w-full`}>
        <div
          className="progress-bar-fill"
          style={{ width: `${pct}%`, height: '100%' }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${pct}% complete`}
        />
      </div>
    </div>
  )
}
