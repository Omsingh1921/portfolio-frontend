import { useState, useEffect } from 'react'
import {
  getAdminDashboardPhoto,
  updateAdminDashboardPhoto,
  updateAdminDashboardPhotoUrl,
  resolveBackendMediaUrl,
} from '../services/api'

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
const MAX_IMAGE_BYTES = 10 * 1024 * 1024

export default function AdminPhotoManager({ showToast }) {
  const [photo, setPhoto] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [photoUrlInput, setPhotoUrlInput] = useState('')
  const [validationError, setValidationError] = useState('')
  const [urlError, setUrlError] = useState('')
  const [cacheNonce, setCacheNonce] = useState(Date.now())

  const loadPhoto = async () => {
    setIsLoading(true)
    try {
      const res = await getAdminDashboardPhoto()
      if (res.success && res.data) {
        setPhoto(res.data)
        setPhotoUrlInput(res.data.photoUrl || '')
        setCacheNonce(Date.now())
      } else {
        showToast('error', res.error || 'Failed to fetch dashboard photo details')
      }
    } catch {
      showToast('error', 'Failed to fetch dashboard photo details')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPhoto()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(selectedFile)
    setPreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [selectedFile])

  const handleFileChange = (e) => {
    setValidationError('')
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }

    const lowerName = file.name.toLowerCase()
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    const hasValidMime = !file.type || file.type.startsWith('image/')
    if (!hasValidExt || !hasValidMime) {
      setValidationError('Only .jpg, .jpeg, .png, .webp, or .gif image files are permitted.')
      setSelectedFile(null)
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError('Photo exceeds the maximum 10MB file size limit.')
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  const handleUploadUpdate = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      setValidationError('Please select a new portrait photo to update.')
      return
    }

    setIsSubmitting(true)
    setValidationError('')
    try {
      const res = await updateAdminDashboardPhoto(selectedFile)
      if (res.success && res.data) {
        setPhoto(res.data)
        setPhotoUrlInput(res.data.photoUrl || '')
        setSelectedFile(null)
        setCacheNonce(Date.now())
        const fileInput = document.getElementById('dashboard-photo-file-input')
        if (fileInput) fileInput.value = ''
        showToast('success', 'Dashboard photo updated successfully')
      } else {
        showToast('error', res.error || 'Failed to update dashboard photo')
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to update dashboard photo')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUrlUpdate = async (e) => {
    e.preventDefault()
    const trimmed = photoUrlInput.trim()
    if (!trimmed) {
      setUrlError('Photo URL cannot be blank or removed.')
      return
    }
    if (!/^https?:\/\/\S+$/i.test(trimmed) && !/^\/(?!\/)\S*$/.test(trimmed)) {
      setUrlError('Enter a valid http(s):// URL or relative /path.')
      return
    }

    setIsSubmitting(true)
    setUrlError('')
    try {
      const res = await updateAdminDashboardPhotoUrl(trimmed)
      if (res.success && res.data) {
        setPhoto(res.data)
        setPhotoUrlInput(res.data.photoUrl || trimmed)
        setCacheNonce(Date.now())
        showToast('success', 'Dashboard photo URL updated successfully')
      } else {
        showToast('error', res.error || 'Failed to update dashboard photo URL')
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to update dashboard photo URL')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resolvedPhotoUrl = resolveBackendMediaUrl(photo?.photoUrl)
  const resolvedViewUrl = resolveBackendMediaUrl(photo?.viewUrl)
  const currentSrc = photo
    ? `${resolvedViewUrl || resolvedPhotoUrl}?v=${cacheNonce}`
    : ''

  return (
    <div>
      {/* Current Active Dashboard Photo Card */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>🖼️</span> Active Dashboard Portrait Photo
            </h3>
            <p className="admin-card-desc">
              Displayed on the Hero, About, and Experience sections via{' '}
              <code>GET /api/v1/dashboard/photo</code>. Update anytime — deletion is permanently disabled.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <span className="status-pill status-active">🔒 Update-Only • No Delete</span>
            <button
              type="button"
              className="admin-btn admin-btn-secondary admin-btn-sm"
              onClick={loadPhoto}
              disabled={isLoading || isSubmitting}
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading dashboard photo metadata...</p>
          </div>
        ) : photo ? (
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
            }}
          >
            <img
              src={currentSrc}
              alt="Current dashboard portrait"
              onError={(e) => {
                if (resolvedPhotoUrl && e.currentTarget.dataset.fallbackApplied !== '1') {
                  e.currentTarget.dataset.fallbackApplied = '1'
                  e.currentTarget.src = resolvedPhotoUrl
                }
              }}
              style={{
                width: '132px',
                height: '156px',
                objectFit: 'cover',
                objectPosition: 'center top',
                borderRadius: '12px',
                border: '2px solid rgba(34, 184, 240, 0.35)',
                background: '#0F172A',
              }}
            />

            <div style={{ flex: 1, minWidth: '240px', display: 'grid', gap: '0.55rem' }}>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary, #F5F7FA)' }}>
                {photo.fileName || 'Dashboard Portrait'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', wordBreak: 'break-all' }}>
                <strong>Stored Path:</strong> <code>{photo.photoUrl}</code>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)' }}>
                <strong>Image Stream API:</strong> <code>{photo.viewUrl}</code>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                <span className="tag-badge">Provider: {photo.storageProvider || 'local'}</span>
                <span className="tag-badge">Type: {photo.contentType || 'image/png'}</span>
                <span className="tag-badge">
                  Updated: {photo.updatedAt ? new Date(photo.updatedAt).toLocaleString() : 'Seeded'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="admin-empty-state">
            <p>Unable to load current dashboard photo metadata.</p>
          </div>
        )}
      </div>

      {/* Upload & Replace Photo Form */}
      <div className="admin-card">
        <h3 className="admin-card-title" style={{ marginBottom: '0.4rem' }}>
          <span>📤</span> Update Dashboard Photo (File Upload)
        </h3>
        <p className="admin-card-desc" style={{ marginBottom: '1.25rem' }}>
          Select any new image (.png, .jpg, .jpeg, .webp, .gif up to 10MB). Every update automatically replaces the active portrait photo without ever deleting availability.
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
              marginBottom: '1.15rem',
            }}
          >
            ⚠️ {validationError}
          </div>
        )}

        <form onSubmit={handleUploadUpdate}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '260px', marginBottom: 0 }}>
              <label className="form-label" htmlFor="dashboard-photo-file-input">
                Choose New Portrait Image <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                id="dashboard-photo-file-input"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                className="form-input"
                onChange={handleFileChange}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748B)', marginTop: '0.35rem', display: 'block' }}>
                Calls <code>PUT /api/v1/admin/dashboard/photo</code> • Automatically cleans up older uploaded copies after saving
              </span>
            </div>

            {previewUrl && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-primary, #22B8F0)', marginBottom: '0.35rem', fontWeight: 600 }}>
                  NEW PHOTO PREVIEW
                </div>
                <img
                  src={previewUrl}
                  alt="New dashboard photo preview"
                  style={{
                    width: '104px',
                    height: '122px',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    borderRadius: '10px',
                    border: '2px solid var(--accent-primary, #22B8F0)',
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isSubmitting || !selectedFile}
            >
              {isSubmitting ? (
                <>
                  <span className="admin-spinner" style={{ width: '16px', height: '16px' }} />
                  <span>Updating Photo...</span>
                </>
              ) : (
                '🔄 Update Dashboard Photo'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Optional URL Replace Form (Blank rejected) */}
      <div className="admin-card">
        <h3 className="admin-card-title" style={{ marginBottom: '0.4rem' }}>
          <span>🔗</span> Update via Direct Image URL
        </h3>
        <p className="admin-card-desc" style={{ marginBottom: '1rem' }}>
          Optionally switch the dashboard photo to a hosted Cloudinary/CDN URL via <code>PATCH /api/v1/admin/dashboard/photo</code>. Blank URLs are rejected.
        </p>

        {urlError && (
          <div
            style={{
              padding: '0.65rem 1rem',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              fontSize: '0.82rem',
              marginBottom: '1rem',
            }}
          >
            ⚠️ {urlError}
          </div>
        )}

        <form onSubmit={handleUrlUpdate} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: '240px' }}
            value={photoUrlInput}
            onChange={(e) => {
              setUrlError('')
              setPhotoUrlInput(e.target.value)
            }}
            placeholder="https://... or /photo/1782923021949.png"
          />
          <button
            type="submit"
            className="admin-btn admin-btn-secondary"
            disabled={isSubmitting || !photoUrlInput.trim()}
          >
            Save Photo URL
          </button>
        </form>
      </div>
    </div>
  )
}
