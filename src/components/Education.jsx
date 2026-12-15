import { useState, useEffect } from 'react'
import { education as initialEducation } from '../data/portfolioData'
import { usePortfolio } from '../context/PortfolioContext'
import { getPublicEducation } from '../services/api'
import '../styles/Education.css'

function mapEducationRecord(item) {
  const degree = item.degree || ''
  const field = item.fieldOfStudy ? item.fieldOfStudy.trim() : ''
  const fullDegree = field && !degree.toLowerCase().includes(field.toLowerCase())
    ? `${degree} in ${field}`
    : degree
  const endLabel = item.currentlyStudying && !item.endDate ? 'Present' : item.endDate
  const period = [item.startDate, endLabel].filter(Boolean).join(' – ') || item.period || ''

  return {
    id: item.id,
    degree: fullDegree,
    institution: item.institution || '',
    period,
    score: item.grade || item.score || '',
    details: item.description || item.details || '',
  }
}

export default function Education() {
  const { leetcodeStats } = usePortfolio()
  const [educationList, setEducationList] = useState(initialEducation)

  useEffect(() => {
    let cancelled = false
    getPublicEducation().then((data) => {
      if (cancelled || !Array.isArray(data) || data.length === 0) return
      setEducationList(data.map(mapEducationRecord))
    })
    return () => {
      cancelled = true
    }
  }, [])

  const primaryEducation = educationList[0] || initialEducation[0]

  return (
    <section id="education" className="education-section" aria-label="Education and Algorithms">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-label-badge education-label-badge">
            <svg className="section-badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            <span className="section-label-text">EDUCATION</span>
          </div>

          <h2 className="section-heading">Academic & Algorithmic <em>Background</em></h2>
          <p className="section-subheading">
            Formal technical education in Information Technology paired with disciplined problem solving.
          </p>
        </div>

        {/* Education & Algorithms Grid */}
        <div className="education-grid">
          {/* Primary Education Card */}
          <div className="education-card">
            <div className="education-card-top">
              <div className="education-header-left">
                <div className="education-icon-box">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
                <div className="education-header-meta">
                  <h3 className="education-degree">{primaryEducation.degree}</h3>
                  <p className="education-institution">{primaryEducation.institution}</p>
                </div>
              </div>
              <span className="education-period-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                <span>{primaryEducation.period}</span>
              </span>
            </div>

            <div className="education-score-pill">
              <span>{primaryEducation.score}</span>
            </div>

            <p className="education-details">{primaryEducation.details}</p>
          </div>

          {/* Problem Solving & DSA Card */}
          <div className="education-card problem-solving-card">
            <div className="education-card-top">
              <div className="education-header-left">
                <div className="education-icon-box leetcode-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </div>
                <div className="education-header-meta">
                  <h3 className="education-degree">{leetcodeStats.problemsSolved}</h3>
                  <p className="education-institution">Core Data Structures & Algorithms</p>
                </div>
              </div>
              <a
                href={leetcodeStats.profileUrl || 'https://leetcode.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="education-period-badge education-platform-link"
              >
                {leetcodeStats.platform} ↗
              </a>
            </div>

            <p className="education-details">{leetcodeStats.description}</p>

            {/* DSA Topics Chips */}
            <div className="dsa-topics-wrap">
              {leetcodeStats.topics.map((topic, idx) => (
                <span key={idx} className="dsa-topic-chip">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile-only Education vertical timeline matching phone layout */}
        <div className="mobile-only-education-timeline">
          {educationList.map((edu, idx) => (
            <article className="mobile-edu-item" key={edu.id || edu.degree || idx}>
              <div className="mobile-edu-card">
                <div className="mobile-edu-head">
                  <span className="mobile-edu-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {idx === 0 ? (
                        <>
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                          <path d="M6 12v5c3 3 9 3 12 0v-5" />
                        </>
                      ) : (
                        <>
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </>
                      )}
                    </svg>
                  </span>
                  <div className="mobile-edu-meta">
                    <h3>{edu.degree}</h3>
                    <p>{edu.institution}</p>
                    {edu.score && <span className="mobile-edu-score">{edu.score}</span>}
                  </div>
                  <span className="mobile-edu-period">{edu.period}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
