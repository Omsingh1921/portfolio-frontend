import { Component, useState, useEffect } from 'react'
import {
  getAdminSession,
  adminLogout,
  subscribeToApiLatency,
  getLatestApiLatency,
  pingBackend,
  getAdminContacts,
} from '../services/api'
import AdminDashboardOverview from './AdminDashboardOverview'
import AdminPhotoManager from './AdminPhotoManager'
import AdminResumeManager from './AdminResumeManager'
import AdminContactManager from './AdminContactManager'
import AdminEducationManager from './AdminEducationManager'
import AdminExperienceManager from './AdminExperienceManager'
import AdminProjectManager from './AdminProjectManager'
import AdminSkillsManager from './AdminSkillsManager'
import './AdminLayout.css'

class AdminTabErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="admin-card">
          <div className="admin-empty-state">
            <div className="admin-empty-icon">⚠️</div>
            <h3 style={{ margin: '0.5rem 0', color: 'var(--text-primary, #F5F7FA)' }}>
              Failed to render this admin section
            </h3>
            <p style={{ margin: '0 0 1rem', color: 'var(--text-muted, #94A3B8)', fontSize: '0.85rem' }}>
              {this.state.error.message || 'An unexpected rendering error occurred.'}
            </p>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={() => this.setState({ error: null })}
            >
              Retry Section
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function AdminLayout({ onExitAdmin, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [session, setSession] = useState(getAdminSession())
  const [latency, setLatency] = useState(getLatestApiLatency())
  const [unreadCount, setUnreadCount] = useState(0)
  const [toasts, setToasts] = useState([])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Subscribe to latency updates and unread inquiries count
  useEffect(() => {
    const unsub = subscribeToApiLatency(setLatency)
    pingBackend()

    const fetchUnread = async () => {
      try {
        const res = await getAdminContacts({ page: 0, size: 1, status: 'NEW' })
        if (res.success && res.data) {
          setUnreadCount(res.data.totalElements || 0)
        }
      } catch {
        // silent
      }
    }
    fetchUnread()
    const timer = setInterval(() => {
      pingBackend()
      fetchUnread()
    }, 15000)

    return () => {
      unsub()
      clearInterval(timer)
    }
  }, [])

  const showToast = (type, message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, type, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }

  const handleLogoutClick = () => {
    adminLogout()
    if (onLogout) onLogout()
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: '📊' },
    { id: 'photo', label: 'Dashboard Photo', icon: '🖼️' },
    { id: 'resume', label: 'Resume PDF', icon: '📄' },
    { id: 'contacts', label: 'Contact Messages', icon: '📬', badge: unreadCount > 0 ? unreadCount : null },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'experiences', label: 'Experiences', icon: '💼' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'skills', label: 'Technical Skills', icon: '⚡' },
  ]

  const getPageTitle = () => {
    const found = navItems.find((item) => item.id === activeTab)
    return found ? found.label : 'Admin Control Center'
  }

  return (
    <div className="admin-root">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-brand">
            <div className="admin-brand-icon">Ω</div>
            <div className="admin-brand-title">
              <span>OM THAKUR</span>
              <span className="admin-brand-sub">Management Suite</span>
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id)
                setIsMobileMenuOpen(false)
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && <span className="admin-badge-count">{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              {(session?.fullName || 'Admin').charAt(0).toUpperCase()}
            </div>
            <div className="admin-user-details">
              <span className="admin-user-name">{session?.fullName || 'Om Thakur'}</span>
              <span className="admin-user-role">{session?.role || 'ROLE_ADMIN'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="admin-btn admin-btn-secondary admin-btn-sm"
              style={{ flex: 1 }}
              onClick={onExitAdmin}
            >
              🌐 Portfolio
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-danger admin-btn-sm"
              onClick={handleLogoutClick}
              title="Logout"
            >
              🚪 Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrap">
        {/* Top Sticky Bar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-btn admin-btn-secondary admin-btn-sm"
              style={{ display: 'none' }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              ☰
            </button>
            <h2 className="admin-page-title">{getPageTitle()}</h2>
          </div>

          <div className="admin-topbar-right">
            {/* Live Backend Connection Status Pill */}
            <div className="admin-pill-status">
              <span className={`admin-status-dot ${latency.isOnline ? '' : 'offline'}`} />
              <span>
                {latency.isOnline
                  ? `REST API: ${latency.latencyMs}ms (${latency.serverTimeMs})`
                  : 'Backend Disconnected'}
              </span>
            </div>

            <button
              className="admin-btn admin-btn-secondary admin-btn-sm"
              onClick={onExitAdmin}
            >
              👁️ View Live Portfolio
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="admin-content">
          <AdminTabErrorBoundary key={activeTab}>
            {activeTab === 'overview' && (
              <AdminDashboardOverview onNavigate={setActiveTab} showToast={showToast} />
            )}
            {activeTab === 'photo' && <AdminPhotoManager showToast={showToast} />}
            {activeTab === 'resume' && <AdminResumeManager showToast={showToast} />}
            {activeTab === 'contacts' && <AdminContactManager showToast={showToast} />}
            {activeTab === 'education' && <AdminEducationManager showToast={showToast} />}
            {activeTab === 'experiences' && <AdminExperienceManager showToast={showToast} />}
            {activeTab === 'projects' && <AdminProjectManager showToast={showToast} />}
            {activeTab === 'skills' && <AdminSkillsManager showToast={showToast} />}
          </AdminTabErrorBoundary>
        </main>
      </div>

      {/* Global Toast Notifications */}
      {toasts.length > 0 && (
        <div className="admin-toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`admin-toast ${toast.type}`}>
              <span>
                {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}
              </span>
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
