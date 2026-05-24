/**
 * src/App.jsx
 * ============
 * Root component. Sets up the overall layout and view switching
 * between the input form and documentation results.
 */

import React, { useState } from 'react'
import Header from './components/layout/Header.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import UploadSection from './components/features/UploadSection.jsx'
import GitHubSection from './components/features/GitHubSection.jsx'
import ProgressSection from './components/features/ProgressSection.jsx'
import ResultsSection from './components/features/ResultsSection.jsx'
import { useAnalysis } from './hooks/useAnalysis.js'

// Available doc types — matches backend DocType enum
export const DOC_TYPE_OPTIONS = [
  { value: 'readme',                label: 'README.md',            icon: '📄', description: 'Project overview and badges' },
  { value: 'api_docs',              label: 'API Documentation',    icon: '🔌', description: 'Endpoints, params, responses' },
  { value: 'setup_guide',           label: 'Setup Guide',          icon: '🚀', description: 'Installation instructions' },
  { value: 'function_explanations', label: 'Function Reference',   icon: '⚙️', description: 'Functions and classes' },
  { value: 'folder_summary',        label: 'Architecture Overview', icon: '🏗️', description: 'Folder structure analysis' },
  { value: 'usage_examples',        label: 'Usage Examples',       icon: '💡', description: 'Code examples and patterns' },
]

export default function App() {
  // Which input mode: 'upload' or 'github'
  const [inputMode, setInputMode] = useState('upload')

  // Which doc types the user has selected
  const [selectedDocTypes, setSelectedDocTypes] = useState([
    'readme', 'api_docs', 'setup_guide'
  ])

  // Analysis state from our custom hook
  const analysis = useAnalysis()

  const toggleDocType = (value) => {
    setSelectedDocTypes(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    )
  }

  // Determine which main panel to show
  const showProgress = analysis.isLoading
  const showResults  = analysis.isCompleted
  const showInput    = !showProgress && !showResults

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top navigation bar */}
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar: doc type selection */}
        <Sidebar
          docTypes={DOC_TYPE_OPTIONS}
          selected={selectedDocTypes}
          onToggle={toggleDocType}
          disabled={analysis.isLoading}
        />

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">

            {/* INPUT STATE: upload or github form */}
            {showInput && (
              <div className="animate-fade-in space-y-6">
                {/* Mode toggle tabs */}
                <div className="flex gap-1 bg-slate-900 p-1 rounded-xl w-fit border border-slate-800">
                  {[
                    { mode: 'upload', label: '📂 Upload ZIP' },
                    { mode: 'github', label: '🔗 GitHub URL' },
                  ].map(({ mode, label }) => (
                    <button
                      key={mode}
                      onClick={() => setInputMode(mode)}
                      className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        inputMode === mode
                          ? 'bg-green-500 text-slate-900'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Input form */}
                {inputMode === 'upload' ? (
                  <UploadSection
                    onSubmit={(file) => analysis.analyzeZip(file, selectedDocTypes)}
                    selectedDocTypes={selectedDocTypes}
                  />
                ) : (
                  <GitHubSection
                    onSubmit={(url, branch) => analysis.analyzeRepo(url, selectedDocTypes, branch)}
                    selectedDocTypes={selectedDocTypes}
                  />
                )}

                {/* Error banner */}
                {analysis.hasError && (
                  <div className="bg-red-950 border border-red-800 rounded-xl p-4 text-red-300 animate-fade-in">
                    <div className="flex items-start gap-3">
                      <span className="text-xl">⚠️</span>
                      <div>
                        <p className="font-semibold text-red-200">Analysis Failed</p>
                        <p className="text-sm mt-1">{analysis.error}</p>
                        <button
                          onClick={analysis.reset}
                          className="mt-3 text-xs text-red-400 hover:text-red-200 underline"
                        >
                          Try again
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PROCESSING STATE: progress bar and status */}
            {showProgress && (
              <ProgressSection
                progress={analysis.progress}
                message={analysis.message}
                status={analysis.status}
              />
            )}

            {/* COMPLETED STATE: results and doc preview */}
            {showResults && (
              <ResultsSection
                job={analysis.job}
                onDownload={analysis.download}
                onReset={analysis.reset}
              />
            )}

          </div>
        </main>
      </div>
    </div>
  )
}
