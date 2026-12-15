import { navLinks } from '../data/portfolioData'
import { usePortfolio } from '../context/PortfolioContext'
import '../styles/Footer.css'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const { profile } = usePortfolio()
  const handleOpenAdmin = (e) => {
    e.preventDefault()
    window.history.pushState(null, '', '/admin')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleScrollTo = (e, href) => {
    if (href.startsWith('#')) {
      const targetId = href.substring(1)
      const targetEl = document.getElementById(targetId)
      if (targetEl) {
        e.preventDefault()
        targetEl.scrollIntoView({ behavior: 'smooth' })
        window.history.pushState(null, '', href)
      }
    }
  }

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a
              href="#home"
              className="footer-logo"
              onClick={(e) => handleScrollTo(e, '#home')}
            >
              <span>OM THAKUR</span>
              <span className="footer-logo-dot">.</span>
            </a>
            <p className="footer-tagline">
              <span
                className="footer-secret-trigger"
                onClick={handleOpenAdmin}
              >
                Java Full Stack Developer
              </span>{' '}
              specializing in secure Spring Boot architectures, RESTful APIs, and relational persistence.
            </p>
            <div className="footer-social-links" aria-label="Social links">
              <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="GitHub">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.16 1.71 1.16 1 1.71 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.16-3-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.69.12 2.98.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.22-5.1 5.5.4.35.76 1.02.76 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>
              </a>
              <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.4a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM3.3 9.6h3.8v11.1H3.3V9.6Zm6.2 0h3.6v1.5h.1a4 4 0 0 1 3.6-2c3.8 0 4.5 2.5 4.5 5.7v5.9h-3.8v-5.2c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.3H9.5V9.6Z" /></svg>
              </a>
              <a href={`mailto:${profile.email}`} className="footer-social-link" aria-label="Email">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
              </a>
            </div>
          </div>

          <div className="footer-nav">
            <span className="footer-nav-title">Navigation</span>
            <ul className="footer-links">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="footer-link"
                    onClick={(e) => handleScrollTo(e, link.href)}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-contact">
            <span className="footer-nav-title">Contact</span>
            <a className="footer-contact-link" href={`tel:${profile.phone}`}>
              <span className="footer-contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <span>{profile.phone}</span>
            </a>
            <a className="footer-contact-link" href={`mailto:${profile.email}`}>
              <span className="footer-contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <span>{profile.email}</span>
            </a>
            <span className="footer-contact-link">
              <span className="footer-contact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <span>{profile.location}</span>
            </span>
          </div>

          <div className="mobile-only-footer-cols">
            <div>
              <span className="footer-nav-title">Navigation</span>
              <ul className="mobile-footer-list">
                {navLinks.slice(0, 4).map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="footer-link" onClick={(e) => handleScrollTo(e, link.href)}>{link.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="footer-nav-title">More</span>
              <ul className="mobile-footer-list">
                {navLinks.slice(4).map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="footer-link" onClick={(e) => handleScrollTo(e, link.href)}>{link.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="footer-nav-title">Connect</span>
              <ul className="mobile-footer-list">
                <li>
                  <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="footer-link mobile-footer-connect-link">
                    GitHub ↗
                  </a>
                </li>
                <li>
                  <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="footer-link mobile-footer-connect-link">
                    LinkedIn ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {CURRENT_YEAR} Om Thakur. Built with React & Spring Boot layered architecture.
          </p>
          <a
            href="#home"
            className="footer-back-to-top"
            onClick={(e) => handleScrollTo(e, '#home')}
            aria-label="Back to top"
          >
            <span>Back to top</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
