/**
 * src/components/ui/DocPreview.jsx
 * =================================
 * Renders Markdown documentation with syntax highlighting.
 * Falls back to plain text if react-markdown is not installed.
 */

import React, { useState } from 'react'

export default function DocPreview({ content }) {
  const [view, setView] = useState('preview') // 'preview' | 'raw'

  return (
    <div>
      {/* View toggle */}
      <div className="flex gap-1 mb-4 bg-slate-800/50 p-1 rounded-lg w-fit">
        {['preview', 'raw'].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1 text-xs rounded-md transition-all capitalize ${
              view === v
                ? 'bg-slate-700 text-slate-100'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {v === 'preview' ? '👁 Preview' : '📝 Raw'}
          </button>
        ))}
      </div>

      {view === 'raw' ? (
        /* Raw Markdown */
        <pre className="bg-slate-800 rounded-xl p-4 overflow-x-auto text-sm
                        text-slate-300 font-mono leading-relaxed whitespace-pre-wrap
                        max-h-[600px] overflow-y-auto">
          {content}
        </pre>
      ) : (
        /* Rendered Markdown — using a simple renderer to avoid heavy deps */
        <div className="markdown-body max-h-[600px] overflow-y-auto pr-2">
          <SimpleMarkdown content={content} />
        </div>
      )}
    </div>
  )
}

/**
 * Lightweight Markdown renderer.
 * Handles: headings, bold, italic, code blocks, inline code,
 * lists, links, blockquotes, horizontal rules, and tables.
 * For production, replace with react-markdown + remark-gfm.
 */
function SimpleMarkdown({ content }) {
  const lines = content.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      elements.push(
        <pre key={i} className="bg-slate-800 rounded-lg p-4 overflow-x-auto mb-4 text-sm">
          <code className="text-green-300 font-mono">{codeLines.join('\n')}</code>
        </pre>
      )
      i++
      continue
    }

    // Headings
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = headingMatch[2]
      const Tag = `h${level}`
      const sizeClass = { 1: 'text-2xl', 2: 'text-xl', 3: 'text-lg', 4: 'text-base', 5: 'text-sm', 6: 'text-xs' }[level]
      elements.push(
        <Tag key={i} className={`${sizeClass} font-bold text-slate-100 mt-5 mb-2 ${level === 2 ? 'border-b border-slate-800 pb-2' : ''}`}>
          {renderInline(text)}
        </Tag>
      )
      i++
      continue
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line.trim())) {
      elements.push(<hr key={i} className="border-slate-800 my-5" />)
      i++
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={i} className="border-l-4 border-green-500 pl-4 italic text-slate-400 my-3">
          {renderInline(line.slice(2))}
        </blockquote>
      )
      i++
      continue
    }

    // Unordered list
    if (/^[\-\*\+]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^[\-\*\+]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[\-\*\+]\s/, ''))
        i++
      }
      elements.push(
        <ul key={i} className="list-disc pl-6 mb-4 space-y-1 text-slate-300">
          {items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ''))
        i++
      }
      elements.push(
        <ol key={i} className="list-decimal pl-6 mb-4 space-y-1 text-slate-300">
          {items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
        </ol>
      )
      continue
    }

    // Table (simple)
    if (line.includes('|') && lines[i + 1]?.includes('---')) {
      const headers = line.split('|').filter(Boolean).map(h => h.trim())
      i += 2  // Skip separator row
      const rows = []
      while (i < lines.length && lines[i].includes('|')) {
        rows.push(lines[i].split('|').filter(Boolean).map(c => c.trim()))
        i++
      }
      elements.push(
        <div key={i} className="overflow-x-auto mb-4">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>{headers.map((h, j) => (
                <th key={j} className="bg-slate-800 text-slate-200 px-4 py-2 text-left border border-slate-700">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {rows.map((row, j) => (
                <tr key={j} className={j % 2 === 0 ? '' : 'bg-slate-900/30'}>
                  {row.map((cell, k) => (
                    <td key={k} className="px-4 py-2 border border-slate-800 text-slate-300">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // Empty line → paragraph break
    if (line.trim() === '') {
      i++
      continue
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="mb-3 text-slate-300 leading-relaxed">
        {renderInline(line)}
      </p>
    )
    i++
  }

  return <div>{elements}</div>
}

/**
 * Render inline Markdown (bold, italic, code, links).
 * Returns an array of React elements and strings.
 */
function renderInline(text) {
  // Process inline formatting using regex
  const parts = []
  let remaining = text
  let key = 0

  // Patterns: bold, italic, inline code, links
  const patterns = [
    { regex: /\*\*(.+?)\*\*/, render: (m) => <strong key={key++} className="font-semibold text-slate-100">{m[1]}</strong> },
    { regex: /\*(.+?)\*/, render: (m) => <em key={key++} className="italic">{m[1]}</em> },
    { regex: /`([^`]+)`/, render: (m) => <code key={key++} className="bg-slate-700 text-green-300 px-1.5 py-0.5 rounded font-mono text-sm">{m[1]}</code> },
    { regex: /\[([^\]]+)\]\(([^)]+)\)/, render: (m) => <a key={key++} href={m[2]} className="text-green-400 underline hover:text-green-300" target="_blank" rel="noopener noreferrer">{m[1]}</a> },
  ]

  // Simple iterative approach
  while (remaining.length > 0) {
    let earliestIndex = Infinity
    let matchedPattern = null
    let matchResult = null

    for (const p of patterns) {
      const m = remaining.match(p.regex)
      if (m && m.index < earliestIndex) {
        earliestIndex = m.index
        matchedPattern = p
        matchResult = m
      }
    }

    if (matchedPattern && matchResult) {
      if (earliestIndex > 0) {
        parts.push(remaining.slice(0, earliestIndex))
      }
      parts.push(matchedPattern.render(matchResult))
      remaining = remaining.slice(earliestIndex + matchResult[0].length)
    } else {
      parts.push(remaining)
      break
    }
  }

  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : parts
}
