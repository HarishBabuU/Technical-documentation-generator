/**
 * src/components/layout/Sidebar.jsx
 * ===================================
 * Left sidebar — lets users select which doc types to generate.
 * Collapses on mobile.
 */

import React from 'react'

export default function Sidebar({ docTypes, selected, onToggle, disabled }) {
  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800 bg-slate-950 p-4 gap-2 shrink-0">
      <div className="mb-3">
        <p className="section-label">Documentation Types</p>
        <p className="text-xs text-slate-500 mt-1">
          Select what to generate
        </p>
      </div>

      {docTypes.map((dt) => {
        const isSelected = selected.includes(dt.value)
        return (
          <button
            key={dt.value}
            onClick={() => !disabled && onToggle(dt.value)}
            disabled={disabled}
            className={`
              w-full text-left p-3 rounded-lg border transition-all duration-200
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
              ${isSelected
                ? 'bg-green-950/40 border-green-800 text-green-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
              }
            `}
          >
            <div className="flex items-center gap-2.5">
              {/* Checkbox indicator */}
              <div className={`
                w-4 h-4 rounded border-2 flex items-center justify-center shrink-0
                transition-colors duration-200
                ${isSelected ? 'bg-green-500 border-green-500' : 'border-slate-600'}
              `}>
                {isSelected && (
                  <svg className="w-2.5 h-2.5 text-slate-900" fill="currentColor" viewBox="0 0 12 12">
                    <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                )}
              </div>
              <span className="text-base">{dt.icon}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{dt.label}</p>
                <p className="text-xs text-slate-500 truncate">{dt.description}</p>
              </div>
            </div>
          </button>
        )
      })}

      {/* Selection summary */}
      <div className="mt-auto pt-4 border-t border-slate-800">
        <p className="text-xs text-slate-500">
          {selected.length} of {docTypes.length} selected
        </p>
        <div className="flex gap-2 mt-2">
          <button
            onClick={() => docTypes.forEach(dt => !selected.includes(dt.value) && onToggle(dt.value))}
            disabled={disabled || selected.length === docTypes.length}
            className="text-xs text-green-400 hover:text-green-300 disabled:opacity-40"
          >
            All
          </button>
          <span className="text-slate-700">·</span>
          <button
            onClick={() => selected.forEach(v => onToggle(v))}
            disabled={disabled || selected.length === 0}
            className="text-xs text-slate-400 hover:text-slate-300 disabled:opacity-40"
          >
            None
          </button>
        </div>
      </div>
    </aside>
  )
}
