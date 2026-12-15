import { useState, useEffect } from 'react'
import {
  adminLogin,
  adminLogout,
  getAdminSession,
  uploadMediaFile,
  updateProject,
  getMediaStorageStatus,
} from '../services/api'

export default function AdminMediaManagerModal({
  isOpen,
  onClose,
  projects = [],
  onProjectUpdated,
}) {
  const [session, setSession] = useState(getAdminSession())
  const [loginForm, setLoginForm] = useState({ username: 'omthakur', password: '' })
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [mediaStorageInfo, setMediaStorageInfo] = useState({ provider: 'local', cloudinaryConfigured: false })

  // Upload state
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [uploadError, setUploadError] = useState('')

  // Project update state
  const [selectedProjectId, setSelectedProjectId] = useState(() => projects[0]?.id || 'sales-tracker')
  const [targetImageUrl, setTargetImageUrl] = useState(() => {
    const initProj = projects.find((p) => p.id === (projects[0]?.id || 'sales-tracker'))
    return initProj?.imageUrl || ''
  })
  const [targetVideoUrl, setTargetVideoUrl] = useState(() => {
    const initProj = projects.find((p) => p.id === (projects[0]?.id || 'sales-tracker'))
    return initProj?.videoUrl || ''
  })
  const [isUpdatingProject, setIsUpdatingProject] = useState(false)
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState('')
  const [updateErrorMsg, setUpdateErrorMsg] = useState('')

  const handleProjectSelectionChange = (newId) => {
    setSelectedProjectId(newId)
    const current = projects.find((p) => p.id === newId)
    if (current) {
      setTargetImageUrl(current.imageUrl || '')
      setTargetVideoUrl(current.videoUrl || '')
    } else {
      setTargetImageUrl('')
      setTargetVideoUrl('')
    }
  }

  // ESC key handler & load storage config
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
      getMediaStorageStatus().then((info) => {
        if (info) setMediaStorageInfo(info)
      })
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginError('')
    setIsLoggingIn(true)
    const result = await adminLogin(loginForm.username, loginForm.password)
    setIsLoggingIn(false)
    if (result.success) {
      setSession(getAdminSession())
    } else {
      setLoginError(result.error || 'Login failed')
    }
  }

  const handleLogout = () => {
    adminLogout()
    setSession(null)
    setUploadResult(null)
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
      setUploadError('')
    }
  }

  const handleUploadSubmit = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      setUploadError('Please select an image or video file first')
      return
    }

    setIsUploading(true)
    setUploadError('')
    const res = await uploadMediaFile(selectedFile)
    setIsUploading(false)

    if (res.success && res.data) {
      setUploadResult(res.data)
      if (res.data.mediaType === 'video') {
        setTargetVideoUrl(res.data.url)
      } else {
        setTargetImageUrl(res.data.url)
      }
    } else {
      setUploadError(res.message || 'File upload failed. Ensure server is online.')
    }
  }

  const handleUpdateProjectSubmit = async (e) => {
    e.preventDefault()
    setIsUpdatingProject(true)
    setUpdateSuccessMsg('')
    setUpdateErrorMsg('')

    const payload = {}
    if (targetImageUrl !== undefined) payload.imageUrl = targetImageUrl.trim()
    if (targetVideoUrl !== undefined) payload.videoUrl = targetVideoUrl.trim()

    const res = await updateProject(selectedProjectId, payload)
    setIsUpdatingProject(false)

    if (res.success) {
      setUpdateSuccessMsg(`Successfully updated project "${selectedProjectId}"!`)
      if (onProjectUpdated) {
        onProjectUpdated()
      }
    } else {
      setUpdateErrorMsg(res.message || 'Failed to update project')
    }
  }

  return (
    <div
      className="admin-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Admin Media & Project Manager"
    >
      <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="admin-modal-header">
          <div className="admin-header-title-group">
            <span className="admin-badge">ADMIN CONTROL</span>
            <h3 className="admin-modal-title">Media & Project Manager</h3>
            <p className="admin-modal-sub">
              Upload images, showcase videos, and dynamically bind them to portfolio projects.
            </p>
          </div>
          <button
            type="button"
            className="admin-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="admin-modal-body">
          {/* If NOT logged in, show Auth form */}
          {!session ? (
            <div className="admin-auth-box">
              <h4 className="admin-section-heading">Authenticate with Spring Security</h4>
              <p className="admin-auth-info">
                Enter your admin credentials to upload images/videos and modify project data.
              </p>
              {loginError && <div className="admin-alert error">{loginError}</div>}
              <form onSubmit={handleLoginSubmit} className="admin-form">
                <div className="admin-form-group">
                  <label htmlFor="admin-username">Username</label>
                  <input
                    id="admin-username"
                    type="text"
                    className="admin-input"
                    value={loginForm.username}
                    onChange={(e) =>
                      setLoginForm((prev) => ({ ...prev, username: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-password">Password (Default: admin123)</label>
                  <input
                    id="admin-password"
                    type="password"
                    className="admin-input"
                    placeholder="Enter password..."
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary admin-submit-btn"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? 'Authenticating...' : 'Sign In as Admin'}
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Authenticated header badge */}
              <div className="admin-session-bar">
                <div className="admin-user-pill">
                  <span className="user-dot" />
                  <span>
                    Logged in as <strong>{session.user || 'omthakur'}</strong> (ROLE_ADMIN)
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </div>

              {/* 1. File Upload Section */}
              <div className="admin-section-panel">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h4 className="admin-panel-title" style={{ margin: 0 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>1. Upload Media File (Images & Videos)</span>
                  </h4>
                  {mediaStorageInfo.cloudinaryConfigured ? (
                    <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', border: '1px solid rgba(6, 182, 212, 0.35)', fontWeight: 600 }}>
                      ☁️ Cloudinary CDN: Active
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)', background: 'rgba(148, 163, 184, 0.12)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', fontWeight: 600 }}>
                      📁 Local Storage (Cloudinary Ready)
                    </span>
                  )}
                </div>
                <p className="admin-panel-sub">
                  Supports .png, .jpg, .webp, .svg images, and .mp4, .webm, .mov videos. {mediaStorageInfo.cloudinaryConfigured ? 'Uploaded directly to Cloudinary global CDN.' : 'Stored locally on server under /uploads/.'}
                </p>

                {uploadError && <div className="admin-alert error">{uploadError}</div>}

                <form onSubmit={handleUploadSubmit} className="admin-upload-form">
                  <div className="admin-file-picker-wrap">
                    <input
                      id="media-file-input"
                      type="file"
                      className="admin-file-input"
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                    />
                    <label htmlFor="media-file-input" className="admin-file-label">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span>
                        {selectedFile
                          ? `Selected: ${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)`
                          : 'Click to select Image or Video file'}
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary admin-upload-btn"
                    disabled={!selectedFile || isUploading}
                  >
                    {isUploading ? (
                      <span>Uploading to {mediaStorageInfo.cloudinaryConfigured ? 'Cloudinary' : 'Server'}...</span>
                    ) : (
                      <span>Upload to {mediaStorageInfo.cloudinaryConfigured ? 'Cloudinary CDN' : 'Backend'}</span>
                    )}
                  </button>
                </form>

                {/* Upload Result Preview */}
                {uploadResult && (
                  <div className="admin-upload-preview-card">
                    <div className="preview-info-row">
                      <span className="preview-tag">
                        UPLOADED: {uploadResult.mediaType?.toUpperCase()} {uploadResult.storageProvider === 'cloudinary' ? '• ☁️ CLOUDINARY' : '• 📁 LOCAL'}
                      </span>
                      <code className="preview-url">{uploadResult.url}</code>
                    </div>

                    {uploadResult.mediaType === 'video' ? (
                      <video
                        src={uploadResult.url}
                        className="admin-media-preview-player"
                        controls
                        muted
                      />
                    ) : (
                      <img
                        src={uploadResult.url}
                        alt="Uploaded preview"
                        className="admin-media-preview-img"
                      />
                    )}
                    <p className="preview-auto-assigned">
                      ✓ Auto-filled into the target project form below!
                    </p>
                  </div>
                )}
              </div>

              {/* 2. Bind to Project Section */}
              <div className="admin-section-panel">
                <h4 className="admin-panel-title">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                  <span>2. Assign Media to Portfolio Project</span>
                </h4>

                {updateSuccessMsg && (
                  <div className="admin-alert success">{updateSuccessMsg}</div>
                )}
                {updateErrorMsg && (
                  <div className="admin-alert error">{updateErrorMsg}</div>
                )}

                <form onSubmit={handleUpdateProjectSubmit} className="admin-form">
                  <div className="admin-form-group">
                    <label htmlFor="target-project-select">Target Project</label>
                    <select
                      id="target-project-select"
                      className="admin-input"
                      value={selectedProjectId}
                      onChange={(e) => handleProjectSelectionChange(e.target.value)}
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.featured ? '(Featured)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="target-image-url">Image URL / Path</label>
                    <input
                      id="target-image-url"
                      type="text"
                      className="admin-input"
                      placeholder="e.g. /uploads/image.png or /projects/sales-tracker/dashboard.png"
                      value={targetImageUrl}
                      onChange={(e) => setTargetImageUrl(e.target.value)}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="target-video-url">
                      Video URL (Uploaded /uploads/... MP4/WebM OR YouTube / Loom link)
                    </label>
                    <input
                      id="target-video-url"
                      type="text"
                      className="admin-input"
                      placeholder="e.g. /uploads/demo.mp4 or https://www.youtube.com/watch?v=..."
                      value={targetVideoUrl}
                      onChange={(e) => setTargetVideoUrl(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary admin-submit-btn"
                    disabled={isUpdatingProject}
                  >
                    {isUpdatingProject ? 'Saving Changes...' : 'Save & Update Project Media'}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
