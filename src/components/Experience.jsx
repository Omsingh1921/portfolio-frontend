import { useState, useEffect } from 'react'
import { experience as initialExperience } from '../data/portfolioData'
import { usePortfolio } from '../context/PortfolioContext'
import { getPublicExperiences } from '../services/api'
import ScrollReveal from './ScrollReveal'
import '../styles/Experience.css'

function mapExperienceRecord(item) {
  const role = item.designation || item.role || ''
  const company = item.company || ''
  const endLabel = item.endDate || (item.currentEmployment ? 'Present' : '')
  const duration = [item.startDate, endLabel].filter(Boolean).join(' – ') || item.duration || item.period || ''

  const matchedStatic = initialExperience.find(
    (fallback) =>
      fallback.company?.toLowerCase() === company.toLowerCase() &&
      fallback.role?.toLowerCase() === role.toLowerCase()
  )

  let responsibilities = []
  if (Array.isArray(item.responsibilities) && item.responsibilities.length > 0) {
    responsibilities = item.responsibilities
  } else if (typeof item.description === 'string' && item.description.trim()) {
    const rawLines = item.description.includes('\n')
      ? item.description.split(/\r?\n/)
      : item.description.split(/(?<=[.!?])\s+/)
    responsibilities = rawLines.map((line) => line.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean)
  } else if (matchedStatic?.responsibilities) {
    responsibilities = matchedStatic.responsibilities
  }

  const technologies = Array.isArray(item.technologies)
    ? item.technologies
    : typeof item.technologies === 'string'
      ? item.technologies.split(',').map((t) => t.trim()).filter(Boolean)
      : []

  const achievements = Array.isArray(item.achievements) && item.achievements.length > 0
    ? item.achievements
    : matchedStatic?.achievements || null

  return {
    id: item.id,
    role,
    company,
    location: item.location || '',
    duration,
    responsibilities,
    technologies,
    achievements,
  }
}

export default function Experience() {
  const { profile } = usePortfolio()
  const [experienceList, setExperienceList] = useState(initialExperience)

  useEffect(() => {
    let cancelled = false
    getPublicExperiences().then((data) => {
      if (cancelled || !Array.isArray(data) || data.length === 0) return
      setExperienceList(data.map(mapExperienceRecord))
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="experience" className="experience-section" aria-label="Work Experience">
      <div className="container">
        {/* Section Header */}
        <ScrollReveal className="section-header">
          <div className="section-label-badge experience-label-badge">
            <svg className="section-badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span className="section-label-text">EXPERIENCE</span>
          </div>

          <h2 className="section-heading">Professional <em>Work History</em></h2>
          <p className="section-subheading">
            Practical backend engineering delivering secure REST APIs, role-based access control, and scalable relational schemas.
          </p>
        </ScrollReveal>

        <div className="experience-feature-layout">
          <div className="experience-profile-wrap">
            <div className="experience-photo-accent" aria-hidden="true" />
            <aside className="experience-profile-card">
              <img src={profile.profilePhoto} alt={`${profile.name}, Java developer`} loading="lazy" />
              <h3>{profile.name}</h3>
              <p>{profile.role || 'Java Full Stack Developer'}</p>
              <div className="experience-profile-links">
                <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .5Z" />
                  </svg>
                </a>
                <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </a>
                <a href={`mailto:${profile.email}`} aria-label="Email">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </a>
              </div>
            </aside>
          </div>

        {/* Timeline Container */}
        <div className="timeline-wrapper">
          <div className="timeline-track">
            {experienceList.map((item, idx) => (
              <ScrollReveal key={item.id || idx} className="timeline-item" delay={idx * 100}>
                {/* Timeline Node Indicator */}
                <div className="timeline-marker" aria-hidden="true">
                  <div className="timeline-dot"></div>
                </div>

                {/* Timeline Content Card */}
                <div className="timeline-card interactive-card">
                  <div className="timeline-card-header">
                    <div className="timeline-header-left">
                      <span className="timeline-company-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="4" y="3" width="10" height="18" rx="1" />
                          <path d="M14 9h6v12h-6" />
                          <path d="M8 7h2M8 11h2M8 15h2M17 13h1M17 17h1" />
                        </svg>
                      </span>
                      <div>
                        <h3 className="timeline-role">{item.role}</h3>
                        <div className="timeline-company-meta">
                          <span className="timeline-company">{item.company}</span>
                          <span className="timeline-separator">•</span>
                          <span className="timeline-location">{item.location}</span>
                        </div>
                      </div>
                    </div>

                    <span className="timeline-period-pill">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      <span>{item.duration || item.period}</span>
                    </span>
                  </div>

                  {/* Core Responsibilities */}
                  <ul className="timeline-responsibilities">
                    {item.responsibilities.map((resp, rIdx) => (
                      <li key={rIdx} className="timeline-responsibility-item">
                        <span className="timeline-bullet" aria-hidden="true">›</span>
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Key Engineering Achievements */}
                  {item.achievements && (
                    <div className="timeline-achievements">
                      <span className="timeline-subheading timeline-subheading-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                          <path d="M4 22h16" />
                          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                        </svg>
                        <span>KEY ACHIEVEMENTS</span>
                      </span>
                      <ul className="timeline-achievements-list">
                        {item.achievements.map((ach, aIdx) => (
                          <li key={aIdx} className="timeline-achievement-item">
                            <span className="achievement-check" aria-hidden="true">✓</span>
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Technologies Stack Chips */}
                  {item.technologies && item.technologies.length > 0 && (
                    <div className="timeline-technologies">
                      <span className="timeline-subheading timeline-subheading-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m12 2 9 5-9 5-9-5 9-5Z" />
                          <path d="m3 12 9 5 9-5" />
                          <path d="m3 17 9 5 9-5" />
                        </svg>
                        <span>TECHNOLOGIES</span>
                      </span>
                      <div className="timeline-tech-chips">
                        {item.technologies.map((tech) => (
                          <span key={tech} className="timeline-tech-chip interactive-badge">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
            <div className="timeline-end-dot" aria-hidden="true" />
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}
