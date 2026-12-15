import { useState, useEffect } from 'react'
import {
  getAdminResume,
  uploadAdminResume,
  replaceAdminResume,
  deleteAdminResume,
  resolveBackendMediaUrl,
} from '../services/api'

export default function AdminResumeManager({ showToast }) {
  const [resume, setResume] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Upload/replace form state
  const [selectedFile, setSelectedFile] = useState(null)
  const [version, setVersion] = useState('1.0')
  const [validationError, setValidationError] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const loadResume = async () => {
    setIsLoading(true)
    try {
      const res = await getAdminResume()
      if (res.success && res.data) {
        setResume(res.data)
        setVersion(res.data.version || '1.1')
      } else {
        setResume(null)
      }
    } catch {
      showToast('error', 'Failed to retrieve resume details')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadResume()
  }, [])

  const handleFileChange = (e) => {
    setValidationError('')
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }

    // PDF only validation
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setValidationError('Only PDF documents are permitted.')
      setSelectedFile(null)
      return
    }

    // Max 10MB validation
    if (file.size > 10 * 1024 * 1024) {
      setValidationError('File exceeds the maximum 10MB limit.')
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  const handleUploadOrReplace = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      setValidationError('Please select a PDF file.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = resume
        ? await replaceAdminResume(selectedFile, version)
        : await uploadAdminResume(selectedFile, version)

      if (res.success) {
        showToast('success', resume ? 'Resume updated and replaced successfully' : 'New resume uploaded successfully')
        setSelectedFile(null)
        // reset file input
        const fileInput = document.getElementById('resume-file-input')
        if (fileInput) fileInput.value = ''
        loadResume()
      } else {
        showToast('error', res.error || 'Failed to upload resume')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsSubmitting(true)
    try {
      const res = await deleteAdminResume()
      if (res.success) {
        showToast('success', 'Active resume deleted successfully')
        setShowDeleteModal(false)
        loadResume()
      } else {
        showToast('error', res.error || 'Failed to delete resume')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB'
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div>
      {/* Current Active Resume Card */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>📄</span> Active Public Resume
            </h3>
            <p className="admin-card-desc">
              Exactly one active PDF resume is served to visitors through public endpoints
            </p>
          </div>
          <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadResume}>
            🔄 Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading resume metadata...</p>
          </div>
        ) : resume ? (
          <div
            style={{
              padding: '1.25rem',
              background: 'var(--bg-secondary, #0B1018)',
              borderRadius: 'var(--radius-md, 8px)',
              border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.5rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#EF4444',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                }}
              >
                PDF
              </div>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary, #F5F7FA)' }}>
                  {resume.fileName || resume.originalFileName || 'Active Resume.pdf'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748B)', marginTop: '0.2rem' }}>
                  Version: <strong style={{ color: 'var(--accent-primary, #22B8F0)' }}>{resume.version}</strong> • Size: {resume.formattedSize || formatFileSize(resume.fileSize ?? resume.fileSizeBytes)} • Uploaded: {resume.createdAt ? new Date(resume.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href={resolveBackendMediaUrl(resume.downloadUrl || '/api/v1/resume/download')}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn admin-btn-secondary admin-btn-sm"
              >
                📥 Download PDF
              </a>
              <button
                className="admin-btn admin-btn-danger admin-btn-sm"
                onClick={() => setShowDeleteModal(true)}
              >
                🗑️ Delete Resume
              </button>
            </div>
          </div>
        ) : (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">📂</div>
            <p>No active resume is currently uploaded in the system.</p>
          </div>
        )}
      </div>

      {/* Upload or Replace Form */}
      <div className="admin-card">
        <h3 className="admin-card-title" style={{ marginBottom: '0.5rem' }}>
          <span>📤</span> {resume ? 'Update / Replace Resume' : 'Upload New Resume'}
        </h3>
        <p className="admin-card-desc" style={{ marginBottom: '1.5rem' }}>
          Uploading will replace any active resume and automatically delete the previous file from storage. Only PDF files up to 10MB are permitted.
        </p>

        {validationError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              fontSize: '0.82rem',
              marginBottom: '1.25rem',
            }}
          >
            ⚠️ {validationError}
          </div>
        )}

        <form onSubmit={handleUploadOrReplace}>
          <div className="form-row" style={{ marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="resume-file-input">
                Select PDF File <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                id="resume-file-input"
                type="file"
                accept=".pdf,application/pdf"
                className="form-input"
                onChange={handleFileChange}
                required
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748B)', marginTop: '0.25rem', display: 'block' }}>
                Accepts .pdf format only, max size 10MB
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="resume-version">
                Resume Version Identifier
              </label>
              <input
                id="resume-version"
                type="text"
                className="form-input"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="e.g. 2.0, 2025.1, v3-Spring"
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748B)', marginTop: '0.25rem', display: 'block' }}>
                Optional version tag to keep track of revisions
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isSubmitting || !selectedFile}
            >
              {isSubmitting ? (
                <>
                  <span className="admin-spinner" style={{ width: '16px', height: '16px' }} />
                  <span>Processing Upload...</span>
                </>
              ) : resume ? (
                '🔄 Replace Existing Resume'
              ) : (
                '🚀 Upload New Resume'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '440px' }}>
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">Delete Active Resume?</h4>
              <button className="admin-modal-close" onClick={() => setShowDeleteModal(false)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to permanently delete the active resume? Public visitors will no longer be able to download the resume until a new PDF is uploaded.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Yes, Delete Resume'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
