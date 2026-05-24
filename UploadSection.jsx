/**
 * src/components/features/UploadSection.jsx
 * ===========================================
 * Drag-and-drop ZIP upload section.
 * Uses the browser's native DnD API (no extra library needed).
 */

import React, { useState, useRef, useCallback } from 'react'

export default function UploadSection({ onSubmit, selectedDocTypes }) {
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFile = useCallback((f) => {
    if (!f) return
    if (!f.name.endsWith('.zip')) {
      alert('Please upload a .zip file.')
      return
    }
    setFile(f)
  }, [])

  // Drag & Drop handlers
  const onDragOver = (e) => { e.preventDefault(); setDragOver(true) }
  const onDragLeave = () => setDragOver(false)
  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = () => {
    if (!file) return
    if (selectedDocTypes.length === 0) {
      alert('Please select at least one documentation type.')
      return
    }
    onSubmit(file)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      {/* Hero */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">
          Analyze Your Codebase
        </h1>
        <p className="text-slate-400 mt-1">
          Upload a ZIP of your project and get AI-generated technical documentation in seconds.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => !file && inputRef.current?.click()}
        className={`
          relative card p-10 flex flex-col items-center justify-center gap-4
          transition-all duration-300 min-h-[220px]
          ${!file ? 'cursor-pointer hover:border-slate-600' : 'cursor-default'}
          ${dragOver
            ? 'border-green-500 bg-green-950/20 scale-[1.01]'
            : file
              ? 'border-green-800 bg-green-950/10'
              : 'border-dashed hover:bg-slate-800/30'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".zip"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {file ? (
          /* File selected state */
          <div className="text-center animate-fade-in">
            <div className="text-5xl mb-3">📦</div>
            <p className="font-semibold text-slate-100">{file.name}</p>
            <p className="text-sm text-slate-400 mt-1">{formatSize(file.size)}</p>
            <button
              onClick={(e) => { e.stopPropagation(); setFile(null) }}
              className="mt-3 text-xs text-red-400 hover:text-red-300 underline"
            >
              Remove file
            </button>
          </div>
        ) : (
          /* Empty state */
          <div className="text-center">
            <div className="text-5xl mb-4">
              {dragOver ? '⬇️' : '📁'}
            </div>
            <p className="font-medium text-slate-300">
              {dragOver ? 'Drop your ZIP here' : 'Drag & drop your project ZIP'}
            </p>
            <p className="text-sm text-slate-500 mt-1">or click to browse files</p>
            <p className="text-xs text-slate-600 mt-3">Max 50MB · .zip only</p>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="card p-4 bg-slate-900/50">
        <p className="section-label mb-2">💡 Before you upload</p>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• ZIP your project root (not just src/ folder)</li>
          <li>• Remove node_modules/ and .git/ to reduce size</li>
          <li>• Supports Python, JS, TS, Go, Java, and more</li>
        </ul>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={!file || selectedDocTypes.length === 0}
        className="btn-primary w-full py-3 text-base"
      >
        🚀 Generate Documentation
        {selectedDocTypes.length > 0 && (
          <span className="ml-2 text-sm opacity-75">
            ({selectedDocTypes.length} doc{selectedDocTypes.length > 1 ? 's' : ''})
          </span>
        )}
      </button>
    </div>
  )
}
