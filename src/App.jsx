import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeProvider'
import { PortfolioProvider } from './context/PortfolioProvider'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Footer from './components/Footer'
import AdminLayout from './admin/AdminLayout'
import AdminLogin from './admin/AdminLogin'
import { getAdminSession, getAdminMe, adminLogout } from './services/api'

export default function App() {
  const [isAdminPath, setIsAdminPath] = useState(() => {
    const path = window.location.pathname.toLowerCase()
    const hash = window.location.hash.toLowerCase()
    return path.startsWith('/admin') || hash.startsWith('#/admin') || hash === '#admin'
  })

  const [session, setSession] = useState(getAdminSession())

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname.toLowerCase()
      const hash = window.location.hash.toLowerCase()
      const isAdm = path.startsWith('/admin') || hash.startsWith('#/admin') || hash === '#admin'
      setIsAdminPath(isAdm)
      setSession(getAdminSession())
    }

    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)
    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
    }
  }, [])

  // Enforce backend ROLE_ADMIN verification whenever entering /admin with a stored token
  const sessionToken = session?.token
  useEffect(() => {
    if (!isAdminPath || !sessionToken) return
    let cancelled = false
    getAdminMe().then((res) => {
      if (cancelled) return
      if (!res.success && (res.status === 401 || res.status === 403 || res.status === 404)) {
        adminLogout()
        setSession(null)
      } else if (res.success && res.data?.role && res.data.role !== 'ROLE_ADMIN') {
        adminLogout()
        setSession(null)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isAdminPath, sessionToken])

  const navigateToPublic = () => {
    window.history.pushState(null, '', '/')
    setIsAdminPath(false)
  }

  const handleLoginSuccess = (user) => {
    setSession(user)
  }

  const handleLogout = () => {
    setSession(null)
  }

  // If on /admin route
  if (isAdminPath) {
    if (!session) {
      return (
        <ThemeProvider>
          <AdminLogin
            onLoginSuccess={handleLoginSuccess}
            onCancel={navigateToPublic}
          />
        </ThemeProvider>
      )
    }

    return (
      <ThemeProvider>
        <AdminLayout
          onExitAdmin={navigateToPublic}
          onLogout={handleLogout}
        />
      </ThemeProvider>
    )
  }

  // Default: Public Portfolio UI (100% intact)
  return (
    <ThemeProvider>
      <PortfolioProvider>
        <div className="portfolio-app">
          <Navbar />
          <main id="main-content">
            <Home />
          </main>
          <Footer />
        </div>
      </PortfolioProvider>
    </ThemeProvider>
  )
}
