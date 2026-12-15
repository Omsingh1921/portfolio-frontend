import { useState, useEffect } from 'react'
import {
  getAdminEducation,
  createAdminEducation,
  updateAdminEducation,
  deleteAdminEducation,
} from '../services/api'

export default function AdminEducationManager({ showToast }) {
  const [educations, setEducations] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Add/Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Form Fields
  const [formData, setFormData] = useState({
    institution: '',
    degree: '',
    fieldOfStudy: '',
    startDate: '',
    endDate: '',
    grade: '',
    description: '',
    currentlyStudying: false,
    displayOrder: 0,
  })

  // Delete modal state
  const [deletingId, setDeletingId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const res = await getAdminEducation()
      if (res.success && Array.isArray(res.data)) {
        setEducations(res.data)
      } else {
        setEducations([])
      }
    } catch {
      showToast('error', 'Failed to load education records')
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
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      grade: '',
      description: '',
      currentlyStudying: false,
      displayOrder: educations.length + 1,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (edu) => {
    setEditingItem(edu)
    setFormData({
      institution: edu.institution || '',
      degree: edu.degree || '',
      fieldOfStudy: edu.fieldOfStudy || '',
      startDate: edu.startDate || '',
      endDate: edu.endDate || '',
      grade: edu.grade || '',
      description: edu.description || '',
      currentlyStudying: Boolean(edu.currentlyStudying),
      displayOrder: edu.displayOrder ?? 0,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.institution.trim()) {
      setFormError('Institution name is required.')
      return
    }
    if (!formData.degree.trim()) {
      setFormError('Degree is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder) || 0,
      }

      const res = editingItem
        ? await updateAdminEducation(editingItem.id, payload)
        : await createAdminEducation(payload)

      if (res.success) {
        showToast('success', editingItem ? 'Education record updated' : 'Education record added')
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
      const res = await deleteAdminEducation(deletingId)
      if (res.success) {
        showToast('success', 'Education record deleted successfully')
        setDeletingId(null)
        loadData()
      } else {
        showToast('error', res.error || 'Failed to delete education')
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
              <span>🎓</span> Education History
            </h3>
            <p className="admin-card-desc">
              Manage degrees, universities, certifications, and academic qualifications
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadData}>
              🔄 Refresh
            </button>
            <button className="admin-btn admin-btn-primary admin-btn-sm" onClick={handleOpenAdd}>
              ➕ Add Education
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading education records...</p>
          </div>
        ) : educations.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">🎓</div>
            <p>No education records currently added.</p>
            <button
              className="admin-btn admin-btn-primary admin-btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={handleOpenAdd}
            >
              Add First Education Record
            </button>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Institution</th>
                  <th>Degree / Program</th>
                  <th>Field of Study</th>
                  <th>Period</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {educations.map((edu) => (
                  <tr key={edu.id}>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-muted, #64748B)' }}>
                      #{edu.displayOrder ?? 0}
                    </td>
                    <td style={{ fontWeight: 600 }}>{edu.institution}</td>
                    <td>{edu.degree}</td>
                    <td style={{ color: 'var(--text-secondary, #94A3B8)' }}>{edu.fieldOfStudy || '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.78rem' }}>
                      {edu.startDate || ''} {edu.endDate ? `– ${edu.endDate}` : edu.currentlyStudying ? '– Present' : ''}
                    </td>
                    <td>{edu.grade || '—'}</td>
                    <td>
                      {edu.currentlyStudying ? (
                        <span className="status-pill status-active">ENROLLED</span>
                      ) : (
                        <span className="status-pill status-archived">COMPLETED</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleOpenEdit(edu)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeletingId(edu.id)}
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
                {editingItem ? 'Edit Education Record' : 'Add Education Record'}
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

                <div className="form-group">
                  <label className="form-label" htmlFor="edu-institution">
                    Institution / University Name <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    id="edu-institution"
                    type="text"
                    className="form-input"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    placeholder="e.g. Pune Institute of Computer Technology"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-degree">
                      Degree / Qualification <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      id="edu-degree"
                      type="text"
                      className="form-input"
                      value={formData.degree}
                      onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                      placeholder="e.g. Bachelor of Engineering"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-field">
                      Field of Study
                    </label>
                    <input
                      id="edu-field"
                      type="text"
                      className="form-input"
                      value={formData.fieldOfStudy}
                      onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                      placeholder="e.g. Computer Engineering"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-start">
                      Start Date / Year
                    </label>
                    <input
                      id="edu-start"
                      type="text"
                      className="form-input"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      placeholder="e.g. Aug 2020 or 2020"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-end">
                      End Date / Year
                    </label>
                    <input
                      id="edu-end"
                      type="text"
                      className="form-input"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      placeholder="e.g. Jun 2024 or 2024"
                      disabled={formData.currentlyStudying}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-grade">
                      Grade / CGPA
                    </label>
                    <input
                      id="edu-grade"
                      type="text"
                      className="form-input"
                      value={formData.grade}
                      onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                      placeholder="e.g. 8.85 CGPA / First Class with Distinction"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edu-order">
                      Display Priority Order
                    </label>
                    <input
                      id="edu-order"
                      type="number"
                      className="form-input"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-checkbox-label">
                    <input
                      type="checkbox"
                      className="form-checkbox"
                      checked={formData.currentlyStudying}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          currentlyStudying: e.target.checked,
                          endDate: e.target.checked ? '' : formData.endDate,
                        })
                      }
                    />
                    <span>Currently studying / enrolled here</span>
                  </label>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="edu-desc">
                    Description & Highlights
                  </label>
                  <textarea
                    id="edu-desc"
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Key coursework, achievements, capstone projects, or honors..."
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
              <h4 className="admin-modal-title">Delete Education Record?</h4>
              <button className="admin-modal-close" onClick={() => setDeletingId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to delete this education entry? This change will reflect immediately on the public portfolio.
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
