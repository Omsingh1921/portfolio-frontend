import { usePortfolio } from '../context/PortfolioContext'

export default function VenusHero() {
  const { profile } = usePortfolio()

  return (
    <section id="home" className="venus-hero">
      <div className="venus-container venus-hero-grid">
        <div className="venus-hero-copy">
          <div className="venus-kicker"><span /> {profile.status || 'Available for software development roles'}</div>
          <div className="mobile-only-hero-kicker"><span /> {profile.role || 'JAVA FULL STACK DEVELOPER'}</div>
          <p className="venus-eyebrow">{profile.greeting || 'Hello, I’m'}</p>
          <h1>{profile.name}<span className="mobile-only-cursor" aria-hidden="true">|</span><br /><em>Software Engineer</em></h1>
          <p className="venus-hero-summary">I build secure backend systems, dependable REST APIs, and thoughtful full-stack web applications with Java, Spring Boot, and React.</p>
          <div className="venus-hero-actions">
            <a className="venus-button" href="#projects">
              <span className="desktop-only-text">Explore my work</span>
              <span className="mobile-only-text">Explore My Work</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a className="venus-button venus-button-quiet" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
              <svg className="mobile-only-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span className="desktop-only-text">View résumé</span>
              <span className="mobile-only-text">Download Résumé</span>
            </a>
          </div>
          <div className="venus-social-links">
            <span>Connect</span>
            <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.16 1.71 1.16 1 1.71 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.16-3-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.69.12 2.98.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.22-5.1 5.5.4.35.76 1.02.76 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg><span className="venus-social-label">GitHub</span> <span aria-hidden="true">↗</span></a>
            <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.4a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM3.3 9.6h3.8v11.1H3.3V9.6Zm6.2 0h3.6v1.5h.1a4 4 0 0 1 3.6-2c3.8 0 4.5 2.5 4.5 5.7v5.9h-3.8v-5.2c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.3H9.5V9.6Z" /></svg><span className="venus-social-label">LinkedIn</span> <span aria-hidden="true">↗</span></a>
            <a className="mobile-only-inline-social" href={`mailto:${profile.email}`} aria-label="Email">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            </a>
            <a className="mobile-only-inline-social" href="#contact" aria-label="Contact">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
            </a>
          </div>
          <div className="mobile-only-hero-tech" aria-label="Core Technologies">
            <div className="mobile-hero-tech-title">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" /></svg>
              <span>Core Technologies</span>
            </div>
            <div className="mobile-hero-tech-chips">
              <span>
                <svg className="m-tool-java" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" /><path d="M6 2v3M10 2v3M14 2v3" /></svg>
                Java
              </span>
              <span>
                <svg className="m-tool-spring" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.6 13.7c-1.8 1.8-4.7 2-6.8.7l-.5.4-.8-.8.5-.5a5.5 5.5 0 0 1 .9-6.6c1.9-1.9 5.5-2.1 7.8-1.8.3 2.3.1 6.7-1.1 8.6Z" /></svg>
                Spring Boot
              </span>
              <span>
                <svg className="m-tool-react" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="2" fill="currentColor" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></svg>
                React
              </span>
              <span>
                <svg className="m-tool-mysql" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" /><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" /></svg>
                MySQL
              </span>
            </div>
          </div>
        </div>
        <div className="venus-hero-portrait-wrap">
          <svg className="mobile-only-hero-sparkles" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M8 14L6 4" />
            <path d="M16 17L24 9" />
            <path d="M19 25L30 23" />
          </svg>
          <img
            className="venus-hero-portrait"
            src={profile.profilePhoto}
            alt={`${profile.name}, Software Engineer`}
            fetchPriority="high"
          />
          <div className="mobile-only-availability-pill">
            <span className="mobile-avail-dot" aria-hidden="true" />
            <span>Available for<br />Opportunities</span>
          </div>
          <div className="venus-photo-note venus-photo-note-primary">
            <span className="venus-note-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.5 9 1.5 16l7 7m15-14 7 7-7 7M19.4 6.5l-6.8 19" />
              </svg>
            </span>
            <span>Java<br />Developer</span>
          </div>
          <div className="venus-photo-note venus-photo-note-secondary">
            <svg className="venus-rocket-icon" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
              <path d="M9 20C13 8 22 1 35 1c0 13-7 22-19 26l-7-7Z" />
              <path d="M1 19c2-6 5-9 12-9a31 31 0 0 0-5.5 9H1Zm16 9.5a31 31 0 0 0 9-5.5c0 7-3 10-9 12v-6.5ZM8 22l6 6-2 2-6-6 2-2Zm-3 3 1.5 1.5c-1.1 1-1.5 2.6-1.6 4.6 2-.1 3.6-.5 4.6-1.6L11 31c-2 3-5.3 4-10 4 0-4.7 1-8 4-10Z" />
              <circle cx="24.5" cy="11.5" r="4" fill="white" />
              <circle cx="24.5" cy="11.5" r="1.7" fill="#89bbff" />
            </svg>
            <span>Full Stack<br />Developer</span>
          </div>
        </div>
      </div>
    </section>
  )
}
