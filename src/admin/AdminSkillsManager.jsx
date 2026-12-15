import { useState, useEffect } from 'react'
import {
  getAdminSkills,
  createAdminSkill,
  updateAdminSkill,
  deleteAdminSkill,
} from '../services/api'

const SKILL_CATEGORIES = [
  'ALL',
  'LANGUAGES',
  'BACKEND',
  'FRONTEND',
  'DATABASE',
  'TOOLS',
  'ARCHITECTURE',
]

const PROFICIENCY_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']

export default function AdminSkillsManager({ showToast }) {
  const [skills, setSkills] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [isLoading, setIsLoading] = useState(true)

  // Add/Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    category: 'BACKEND',
    proficiencyLevel: 'INTERMEDIATE',
    icon: 'code',
    displayOrder: 0,
  })

  // Delete modal state
  const [deletingId, setDeletingId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async (cat = selectedCategory) => {
    setIsLoading(true)
    try {
      const categoryParam = cat === 'ALL' ? '' : cat
      const res = await getAdminSkills(categoryParam)
      if (res.success && Array.isArray(res.data)) {
        setSkills(res.data)
      } else {
        setSkills([])
      }
    } catch {
      showToast('error', 'Failed to retrieve skills')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData(selectedCategory)
  }, [selectedCategory])

  const handleOpenAdd = () => {
    setEditingItem(null)
    setFormData({
      name: '',
      category: selectedCategory === 'ALL' ? 'BACKEND' : selectedCategory,
      proficiencyLevel: 'INTERMEDIATE',
      icon: 'code',
      displayOrder: skills.length + 1,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (skill) => {
    setEditingItem(skill)
    setFormData({
      name: skill.name || '',
      category: skill.category || 'BACKEND',
      proficiencyLevel: skill.proficiencyLevel || 'INTERMEDIATE',
      icon: skill.icon || 'code',
      displayOrder: skill.displayOrder ?? 0,
    })
    setFormError('')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.name.trim()) {
      setFormError('Skill name is required.')
      return
    }
    if (!formData.category.trim()) {
      setFormError('Category is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder) || 0,
      }

      const res = editingItem
        ? await updateAdminSkill(editingItem.id, payload)
        : await createAdminSkill(payload)

      if (res.success) {
        showToast('success', editingItem ? 'Skill updated' : 'Skill added')
        setIsModalOpen(false)
        loadData(selectedCategory)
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
      const res = await deleteAdminSkill(deletingId)
      if (res.success) {
        showToast('success', 'Skill deleted successfully')
        setDeletingId(null)
        loadData(selectedCategory)
      } else {
        showToast('error', res.error || 'Failed to delete skill')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const getProficiencyBadgeStyle = (level) => {
    switch (level?.toUpperCase()) {
      case 'EXPERT':
        return { background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', border: '1px solid rgba(16, 185, 129, 0.3)' }
      case 'ADVANCED':
        return { background: 'rgba(59, 130, 246, 0.15)', color: '#60A5FA', border: '1px solid rgba(59, 130, 246, 0.3)' }
      case 'INTERMEDIATE':
        return { background: 'rgba(245, 158, 11, 0.15)', color: '#FBBF24', border: '1px solid rgba(245, 158, 11, 0.3)' }
      default:
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#94A3B8', border: '1px solid rgba(148, 163, 184, 0.3)' }
    }
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>⚡</span> Technical Skills Inventory
            </h3>
            <p className="admin-card-desc">
              Manage categorized skills, proficiency ratings, technology icons, and ordering
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => loadData(selectedCategory)}>
              🔄 Refresh
            </button>
            <button className="admin-btn admin-btn-primary admin-btn-sm" onClick={handleOpenAdd}>
              ➕ Add Skill
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            overflowX: 'auto',
            paddingBottom: '0.75rem',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
          }}
        >
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`admin-btn admin-btn-sm ${selectedCategory === cat ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full, 9999px)', fontSize: '0.75rem' }}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading skills...</p>
          </div>
        ) : skills.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">⚡</div>
            <p>No skills found in category &quot;{selectedCategory}&quot;.</p>
            <button
              className="admin-btn admin-btn-primary admin-btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={handleOpenAdd}
            >
              Add First Skill
            </button>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Skill Name</th>
                  <th>Category</th>
                  <th>Proficiency</th>
                  <th>Icon Identifier</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((skill) => (
                  <tr key={skill.id}>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-muted, #64748B)' }}>
                      #{skill.displayOrder ?? 0}
                    </td>
                    <td style={{ fontWeight: 600 }}>{skill.name}</td>
                    <td>
                      <span className="tag-badge" style={{ textTransform: 'uppercase' }}>
                        {skill.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className="status-pill"
                        style={getProficiencyBadgeStyle(skill.proficiencyLevel)}
                      >
                        {skill.proficiencyLevel || 'INTERMEDIATE'}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.8rem', color: 'var(--text-muted, #64748B)' }}>
                      {skill.icon || 'code'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleOpenEdit(skill)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeletingId(skill.id)}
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
                {editingItem ? 'Edit Technical Skill' : 'Add Technical Skill'}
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
                  <label className="form-label" htmlFor="skill-name">
                    Skill Name <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input
                    id="skill-name"
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Java, Spring Boot, MySQL, Docker, React"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-category">
                      Category <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <select
                      id="skill-category"
                      className="form-select"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="LANGUAGES">LANGUAGES</option>
                      <option value="BACKEND">BACKEND</option>
                      <option value="FRONTEND">FRONTEND</option>
                      <option value="DATABASE">DATABASE</option>
                      <option value="TOOLS">TOOLS</option>
                      <option value="ARCHITECTURE">ARCHITECTURE</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-level">
                      Proficiency Level
                    </label>
                    <select
                      id="skill-level"
                      className="form-select"
                      value={formData.proficiencyLevel}
                      onChange={(e) => setFormData({ ...formData, proficiencyLevel: e.target.value })}
                    >
                      {PROFICIENCY_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-icon">
                      Icon Name or Identifier
                    </label>
                    <input
                      id="skill-icon"
                      type="text"
                      className="form-input"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      placeholder="e.g. java, spring, database, code, react"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="skill-order">
                      Display Priority Order
                    </label>
                    <input
                      id="skill-order"
                      type="number"
                      className="form-input"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    />
                  </div>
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
                  {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Skill'}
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
              <h4 className="admin-modal-title">Delete Skill?</h4>
              <button className="admin-modal-close" onClick={() => setDeletingId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to delete this technical skill? It will be removed from categorized skills on the public portfolio.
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
