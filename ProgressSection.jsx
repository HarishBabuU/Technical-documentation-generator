/**
 * src/components/features/ProgressSection.jsx
 * =============================================
 * Animated progress display shown while analysis is running.
 */

import React from 'react'

const STAGES = [
  { threshold: 0,  label: 'Starting...', icon: '⏳' },
  { threshold: 10, label: 'Scanning files', icon: '🔍' },
  { threshold: 25, label: 'Parsing code structure', icon: '🧩' },
  { threshold: 40, label: 'Analyzing dependencies', icon: '🔗' },
  { threshold: 50, label: 'Generating with AI', icon: '🤖' },
  { threshold: 75, label: 'Formatting documentation', icon: '📝' },
  { threshold: 90, label: 'Finalizing...', icon: '✨' },
  { threshold: 100, label: 'Complete!', icon: '✅' },
]

function getCurrentStage(progress) {
  const matching = STAGES.filter(s => progress >= s.threshold)
  return matching[matching.length - 1] || STAGES[0]
}

export default function ProgressSection({ progress, message, status }) {
  const stage = getCurrentStage(progress)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <div className="text-6xl mb-4 animate-pulse-slow">{stage.icon}</div>
        <h2 className="text-xl font-semibold text-slate-100">{stage.label}</h2>
        <p className="text-slate-400 mt-2 text-sm">
          {message || 'Processing your codebase...'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="card p-6">
        <div className="flex justify-between text-xs text-slate-500 mb-2">
          <span>Analysis Progress</span>
          <span className="font-mono text-green-400">{progress}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="progress-bar h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Stage indicators */}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {STAGES.slice(1, -1).map((s, i) => (
            <div
              key={i}
              className={`text-center text-xs transition-all duration-500 ${
                progress >= s.threshold ? 'text-green-400' : 'text-slate-600'
              }`}
            >
              <div className="text-lg mb-1">{s.icon}</div>
              <div className="leading-tight">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Status detail */}
      <div className="card p-4 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <p className="text-sm text-slate-300 font-mono">
            {status === 'uploading' ? 'Uploading...' : 'AI is working...'}
          </p>
        </div>
        <p className="text-xs text-slate-500 mt-2 ml-5">
          Large repositories may take 2–5 minutes. Please don't close this tab.
        </p>
      </div>
    </div>
  )
}
