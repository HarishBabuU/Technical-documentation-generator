/**
 * src/utils/api.js
 * ==================
 * API client functions for communicating with the FastAPI backend.
 * All functions return the parsed JSON response or throw an error.
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

/**
 * Generic fetch wrapper with error handling.
 */
async function apiFetch(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...options.headers,
    },
  })

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`
    try {
      const errorData = await response.json()
      errorMessage = errorData.detail || errorMessage
    } catch {
      // Response wasn't JSON — use status text
      errorMessage = response.statusText || errorMessage
    }
    throw new Error(errorMessage)
  }

  return response
}

// ── Analysis Endpoints ────────────────────────────────────────────────────────

/**
 * Upload a ZIP file for analysis.
 *
 * @param {File}     file      - The ZIP file to upload
 * @param {string[]} docTypes  - Array of doc type strings to generate
 * @returns {Promise<{job_id: string, status: string, message: string}>}
 */
export async function uploadZip(file, docTypes) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('doc_types', docTypes.join(','))

  const response = await apiFetch('/analyze/upload', {
    method: 'POST',
    body: formData,
    // Don't set Content-Type — browser sets it with correct boundary for multipart
  })

  return response.json()
}

/**
 * Analyze a GitHub repository by URL.
 *
 * @param {string}   url       - GitHub repo URL
 * @param {string[]} docTypes  - Array of doc type strings
 * @param {string}   branch    - Branch to analyze (default: 'main')
 * @returns {Promise<{job_id: string, status: string, message: string}>}
 */
export async function analyzeGitHub(url, docTypes, branch = 'main') {
  const response = await apiFetch('/analyze/github', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, doc_types: docTypes, branch }),
  })

  return response.json()
}

// ── Job Polling ───────────────────────────────────────────────────────────────

/**
 * Get the current status and progress of a job.
 *
 * @param {string} jobId
 * @returns {Promise<AnalysisJob>}
 */
export async function getJobStatus(jobId) {
  const response = await apiFetch(`/jobs/${jobId}`)
  return response.json()
}

/**
 * Poll a job until it completes or fails.
 * Calls onProgress with the job object on each update.
 *
 * @param {string}   jobId       - Job ID to poll
 * @param {Function} onProgress  - Callback called with job on each poll
 * @param {number}   intervalMs  - Polling interval in ms (default: 2000)
 * @returns {Promise<AnalysisJob>} - The final completed job
 */
export async function pollJobUntilDone(jobId, onProgress, intervalMs = 2000) {
  return new Promise((resolve, reject) => {
    const interval = setInterval(async () => {
      try {
        const job = await getJobStatus(jobId)
        onProgress(job)

        if (job.status === 'completed') {
          clearInterval(interval)
          resolve(job)
        } else if (job.status === 'failed') {
          clearInterval(interval)
          reject(new Error(job.error || 'Analysis job failed'))
        }
      } catch (error) {
        clearInterval(interval)
        reject(error)
      }
    }, intervalMs)
  })
}

// ── Documentation Endpoints ───────────────────────────────────────────────────

/**
 * Get the completed job with generated documentation.
 *
 * @param {string} jobId
 * @returns {Promise<AnalysisJob>}
 */
export async function getDocs(jobId) {
  const response = await apiFetch(`/docs/${jobId}`)
  return response.json()
}

/**
 * Get the download URL for a job's documentation ZIP.
 *
 * @param {string} jobId
 * @returns {string} - Direct download URL
 */
export function getDownloadUrl(jobId) {
  return `${BASE_URL}/docs/${jobId}/download`
}

/**
 * Trigger a browser download of the documentation ZIP.
 *
 * @param {string} jobId
 */
export function downloadDocs(jobId) {
  const url = getDownloadUrl(jobId)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `docs-${jobId.slice(0, 8)}.zip`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
}
