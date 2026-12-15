import { useState, useEffect } from 'react'
import {
  getAdminContacts,
  getAdminContactById,
  updateAdminContactStatus,
  deleteAdminContact,
} from '../services/api'

export default function AdminContactManager({ showToast }) {
  const [contacts, setContacts] = useState([])
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 10, totalPages: 1, totalElements: 0 })
  const [selectedStatus, setSelectedStatus] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [direction, setDirection] = useState('DESC')
  const [isLoading, setIsLoading] = useState(true)

  // Message detail view modal
  const [viewingContact, setViewingContact] = useState(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)

  // Delete confirmation modal
  const [deletingId, setDeletingId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadContacts = async (page = 0) => {
    setIsLoading(true)
    try {
      const res = await getAdminContacts({
        page,
        size: pageInfo.size,
        status: selectedStatus,
        sortBy,
        direction,
      })
      if (res.success && res.data) {
        setContacts(res.data.content || [])
        setPageInfo({
          page: res.data.number || 0,
          size: res.data.size || 10,
          totalPages: res.data.totalPages || 1,
          totalElements: res.data.totalElements || 0,
        })
      } else {
        setContacts([])
      }
    } catch {
      showToast('error', 'Failed to retrieve contact inquiries')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadContacts(0)
  }, [selectedStatus, sortBy, direction])

  const handleOpenDetail = async (uuid) => {
    setIsDetailLoading(true)
    try {
      const res = await getAdminContactById(uuid)
      if (res.success) {
        setViewingContact(res.data)
        // If message was NEW, auto-mark as READ
        if (res.data.status === 'NEW') {
          handleStatusChange(uuid, 'READ', false)
        }
      } else {
        showToast('error', res.error || 'Failed to fetch message details')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsDetailLoading(false)
    }
  }

  const handleStatusChange = async (uuid, newStatus, showToastAlert = true) => {
    try {
      const res = await updateAdminContactStatus(uuid, newStatus)
      if (res.success) {
        if (showToastAlert) showToast('success', `Status updated to ${newStatus}`)
        // update local list
        setContacts((prev) =>
          prev.map((c) => (c.id === uuid ? { ...c, status: newStatus } : c))
        )
        if (viewingContact && viewingContact.id === uuid) {
          setViewingContact((prev) => ({ ...prev, status: newStatus }))
        }
      } else {
        showToast('error', res.error || 'Failed to update status')
      }
    } catch (err) {
      showToast('error', err.message)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    setIsDeleting(true)
    try {
      const res = await deleteAdminContact(deletingId)
      if (res.success) {
        showToast('success', 'Message deleted successfully')
        setDeletingId(null)
        if (viewingContact && viewingContact.id === deletingId) {
          setViewingContact(null)
        }
        loadContacts(pageInfo.page)
      } else {
        showToast('error', res.error || 'Failed to delete message')
      }
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      {/* Filter and Control Bar */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3 className="admin-card-title">
              <span>📬</span> Inquiries & Messages
            </h3>
            <p className="admin-card-desc">
              Total {pageInfo.totalElements} contact submissions from public visitors
            </p>
          </div>

          {/* Filter options */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="form-select"
              style={{ width: 'auto', fontSize: '0.8rem' }}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="NEW">NEW</option>
              <option value="READ">READ</option>
              <option value="REPLIED">REPLIED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', fontSize: '0.8rem' }}
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
            >
              <option value="DESC">Newest First</option>
              <option value="ASC">Oldest First</option>
            </select>

            <button
              className="admin-btn admin-btn-secondary admin-btn-sm"
              onClick={() => loadContacts(pageInfo.page)}
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Contacts Table */}
        {isLoading ? (
          <div className="admin-empty-state">
            <span className="admin-spinner" />
            <p style={{ marginTop: '0.5rem' }}>Loading messages...</p>
          </div>
        ) : contacts.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">📭</div>
            <p>No messages found matching your filter criteria.</p>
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
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td style={{ fontWeight: 600 }}>{contact.name}</td>
                    <td style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.8rem' }}>{contact.email}</td>
                    <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {contact.subject || 'No subject'}
                    </td>
                    <td>
                      <span className={`status-pill status-${(contact.status || 'NEW').toLowerCase()}`}>
                        {contact.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748B)' }}>
                      {contact.createdAt ? new Date(contact.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => handleOpenDetail(contact.id)}
                        >
                          👁️ View
                        </button>
                        <select
                          className="form-select"
                          style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem', width: 'auto' }}
                          value={contact.status}
                          onChange={(e) => handleStatusChange(contact.id, e.target.value)}
                        >
                          <option value="NEW">NEW</option>
                          <option value="READ">READ</option>
                          <option value="REPLIED">REPLIED</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeletingId(contact.id)}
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

        {/* Pagination */}
        {pageInfo.totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              fontSize: '0.85rem',
              color: 'var(--text-muted, #64748B)',
            }}
          >
            <span>
              Page {pageInfo.page + 1} of {pageInfo.totalPages} ({pageInfo.totalElements} records)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="admin-btn admin-btn-secondary admin-btn-sm"
                disabled={pageInfo.page === 0}
                onClick={() => loadContacts(pageInfo.page - 1)}
              >
                ← Previous
              </button>
              <button
                className="admin-btn admin-btn-secondary admin-btn-sm"
                disabled={pageInfo.page >= pageInfo.totalPages - 1}
                onClick={() => loadContacts(pageInfo.page + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Message Detail View Modal */}
      {viewingContact && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">
                Message from {viewingContact.name}
              </h4>
              <button className="admin-modal-close" onClick={() => setViewingContact(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>SENDER EMAIL</div>
                  <a
                    href={`mailto:${viewingContact.email}`}
                    style={{ color: 'var(--accent-primary, #22B8F0)', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.88rem' }}
                  >
                    {viewingContact.email}
                  </a>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)' }}>RECEIVED AT</div>
                  <div style={{ fontSize: '0.88rem' }}>
                    {viewingContact.createdAt ? new Date(viewingContact.createdAt).toLocaleString() : 'N/A'}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)', marginBottom: '0.25rem' }}>
                  SUBJECT
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                  {viewingContact.subject || 'No subject'}
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748B)', marginBottom: '0.4rem' }}>
                  MESSAGE CONTENT
                </div>
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--bg-secondary, #0B1018)',
                    borderRadius: 'var(--radius-md, 8px)',
                    border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                    whiteSpace: 'pre-wrap',
                    fontSize: '0.9rem',
                    lineHeight: '1.6',
                  }}
                >
                  {viewingContact.message}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748B)' }}>Status:</span>
                  <select
                    className="form-select"
                    style={{ width: 'auto', padding: '0.35rem 0.65rem' }}
                    value={viewingContact.status}
                    onChange={(e) => handleStatusChange(viewingContact.id, e.target.value)}
                  >
                    <option value="NEW">NEW</option>
                    <option value="READ">READ</option>
                    <option value="REPLIED">REPLIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>

                <a
                  href={`mailto:${viewingContact.email}?subject=Re: ${encodeURIComponent(viewingContact.subject || 'Portfolio Inquiry')}`}
                  className="admin-btn admin-btn-primary admin-btn-sm"
                  onClick={() => handleStatusChange(viewingContact.id, 'REPLIED', false)}
                >
                  ✉️ Reply via Email
                </a>
              </div>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setViewingContact(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '420px' }}>
            <div className="admin-modal-header">
              <h4 className="admin-modal-title">Delete Message?</h4>
              <button className="admin-modal-close" onClick={() => setDeletingId(null)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary, #94A3B8)' }}>
                Are you sure you want to permanently delete this contact inquiry? This operation cannot be reversed.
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
