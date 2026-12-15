import { useState } from 'react'
import { adminLogin } from '../services/api'

export default function AdminLogin({ onLoginSuccess, onCancel }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both admin email/username and password.')
      return
    }

    setIsLoading(true)
    try {
      const result = await adminLogin(email, password)
      if (result.success) {
        onLoginSuccess(result.user)
      } else {
        setErrorMessage(result.error || 'Authentication failed. Please check your credentials.')
      }
    } catch (err) {
      setErrorMessage('Failed to connect to authentication service.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'var(--bg-primary, #080B12)',
        position: 'relative',
      }}
    >
      {/* Background Glow */}
      <div
        style={{
          position: 'absolute',
          width: '450px',
          height: '450px',
          background: 'radial-gradient(circle, rgba(34, 184, 240, 0.12) 0%, rgba(99, 102, 241, 0.05) 50%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: 'var(--bg-surface, #111827)',
          border: '1px solid var(--border-medium, rgba(255, 255, 255, 0.15))',
          borderRadius: 'var(--radius-xl, 18px)',
          padding: '2.5rem 2rem',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(34, 184, 240, 0.25), rgba(99, 102, 241, 0.25))',
              border: '1px solid var(--border-accent, rgba(34, 184, 240, 0.4))',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-primary, #22B8F0)',
              fontSize: '1.4rem',
              fontWeight: 800,
              marginBottom: '1rem',
            }}
          >
            Ω
          </div>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: 'var(--text-primary, #F5F7FA)',
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            Admin Management
          </h1>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted, #64748B)',
              margin: 0,
            }}
          >
            Enter your credentials to access the portfolio control center
          </p>
        </div>

        {errorMessage && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              fontSize: '0.82rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Admin Email or Username
            </label>
            <input
              id="admin-email"
              type="text"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email or username"
              autoComplete="username"
              required
              autoFocus
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label" htmlFor="admin-password">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            style={{ width: '100%', padding: '0.75rem' }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="admin-spinner" style={{ width: '16px', height: '16px' }} />
                <span>Authenticating...</span>
              </>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: 'var(--text-muted, #64748B)',
          }}
        >
          <span>Admin-only access (ROLE_ADMIN)</span>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-primary, #22B8F0)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              textDecoration: 'underline',
              padding: 0,
            }}
          >
            Back to Public Portfolio
          </button>
        </div>
      </div>
    </div>
  )
}
