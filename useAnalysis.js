/**
 * src/hooks/useAnalysis.js
 * =========================
 * Custom React hook that manages the full analysis workflow:
 * file upload or GitHub URL → polling → completed docs.
 */

import { useState, useCallback } from 'react'
import {
  uploadZip,
  analyzeGitHub,
  pollJobUntilDone,
  downloadDocs,
} from '../utils/api.js'

// ── State shape ───────────────────────────────────────────────────────────────
const INITIAL_STATE = {
  status: 'idle',       // idle | uploading | processing | completed | error
  jobId: null,
  progress: 0,
  message: '',
  job: null,            // Full job object once completed
  error: null,
}

export function useAnalysis() {
  const [state, setState] = useState(INITIAL_STATE)

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }))

  /**
   * Handle progress updates from the polling function.
   * Maps job status/progress to UI state.
   */
  const handleProgress = useCallback((job) => {
    updateState({
      status: 'processing',
      progress: job.progress,
      message: job.message,
      job,
    })
  }, [])

  /**
   * Start analysis of an uploaded ZIP file.
   *
   * @param {File}     file      - ZIP file
   * @param {string[]} docTypes  - Doc types to generate
   */
  const analyzeZip = useCallback(async (file, docTypes) => {
    updateState({ status: 'uploading', progress: 5, message: 'Uploading file...', error: null })

    try {
      const { job_id } = await uploadZip(file, docTypes)
      updateState({ jobId: job_id, status: 'processing', message: 'File uploaded. Analysis starting...' })

      const finalJob = await pollJobUntilDone(job_id, handleProgress)
      updateState({ status: 'completed', job: finalJob, progress: 100 })
    } catch (err) {
      updateState({ status: 'error', error: err.message || 'Analysis failed.' })
    }
  }, [handleProgress])

  /**
   * Start analysis of a GitHub repository.
   *
   * @param {string}   url      - GitHub repo URL
   * @param {string[]} docTypes - Doc types to generate
   * @param {string}   branch   - Branch name
   */
  const analyzeRepo = useCallback(async (url, docTypes, branch = 'main') => {
    updateState({ status: 'uploading', progress: 5, message: 'Fetching GitHub repository...', error: null })

    try {
      const { job_id } = await analyzeGitHub(url, docTypes, branch)
      updateState({ jobId: job_id, status: 'processing', message: 'Repository fetched. Analysis starting...' })

      const finalJob = await pollJobUntilDone(job_id, handleProgress)
      updateState({ status: 'completed', job: finalJob, progress: 100 })
    } catch (err) {
      updateState({ status: 'error', error: err.message || 'Analysis failed.' })
    }
  }, [handleProgress])

  /**
   * Download the generated documentation as a ZIP.
   */
  const download = useCallback(() => {
    if (state.jobId) {
      downloadDocs(state.jobId)
    }
  }, [state.jobId])

  /**
   * Reset to initial state for a new analysis.
   */
  const reset = useCallback(() => {
    setState(INITIAL_STATE)
  }, [])

  return {
    ...state,
    analyzeZip,
    analyzeRepo,
    download,
    reset,
    isLoading: state.status === 'uploading' || state.status === 'processing',
    isCompleted: state.status === 'completed',
    hasError: state.status === 'error',
  }
}
