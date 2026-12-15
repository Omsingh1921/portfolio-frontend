import { aboutDetails } from '../data/portfolioData'
import { usePortfolio } from '../context/PortfolioContext'
import ScrollReveal from './ScrollReveal'
import '../styles/About.css'

const highlightIcons = {
  ROLE: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  LOCATION: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  EDUCATION: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c3.5 3 8.5 3 12 0v-5" /></>,
  FOCUS: <><path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></>,
}

const capabilityIcons = {
  backend: <><path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></>,
  security: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></>,
  persistence: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" /></>,
  algorithms: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
}

export default function About() {
  const { profile } = usePortfolio()
  const bioParts = profile.bio ? profile.bio.split(/\n+/).map((p) => p.trim()).filter(Boolean) : []
  const introParagraph = bioParts[0] || aboutDetails.paragraphs[0]
  const internshipParagraph = bioParts[1] || aboutDetails.paragraphs[1]
  const capabilities = aboutDetails.capabilities || []
  const highlights = aboutDetails.highlights.map((item) => {
    if (item.label === 'LOCATION' && profile.location) {
      return { ...item, value: profile.location }
    }
    return item
  })

  return (
    <section id="about" className="about-section reference-about" aria-label="About Me">
      <div className="container about-grid">
        <ScrollReveal className="about-visual-col">
          <div className="about-profile-visual">
            <img src={profile.profilePhoto || aboutDetails.profilePhoto} alt={`${profile.name}, software engineer`} loading="lazy" />
            <div className="about-availability"><span />Available for<br />Software Development Roles</div>
          </div>
        </ScrollReveal>

        <ScrollReveal className="about-content-col" delay={100}>
          <div className="section-label-badge about-label-badge">
            <svg className="about-badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20a7 7 0 0 1 14 0" />
            </svg>
            <span className="section-label-text">{aboutDetails.sectionLabel}</span>
          </div>
          <h2 className="about-heading">
            Building reliable software with{' '}
            <em>
              Java.
              <svg className="mobile-only-about-underline" viewBox="0 0 120 12" fill="none" aria-hidden="true">
                <path d="M2 8.5C38 2 84 2 118 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
            </em>
          </h2>
          {introParagraph && <p className="about-p about-p-intro">{introParagraph}</p>}

          <div className="mobile-only-about-visual">
            <img src={profile.profilePhoto || aboutDetails.profilePhoto} alt={`${profile.name}, software engineer`} loading="lazy" />
          </div>

          {capabilities.length > 0 && (
            <div className="about-capabilities-row" aria-label="Core engineering capabilities">
              {capabilities.map((cap) => (
                <div className="about-capability-pill" key={cap.id}>
                  <span className="about-capability-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      {capabilityIcons[cap.id]}
                    </svg>
                  </span>
                  <span className="about-capability-text">
                    {cap.line1}
                    <br />
                    {cap.line2}
                  </span>
                </div>
              ))}
            </div>
          )}

          {internshipParagraph && <p className="about-p about-p-detail">{internshipParagraph}</p>}

          <div className="about-highlights-grid">
            {highlights.map((item) => (
              <article className="about-highlight-card" key={item.label}>
                <span className="about-reference-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{highlightIcons[item.label]}</svg>
                </span>
                <span className="highlight-meta">
                  <span className="highlight-label">{item.label}</span>
                  <strong className="highlight-value">{item.value}</strong>
                </span>
              </article>
            ))}
          </div>

          <div className="mobile-only-about-actions">
            <a className="mobile-about-btn-primary" href="#projects">Explore My Work <span aria-hidden="true">↗</span></a>
            <a className="mobile-about-btn-outline" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Download Resume</a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
