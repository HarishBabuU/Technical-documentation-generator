/**
 * src/components/layout/Header.jsx
 * ==================================
 * Top navigation bar with logo and links.
 */

import React from 'react'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
            <span className="text-slate-900 font-bold text-sm">AI</span>
          </div>
          <div>
            <span className="font-semibold text-slate-100">DocGen</span>
            <span className="ml-2 text-xs text-slate-500 hidden sm:inline">
              AI Documentation Generator
            </span>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            GitHub
          </a>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            API Docs
          </a>
          <span className="ml-2 px-2 py-0.5 text-xs bg-green-950 text-green-400 border border-green-900 rounded-full">
            v1.0.0
          </span>
        </nav>
      </div>
    </header>
  )
}
