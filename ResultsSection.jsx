/**
 * src/components/features/ResultsSection.jsx
 * ============================================
 * Displays generated documentation with tabs and markdown preview.
 * Includes download button and repo stats.
 */

import React, { useState } from 'react'
import DocPreview from '../ui/DocPreview.jsx'
import StatsCard from '../ui/StatsCard.jsx'

export default function ResultsSection({ job, onDownload, onReset }) {
  const [activeDocIndex, setActiveDocIndex] = useState(0)

  if (!job) return null

  const { repo_summary, generated_docs } = job
  const activeDoc = generated_docs[activeDocIndex]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Success header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">✅</span>
            <h2 className="text-xl font-bold text-slate-100">Documentation Ready!</h2>
          </div>
          <p className="text-slate-400 mt-1 text-sm">
            Generated {generated_docs.length} documentation file{generated_docs.length > 1 ? 's' : ''} for{' '}
            <span className="text-green-400 font-medium">{repo_summary?.name}</span>
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={onReset} className="btn-secondary text-sm">
            ↩ New Analysis
          </button>
          <button onClick={onDownload} className="btn-primary text-sm">
            ⬇️ Download ZIP
          </button>
        </div>
      </div>

      {/* Repo Stats */}
      {repo_summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatsCard label="Files Parsed"   value={repo_summary.parsed_files}    icon="📁" />
          <StatsCard label="Functions"      value={repo_summary.total_functions}  icon="⚙️" />
          <StatsCard label="Classes"        value={repo_summary.total_classes}    icon="🧩" />
          <StatsCard label="Languages"      value={Object.keys(repo_summary.languages).length} icon="💬" />
        </div>
      )}

      {/* Language breakdown */}
      {repo_summary?.languages && Object.keys(repo_summary.languages).length > 0 && (
        <div className="card p-4">
          <p className="section-label mb-3">Languages Detected</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(repo_summary.languages)
              .sort((a, b) => b[1] - a[1])
              .map(([lang, count]) => (
                <span key={lang} className="badge bg-slate-800 text-slate-300 border border-slate-700">
                  {lang} <span className="text-slate-500">{count}</span>
                </span>
              ))
            }
          </div>
        </div>
      )}

      {/* Doc tabs + preview */}
      <div className="card overflow-hidden">
        {/* Tab bar */}
        <div className="border-b border-slate-800 bg-slate-900/50 overflow-x-auto">
          <div className="flex min-w-max">
            {generated_docs.map((doc, index) => (
              <button
                key={index}
                onClick={() => setActiveDocIndex(index)}
                className={`
                  px-4 py-3 text-sm font-medium whitespace-nowrap
                  border-b-2 transition-all duration-200
                  ${activeDocIndex === index
                    ? 'border-green-500 text-green-400 bg-green-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                  }
                `}
              >
                {doc.title}
              </button>
            ))}
          </div>
        </div>

        {/* Doc content */}
        {activeDoc && (
          <div className="p-6">
            {/* File name + copy button */}
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs text-slate-500 bg-slate-800 px-3 py-1 rounded-full">
                📄 {activeDoc.file_name}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeDoc.content)
                }}
                className="text-xs text-slate-400 hover:text-slate-200 btn-secondary py-1 px-3"
              >
                Copy Markdown
              </button>
            </div>

            {/* Markdown preview */}
            <DocPreview content={activeDoc.content} />
          </div>
        )}
      </div>

      {/* Individual download buttons */}
      <div className="card p-4">
        <p className="section-label mb-3">Download Individual Files</p>
        <div className="flex flex-wrap gap-2">
          {generated_docs.map((doc, index) => (
            <button
              key={index}
              onClick={() => {
                const blob = new Blob([doc.content], { type: 'text/markdown' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = doc.file_name
                a.click()
                URL.revokeObjectURL(url)
              }}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              ⬇ {doc.file_name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
