import { useState, useEffect } from 'react'
import {
  getAdminDashboardSummary,
  getAdminContacts,
  updateAdminContactStatus,
  getAdminDashboardPhoto,
  resolveBackendMediaUrl,
} from '../services/api'

export default function AdminDashboardOverview({ onNavigate, showToast }) {
  const [summary, setSummary] = useState(null)
  const [dashboardPhoto, setDashboardPhoto] = useState(null)
  const [recentContacts, setRecentContacts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [sumRes, conRes, photoRes] = await Promise.all([
        getAdminDashboardSummary(),
        getAdminContacts({ page: 0, size: 5, sortBy: 'createdAt', direction: 'DESC' }),
        getAdminDashboardPhoto(),
      ])

      if (sumRes.success) setSummary(sumRes.data)
      if (conRes.success) setRecentContacts(conRes.data.content || [])
      if (photoRes.success) setDashboardPhoto(photoRes.data)
    } catch {
      showToast('error', 'Failed to fetch dashboard metrics')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleQuickStatusChange = async (uuid, newStatus) => {
    try {
      const res = await updateAdminContactStatus(uuid, newStatus)
      if (res.success) {
        showToast('success', `Message marked as ${newStatus}`)
        loadData()
      } else {
        showToast('error', res.error || 'Failed to update status')
      }
    } catch (err) {
      showToast('error', err.message)
    }
  }

  if (isLoading) {
    return (
      <div className="admin-empty-state">
        <span className="admin-spinner" style={{ width: '36px', height: '36px' }} />
        <p style={{ marginTop: '1rem' }}>Loading administration metrics...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        {/* Projects */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('projects')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              PROJECTS
            </span>
            <span style={{ fontSize: '1.2rem' }}>🚀</span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.totalProjects ?? 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.25rem' }}>
            {summary?.featuredProjects ?? 0} featured • Manage Projects →
          </div>
        </div>

        {/* Skills */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('skills')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              TECHNICAL SKILLS
            </span>
            <span style={{ fontSize: '1.2rem' }}>⚡</span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.totalSkills ?? 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.25rem' }}>
            Across 5 categories • Manage Skills →
          </div>
        </div>

        {/* Contacts */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('contacts')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              CONTACT INQUIRIES
            </span>
            <span style={{ fontSize: '1.2rem' }}>📬</span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.totalContacts ?? 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: (summary?.unreadContacts > 0 ? '#EF4444' : 'var(--text-muted, #64748B)'), marginTop: '0.25rem' }}>
            {summary?.unreadContacts ?? 0} unread / new • Review Messages →
          </div>
        </div>

        {/* Experience */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('experiences')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              EXPERIENCES
            </span>
            <span style={{ fontSize: '1.2rem' }}>💼</span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.totalExperiences ?? 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.25rem' }}>
            Work history & roles • Manage Experience →
          </div>
        </div>

        {/* Education */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('education')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              EDUCATION
            </span>
            <span style={{ fontSize: '1.2rem' }}>🎓</span>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.totalEducations ?? 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.25rem' }}>
            Degrees & institutes • Manage Education →
          </div>
        </div>

        {/* Resume */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('resume')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              RESUME PDF
            </span>
            <span style={{ fontSize: '1.2rem' }}>📄</span>
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '0.85rem', color: 'var(--text-primary, #F5F7FA)' }}>
            {summary?.hasActiveResume ? (
              <span className="status-pill status-active">ACTIVE ONLINE</span>
            ) : (
              <span className="status-pill" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#EF4444' }}>
                NONE UPLOADED
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.5rem' }}>
            Version {summary?.activeResumeVersion || '1.0'} • Manage Resume →
          </div>
        </div>

        {/* Dashboard Photo */}
        <div
          className="admin-card"
          style={{ marginBottom: 0, cursor: 'pointer' }}
          onClick={() => onNavigate('photo')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)', fontWeight: 600 }}>
              DASHBOARD PHOTO
            </span>
            <span style={{ fontSize: '1.2rem' }}>🖼️</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.65rem' }}>
            {(dashboardPhoto?.viewUrl || dashboardPhoto?.photoUrl) && (
              <img
                src={`${resolveBackendMediaUrl(dashboardPhoto.viewUrl || dashboardPhoto.photoUrl)}${
                  dashboardPhoto.updatedAt ? `?v=${encodeURIComponent(dashboardPhoto.updatedAt)}` : ''
                }`}
                alt="Dashboard portrait thumbnail"
                onError={(e) => {
                  const fallbackSrc = resolveBackendMediaUrl(dashboardPhoto.photoUrl)
                  if (fallbackSrc && e.currentTarget.dataset.fallbackApplied !== '1') {
                    e.currentTarget.dataset.fallbackApplied = '1'
                    e.currentTarget.src = fallbackSrc
                  }
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  border: '1px solid rgba(34, 184, 240, 0.35)',
                }}
              />
            )}
            <span className="status-pill status-active">LOCKED NON-DELETABLE</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary, #22B8F0)', marginTop: '0.45rem' }}>
            Update portrait photo →
          </div>
        </div>
      </div>

      {/* System Health & Architecture Summary */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>🛡️</span> Architecture & Security Health
            </h3>
            <p className="admin-card-desc">
              Spring Boot 3.3.4 modular monolith with MySQL relational persistence and Flyway versioning
            </p>
          </div>
          <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadData}>
            🔄 Refresh Metrics
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary, #0B1018)', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>SECURITY PROVIDER</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.2rem' }}>Spring Security 6 + JWT</div>
            <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.1rem' }}>HMAC-SHA512 Encrypted</div>
          </div>

          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary, #0B1018)', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>DATABASE MIGRATIONS</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.2rem' }}>Flyway Managed Schema</div>
            <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.1rem' }}>UUID v4 Primary Keys</div>
          </div>

          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary, #0B1018)', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>RESUME ENGINE</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.2rem' }}>Singleton Active Mode</div>
            <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.1rem' }}>PDF Validation & Auto-Cleanup</div>
          </div>

          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary, #0B1018)', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>VISITOR ANALYTICS</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.2rem' }}>
              {summary?.visitorHits?.toLocaleString() ?? '1,438'} Hits
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.1rem' }}>Live Endpoint Audited</div>
          </div>
        </div>
      </div>

      {/* Recent Contact Messages */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>📬</span> Recent Inquiries
            </h3>
            <p className="admin-card-desc">Latest public submissions through the portfolio contact form</p>
          </div>
          <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => onNavigate('contacts')}>
            View All Inquiries →
          </button>
        </div>

        {recentContacts.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">📭</div>
            <p>No contact inquiries received yet.</p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Email</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentContacts.map((contact) => (
                  <tr key={contact.id}>
                    <td style={{ fontWeight: 600 }}>{contact.name}</td>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.8rem' }}>{contact.email}</td>
                    <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {contact.subject || 'No subject'}
                    </td>
                    <td>
                      <span className={`status-pill status-${(contact.status || 'NEW').toLowerCase()}`}>
                        {contact.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748B)' }}>
                      {contact.createdAt ? new Date(contact.createdAt).toLocaleDateString() : 'Recent'}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', width: 'auto' }}
                        value={contact.status}
                        onChange={(e) => handleQuickStatusChange(contact.id, e.target.value)}
                      >
                        <option value="NEW">NEW</option>
                        <option value="READ">READ</option>
                        <option value="REPLIED">REPLIED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
