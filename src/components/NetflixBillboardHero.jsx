import { useState, useEffect } from 'react'
import { personalDetails, projects } from '../data/portfolioData'
import { subscribeToApiLatency, getLatestApiLatency, pingBackend } from '../services/api'
import '../styles/NetflixPortfolio.css'

export default function NetflixBillboardHero({ onOpenCaseStudy, onOpenVideoModal }) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [apiLatency, setApiLatency] = useState(getLatestApiLatency())

  const featuredProject = projects.find((p) => p.featured) || projects[0]
  const backgroundSlides = [
    {
      src: '/projects/sales-tracker/salestracker-dashboard.png',
      caption: 'Executive CRM Dashboard & Real-Time Performance Analytics',
    },
    {
      src: '/projects/sales-tracker/salestracker-deals.png',
      caption: 'Multi-Stage Opportunity Funnel & Stage Transition Matrix',
    },
    {
      src: '/projects/sales-tracker/salestracker-leads.png',
      caption: 'Inbound Lead Qualification & Chronological Activity Logging',
    },
    {
      src: '/projects/sales-tracker/salestracker-sales.png',
      caption: 'Invoice Generation & Automated Quota Attainment Sync',
    },
    {
      src: '/projects/sales-tracker/salestracker-reports.png',
      caption: 'Executive Revenue Reporting & Conversion Analytics',
    },
  ]

  useEffect(() => {
    return subscribeToApiLatency(setApiLatency)
  }, [])

  // Auto-rotate cinematic trailer slides every 6 seconds
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % backgroundSlides.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [isPlaying, backgroundSlides.length])

  const handlePlayDemo = () => {
    if (onOpenVideoModal) {
      onOpenVideoModal(
        featuredProject.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        `${featuredProject.name} — Full-Stack Enterprise Walkthrough`
      )
    } else {
      const demoTarget = document.getElementById('projects')
      if (demoTarget) demoTarget.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleMoreInfo = () => {
    if (onOpenCaseStudy) {
      onOpenCaseStudy(featuredProject.id)
    } else {
      const demoTarget = document.getElementById('projects')
      if (demoTarget) demoTarget.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section id="home" className="netflix-billboard" aria-label="Cinematic Billboard Showcase">
      {/* Background Cinematic Trailer Layer */}
      <div className="netflix-billboard-media" aria-hidden="true">
        {backgroundSlides.map((slide, idx) => (
          <div
            key={slide.src}
            className={`netflix-slide-frame ${idx === activeSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.src})` }}
          />
        ))}

        {/* Cinematic Vignette Overlays (Authentic Netflix Streaming Aesthetic) */}
        <div className="netflix-vignette-left" />
        <div className="netflix-vignette-bottom" />
        <div className="netflix-vignette-top" />
        <div className="netflix-grain-overlay" />
      </div>

      {/* Main Billboard Content Container */}
      <div className="container netflix-billboard-container">
        <div className="netflix-billboard-content">
          {/* Netflix Series Tagline */}
          <div className="netflix-series-badge">
            <span className="netflix-n-logo">O</span>
            <span className="netflix-series-label">M &nbsp; T H A K U R &nbsp; • &nbsp; F L A G S H I P &nbsp; S E R I E S</span>
          </div>

          {/* Title Banner */}
          <h1 className="netflix-billboard-title">
            <span className="netflix-title-glow">SALESTRACKER</span>
          </h1>

          {/* Category & Status Bar */}
          <div className="netflix-billboard-subtitle">
            <span className="netflix-rank-badge">#1 IN ENTERPRISE SYSTEMS</span>
            <span className="netflix-sep">•</span>
            <span>Java Full Stack Architecture</span>
          </div>

          {/* Netflix Metadata Row */}
          <div className="netflix-meta-row">
            <span className="netflix-match-score">99% Match for Tech Lead</span>
            <span className="netflix-meta-pill">Java 21</span>
            <span className="netflix-meta-pill">Spring Boot 3</span>
            <span className="netflix-meta-pill">React 19</span>
            <span className="netflix-meta-pill">MySQL 8</span>
            <span className="netflix-meta-badge-hd">4K ULTRA HD</span>
            <span className="netflix-meta-badge-audio">REST API 5.1</span>
          </div>

          {/* Synopsis */}
          <p className="netflix-billboard-synopsis">
            An enterprise sales governance platform orchestrating lead intake, multi-stage opportunity progression,
            and quota accounting. Engineered with recursive organizational hierarchy data scoping (DataScopeService),
            stateless dual-token JWT authentication with single-use rotation, and normalized ACID persistence.
          </p>

          {/* Action Buttons Row */}
          <div className="netflix-btn-row">
            <button
              type="button"
              className="netflix-btn netflix-btn-play"
              onClick={handlePlayDemo}
              aria-label="Play Live Demo"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span>Play Demo</span>
            </button>

            <button
              type="button"
              className="netflix-btn netflix-btn-info"
              onClick={handleMoreInfo}
              aria-label="More Information & Architectural Case Study"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>More Info</span>
            </button>

            <a
              href={personalDetails.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="netflix-btn netflix-btn-resume"
              aria-label="Download Resume"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Resume</span>
            </a>

            <a
              href={featuredProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="netflix-btn netflix-btn-github"
              aria-label="GitHub Repository"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>Source</span>
            </a>
          </div>
        </div>

        {/* Right Side Streaming Telemetry & Controls */}
        <div className="netflix-billboard-right">
          <div className="netflix-trailer-control">
            <button
              type="button"
              className="netflix-control-circle"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? 'Pause Trailer Background' : 'Play Trailer Background'}
              title={isPlaying ? 'Pause Background Slides' : 'Auto-Play Background Slides'}
            >
              {isPlaying ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="netflix-control-circle"
              onClick={() => pingBackend()}
              title={`Spring Boot API: ${apiLatency.isOnline ? `${apiLatency.latencyMs}ms (${apiLatency.serverTimeMs})` : 'Offline'}`}
              aria-label="Ping Backend Telemetry"
            >
              <span className={`netflix-api-dot ${apiLatency.isOnline ? 'online' : 'offline'}`} />
            </button>
          </div>

          {/* Maturity & Role Rating Badge */}
          <div className="netflix-maturity-rating">
            <span className="netflix-maturity-bar" />
            <span className="netflix-maturity-text">RECRUITER READY 18+</span>
          </div>
        </div>
      </div>

      {/* Slide Indicators Strip */}
      <div className="netflix-slide-indicators">
        {backgroundSlides.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            className={`netflix-indicator-dash ${idx === activeSlide ? 'active' : ''}`}
            onClick={() => setActiveSlide(idx)}
            aria-label={`View screenshot ${idx + 1}: ${slide.caption}`}
            title={slide.caption}
          />
        ))}
      </div>
    </section>
  )
}
