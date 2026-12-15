import { useState, useEffect } from 'react'
import {
  getAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
} from '../services/api'

function toStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

function toCommaString(value) {
  return toStringList(value).join(', ')
}

export default function AdminProjectManager({ showToast }) {
  const [projects, setProjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Add/Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    shortDescription: '',
    description: '',
    technologies: '',
    githubUrl: '',
    liveDemoUrl: '',
    thumbnailUrl: '',
    imageUrl: '',
    videoUrl: '',
    screenshots: '',
    featured: false,
    displayOrder: 0,
  })

  // Delete modal state
  const [deletingId, setDeletingId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const res = await getAdminProjects()
      if (res.success && Array.isArray(res.data)) {
        setProjects(res.data)
      } else {
        setProjects([])
      }
    } catch {
      showToast('error', 'Failed to retrieve project records')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenAdd = () => {
    setEditingItem(null)
    setFormData({
      title: '',
      subtitle: '',
      shortDescription: '',
      description: '',
      technologies: '',
      githubUrl: '',
      liveDemoUrl: '',
      thumbnailUrl: '',
      imageUrl: '',
      videoUrl: '',
      screenshots: '',
      featured: false,
      displayOrder: projects.length + 1,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (proj) => {
    setEditingItem(proj)
    setFormData({
      title: proj.title || '',
      subtitle: proj.subtitle || '',
      shortDescription: proj.shortDescription || '',
      description: proj.description || '',
      technologies: toCommaString(proj.technologies),
      githubUrl: proj.githubUrl || '',
      liveDemoUrl: proj.liveDemoUrl || '',
      thumbnailUrl: proj.thumbnailUrl || '',
      imageUrl: proj.imageUrl || '',
      videoUrl: toCommaString(proj.videoUrl),
      screenshots: toCommaString(proj.screenshots),
      featured: Boolean(proj.featured),
      displayOrder: proj.displayOrder ?? 0,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.title.trim()) {
      setFormError('Project title is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        technologies: [...new Set(toStringList(formData.technologies))],
        githubUrl: formData.githubUrl.trim(),
        liveDemoUrl: formData.liveDemoUrl.trim(),
        thumbnailUrl: formData.thumbnailUrl.trim(),
        imageUrl: formData.imageUrl.trim(),
        videoUrl: toStringList(formData.videoUrl),
        screenshots: toStringList(formData.screenshots),
        featured: Boolean(formData.featured),
        displayOrder: Math.max(0, Number(formData.displayOrder) || 0),
      }

      const res = editingItem
        ? await updateAdminProject(editingItem.id, payload)
        : await createAdminProject(payload)

      if (res.success) {
        showToast('success', editingItem ? 'Project updated' : 'Project added')
        setIsModalOpen(false)
        loadData()
      } else {
        setFormError(res.error || 'Operation failed')
      }
    } catch (err) {
      setFormError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    setIsDeleting(true)
    try {
      const res = await deleteAdminProject(deletingId)
      if (res.success) {
        showToast('success', 'Project deleted successfully')
        setDeletingId(null)
        loadData()
      } else {
        showToast('error', res.error || 'Failed to delete project')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>🚀</span> Showcase Projects
            </h3>
            <p className="admin-card-desc">
              Manage portfolio projects, live demo links, repository URLs, architectures, and media assets
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadData}>
              🔄 Refresh
            </button>
            <button className="admin-btn admin-btn-primary admin-btn-sm" onClick={handleOpenAdd}>
              ➕ Add Project
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">📁</div>
            <p>No projects recorded yet.</p>
            <button
              className="admin-btn admin-btn-primary admin-btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={handleOpenAdd}
            >
              Add First Project
            </button>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Thumbnail</th>
                  <th>Title & Subtitle</th>
                  <th>Technologies</th>
                  <th>Featured</th>
                  <th>Links</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((proj) => {
                  const techList = toStringList(proj.technologies)
                  return (
                  <tr key={proj.id}>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-muted, #64748B)' }}>
                      #{proj.displayOrder ?? 0}
                    </td>
                    <td>
                      <div
                        style={{
                          width: '56px',
                          height: '38px',
                          borderRadius: '6px',
                          background: 'var(--bg-secondary, #0B1018)',
                          border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          color: 'var(--text-muted, #64748B)',
                        }}
                      >
                        {proj.thumbnailUrl || proj.imageUrl ? (
                          <img
                            src={proj.thumbnailUrl || proj.imageUrl}
                            alt={proj.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                        ) : (
                          '💻'
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{proj.title}</div>
                      {proj.subtitle && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>
                          {proj.subtitle}
                        </div>
                      )}
                    </td>
                    <td style={{ maxWidth: '220px' }}>
                      {techList.length > 0 ? (
                        <>
                          {techList.slice(0, 3).map((t) => (
                            <span key={t} className="tag-badge">
                              {t}
                            </span>
                          ))}
                          {techList.length > 3 && (
                            <span className="tag-badge">+{techList.length - 3}</span>
                          )}
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {proj.featured ? (
                        <span className="status-pill status-active">FEATURED</span>
                      ) : (
                        <span className="status-pill status-archived">STANDARD</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem' }}>
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--accent-primary, #22B8F0)' }}
                            title="GitHub"
                          >
                            GitHub
                          </a>
                        )}
                        {proj.liveDemoUrl && (
                          <a
                            href={proj.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#10B981' }}
                            title="Live Demo"
                          >
                            Live
                          </a>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleOpenEdit(proj)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeletingId(proj.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '720px' }}>
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">
                {editingItem ? 'Edit Project' : 'Add New Project'}
              </h4>
              <button className="admin-modal-close" onClick={() => setIsModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="admin-modal-body">
                {formError && (
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md, 8px)',
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#F87171',
                      fontSize: '0.82rem',
                      marginBottom: '1rem',
                    }}
                  >
                    ⚠️ {formError}
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-title">
                      Project Title <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      className="form-input"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. Sales Tracker & Inventory System"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-subtitle">
                      Subtitle / Tagline
                    </label>
                    <input
                      id="proj-subtitle"
                      type="text"
                      className="form-input"
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      placeholder="e.g. Enterprise Spring Boot REST API & Analytics"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-tech">
                    Technologies / Tech Stack (Comma-separated)
                  </label>
                  <input
                    id="proj-tech"
                    type="text"
                    className="form-input"
                    value={formData.technologies}
                    onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                    placeholder="e.g. Java 21, Spring Boot, MySQL, Hibernate, JWT, React"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-github">
                      GitHub Repository URL
                    </label>
                    <input
                      id="proj-github"
                      type="url"
                      className="form-input"
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                      placeholder="https://github.com/..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-live">
                      Live Demo URL
                    </label>
                    <input
                      id="proj-live"
                      type="url"
                      className="form-input"
                      value={formData.liveDemoUrl}
                      onChange={(e) => setFormData({ ...formData, liveDemoUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-thumbnail">
                      Thumbnail Image URL
                    </label>
                    <input
                      id="proj-thumbnail"
                      type="text"
                      className="form-input"
                      value={formData.thumbnailUrl}
                      onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                      placeholder="https://... or /assets/..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-image">
                      Hero / Main Image URL
                    </label>
                    <input
                      id="proj-image"
                      type="text"
                      className="form-input"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://... or /assets/..."
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-video">
                      Demo Video URLs (Comma-separated)
                    </label>
                    <input
                      id="proj-video"
                      type="text"
                      className="form-input"
                      value={formData.videoUrl}
                      onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                      placeholder="https://video1.mp4, /uploads/demo.mp4"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-screenshots">
                      Additional Screenshots (Comma-separated)
                    </label>
                    <input
                      id="proj-screenshots"
                      type="text"
                      className="form-input"
                      value={formData.screenshots}
                      onChange={(e) => setFormData({ ...formData, screenshots: e.target.value })}
                      placeholder="https://img1.jpg, https://img2.jpg"
                    />
                  </div>
                </div>

                <div className="form-row" style={{ alignItems: 'center' }}>
                  <div className="form-group">
                    <label className="form-checkbox-label" style={{ marginTop: '0.5rem' }}>
                      <input
                        type="checkbox"
                        className="form-checkbox"
                        checked={formData.featured}
                        onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      />
                      <span>Featured Project (highlighted prominently)</span>
                    </label>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="proj-order">
                      Display Priority Order
                    </label>
                    <input
                      id="proj-order"
                      type="number"
                      className="form-input"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="proj-short-desc">
                    Short Description
                  </label>
                  <input
                    id="proj-short-desc"
                    type="text"
                    className="form-input"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief 1-2 sentence overview for cards and marquee"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="proj-desc">
                    Detailed Architecture & Specifications
                  </label>
                  <textarea
                    id="proj-desc"
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Comprehensive overview of architecture, databases, schemas, API endpoints, design patterns, and engineering highlights..."
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '420px' }}>
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">Delete Project?</h4>
              <button className="admin-modal-close" onClick={() => setDeletingId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to permanently delete this project? This change will reflect immediately on the public portfolio.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
