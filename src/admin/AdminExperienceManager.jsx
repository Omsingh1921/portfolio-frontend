import { useState, useEffect } from 'react'
import {
  getAdminExperiences,
  createAdminExperience,
  updateAdminExperience,
  deleteAdminExperience,
} from '../services/api'

export default function AdminExperienceManager({ showToast }) {
  const [experiences, setExperiences] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Form Fields
  const [formData, setFormData] = useState({
    company: '',
    designation: '',
    employmentType: 'Full-time',
    location: '',
    startDate: '',
    endDate: '',
    description: '',
    currentEmployment: false,
    technologies: '',
    displayOrder: 0,
  })

  // Delete modal
  const [deletingId, setDeletingId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const res = await getAdminExperiences()
      if (res.success && Array.isArray(res.data)) {
        setExperiences(res.data)
      } else {
        setExperiences([])
      }
    } catch {
      showToast('error', 'Failed to retrieve experience records')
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
      company: '',
      designation: '',
      employmentType: 'Full-time',
      location: '',
      startDate: '',
      endDate: '',
      description: '',
      currentEmployment: false,
      technologies: '',
      displayOrder: experiences.length + 1,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (exp) => {
    setEditingItem(exp)
    setFormData({
      company: exp.company || '',
      designation: exp.designation || '',
      employmentType: exp.employmentType || 'Full-time',
      location: exp.location || '',
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      description: exp.description || '',
      currentEmployment: Boolean(exp.currentEmployment),
      technologies: exp.technologies || '',
      displayOrder: exp.displayOrder ?? 0,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.company.trim()) {
      setFormError('Company name is required.')
      return
    }
    if (!formData.designation.trim()) {
      setFormError('Designation / Role is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder) || 0,
      }

      const res = editingItem
        ? await updateAdminExperience(editingItem.id, payload)
        : await createAdminExperience(payload)

      if (res.success) {
        showToast('success', editingItem ? 'Experience updated' : 'Experience added')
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
      const res = await deleteAdminExperience(deletingId)
      if (res.success) {
        showToast('success', 'Experience record deleted successfully')
        setDeletingId(null)
        loadData()
      } else {
        showToast('error', res.error || 'Failed to delete experience')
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
              <span>💼</span> Professional Experiences
            </h3>
            <p className="admin-card-desc">
              Manage work history, company details, tech stacks, and professional achievements
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadData}>
              🔄 Refresh
            </button>
            <button className="admin-btn admin-btn-primary admin-btn-sm" onClick={handleOpenAdd}>
              ➕ Add Experience
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading experiences...</p>
          </div>
        ) : experiences.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">💼</div>
            <p>No professional experiences recorded yet.</p>
            <button
              className="admin-btn admin-btn-primary admin-btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={handleOpenAdd}
            >
              Add First Experience
            </button>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Company</th>
                  <th>Role / Designation</th>
                  <th>Type & Location</th>
                  <th>Period</th>
                  <th>Tech Stack</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {experiences.map((exp) => (
                  <tr key={exp.id}>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-muted, #64748B)' }}>
                      #{exp.displayOrder ?? 0}
                    </td>
                    <td style={{ fontWeight: 600 }}>{exp.company}</td>
                    <td>{exp.designation}</td>
                    <td style={{ color: 'var(--text-secondary, #94A3B8)' }}>
                      {exp.employmentType || 'Full-time'} • {exp.location || 'Remote'}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.78rem' }}>
                      {exp.startDate || ''} {exp.endDate ? `– ${exp.endDate}` : exp.currentEmployment ? '– Present' : ''}
                    </td>
                    <td style={{ maxWidth: '200px' }}>
                      {(() => {
                        const techList = Array.isArray(exp.technologies)
                          ? exp.technologies.map((t) => String(t).trim()).filter(Boolean)
                          : typeof exp.technologies === 'string'
                            ? exp.technologies.split(',').map((t) => t.trim()).filter(Boolean)
                            : []
                        return techList.length > 0 ? (
                          techList.slice(0, 3).map((t) => (
                            <span key={t} className="tag-badge">
                              {t}
                            </span>
                          ))
                        ) : (
                          '—'
                        )
                      })()}
                    </td>
                    <td>
                      {exp.currentEmployment ? (
                        <span className="status-pill status-active">CURRENT</span>
                      ) : (
                        <span className="status-pill status-archived">PAST</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleOpenEdit(exp)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeletingId(exp.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">
                {editingItem ? 'Edit Experience' : 'Add Experience'}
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
                    <label className="form-label" htmlFor="exp-company">
                      Company Name <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      id="exp-company"
                      type="text"
                      className="form-input"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Acme Tech Solutions"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-designation">
                      Designation / Role <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      id="exp-designation"
                      type="text"
                      className="form-input"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      placeholder="e.g. Software Engineer / Full Stack Developer"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-type">
                      Employment Type
                    </label>
                    <select
                      id="exp-type"
                      className="form-select"
                      value={formData.employmentType}
                      onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-location">
                      Location / Mode
                    </label>
                    <input
                      id="exp-location"
                      type="text"
                      className="form-input"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g. Pune, India (Hybrid) or Remote"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-start">
                      Start Date
                    </label>
                    <input
                      id="exp-start"
                      type="text"
                      className="form-input"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      placeholder="e.g. Jul 2023"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-end">
                      End Date
                    </label>
                    <input
                      id="exp-end"
                      type="text"
                      className="form-input"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      placeholder="e.g. Present or Oct 2024"
                      disabled={formData.currentEmployment}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-checkbox-label">
                    <input
                      type="checkbox"
                      className="form-checkbox"
                      checked={formData.currentEmployment}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          currentEmployment: e.target.checked,
                          endDate: e.target.checked ? '' : formData.endDate,
                        })
                      }
                    />
                    <span>Currently working here</span>
                  </label>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-tech">
                      Technologies Used (Comma-separated)
                    </label>
                    <input
                      id="exp-tech"
                      type="text"
                      className="form-input"
                      value={formData.technologies}
                      onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                      placeholder="e.g. Java 21, Spring Boot, MySQL, Docker, React"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="exp-order">
                      Display Priority Order
                    </label>
                    <input
                      id="exp-order"
                      type="number"
                      className="form-input"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="exp-desc">
                    Responsibilities & Achievements
                  </label>
                  <textarea
                    id="exp-desc"
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Bullet points or summary of architecture designed, features built, performance improvements, etc."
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
                  {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Record'}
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
              <h4 className="admin-modal-title">Delete Experience Record?</h4>
              <button className="admin-modal-close" onClick={() => setDeletingId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to delete this experience entry? This change will reflect immediately across public portfolio endpoints.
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
