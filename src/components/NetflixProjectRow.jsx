import { useState, useRef } from 'react'
import '../styles/NetflixPortfolio.css'

export default function NetflixProjectRow({
  title,
  subtitle,
  badge,
  icon,
  projects = [],
  onOpenCaseStudy,
  onOpenVideoModal,
  onOpenLightbox,
}) {
  const rowRef = useRef(null)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)

  const handleScroll = () => {
    if (!rowRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current
    setShowLeftArrow(scrollLeft > 20)
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 20)
  }

  const scroll = (direction) => {
    if (!rowRef.current) return
    const scrollAmount = rowRef.current.clientWidth * 0.75
    rowRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    })
  }

  return (
    <div className="netflix-row-container">
      {/* Row Header with Category and Subtitle */}
      <div className="netflix-row-header">
        <div className="netflix-row-title-wrap">
          {badge && <span className="netflix-row-badge">{badge}</span>}
          <h3 className="netflix-row-title">
            {icon && <span className="netflix-row-icon">{icon}</span>}
            <span>{title}</span>
          </h3>
          {subtitle && <span className="netflix-row-subtitle">{subtitle}</span>}
        </div>

        <div className="netflix-row-pagination-hint">
          <span>Explore All</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>

      {/* Row Wrapper with Sliding Nav Arrows */}
      <div className="netflix-row-track-wrapper">
        {showLeftArrow && (
          <button
            type="button"
            className="netflix-nav-arrow arrow-left"
            onClick={() => scroll('left')}
            aria-label="Scroll left"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        {/* Scrollable Track */}
        <div
          ref={rowRef}
          className="netflix-row-track"
          onScroll={handleScroll}
        >
          {projects.map((project, idx) => (
            <NetflixCard
              key={`${project.id}-${idx}`}
              project={project}
              onOpenCaseStudy={onOpenCaseStudy}
              onOpenVideoModal={onOpenVideoModal}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>

        {showRightArrow && (
          <button
            type="button"
            className="netflix-nav-arrow arrow-right"
            onClick={() => scroll('right')}
            aria-label="Scroll right"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * NetflixCard
 * Features the signature 3D Hover-to-Reveal Animation:
 * - Cursor coordinates trigger a radial spotlight border
 * - Card smoothly elevates and expands outward
 * - Reveals quick-action icons (Play, Case Study, GitHub, Lightbox)
 * - Shows tech stack tags and matching percentage
 */
function NetflixCard({ project, onOpenCaseStudy, onOpenVideoModal, onOpenLightbox }) {
  const cardRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    cardRef.current.style.setProperty('--mouse-x', `${x}px`)
    cardRef.current.style.setProperty('--mouse-y', `${y}px`)
  }

  // Choose display image (from project images, thumbnail, or fallback)
  const cardImage =
    project.imageUrl ||
    project.thumbnailUrl ||
    project.images?.[0]?.src ||
    '/projects/sales-tracker/salestracker-dashboard.png'

  const techList = Array.isArray(project.technologies)
    ? project.technologies.slice(0, 4)
    : typeof project.technologies === 'string'
    ? project.technologies.split(',').slice(0, 4).map((t) => t.trim())
    : ['Java', 'Spring Boot', 'React', 'MySQL']

  return (
    <div
      ref={cardRef}
      className={`netflix-card ${isHovered ? 'hovered' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="group"
      aria-label={project.name || project.title}
    >
      {/* Mouse Spotlight Glow Layer */}
      <div className="netflix-card-spotlight" aria-hidden="true" />

      {/* Media Thumbnail Container */}
      <div className="netflix-card-media">
        <img
          src={cardImage}
          alt={project.name || project.title}
          className="netflix-card-image"
          loading="lazy"
        />
        <div className="netflix-card-gradient" />

        {/* Top Badges */}
        <div className="netflix-card-top-badges">
          {project.featured && <span className="netflix-badge-top red">FLAGSHIP</span>}
          <span className="netflix-badge-top dark">FULL-STACK</span>
        </div>

        {/* Title Overlay in Inactive State */}
        <div className="netflix-card-title-overlay">
          <h4 className="netflix-card-title-text">{project.name || project.title}</h4>
          <span className="netflix-card-title-sub">{project.subtitle || 'Production Application'}</span>
        </div>
      </div>

      {/* Expanded Hover Drawer (Revealed smoothly on hover) */}
      <div className="netflix-card-drawer">
        {/* Action Controls */}
        <div className="netflix-card-actions">
          <div className="netflix-actions-left">
            <button
              type="button"
              className="netflix-circle-btn play"
              title="Play Live Video Demo"
              aria-label="Play Live Video Demo"
              onClick={(e) => {
                e.stopPropagation()
                if (onOpenVideoModal) {
                  onOpenVideoModal(
                    project.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                    `${project.name || project.title} — Video Demo`
                  )
                }
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>

            <button
              type="button"
              className="netflix-circle-btn info"
              title="View Architecture Case Study"
              aria-label="View Architecture Case Study"
              onClick={(e) => {
                e.stopPropagation()
                if (onOpenCaseStudy) onOpenCaseStudy(project.id)
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </button>

            {project.images && project.images.length > 0 && (
              <button
                type="button"
                className="netflix-circle-btn lightbox"
                title="Open Screenshot Lightbox"
                aria-label="Open Screenshot Lightbox"
                onClick={(e) => {
                  e.stopPropagation()
                  if (onOpenLightbox) onOpenLightbox(project)
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </button>
            )}
          </div>

          <div className="netflix-actions-right">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="netflix-circle-btn github"
                title="View GitHub Repository"
                aria-label="View GitHub Repository"
                onClick={(e) => e.stopPropagation()}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Metadata Line */}
        <div className="netflix-card-meta">
          <span className="netflix-card-match">98% Match</span>
          <span className="netflix-card-pill">Java 21</span>
          <span className="netflix-card-pill">Spring Boot</span>
          <span className="netflix-card-pill hd">HD</span>
        </div>

        {/* Tech Chips */}
        <div className="netflix-card-tech-chips">
          {techList.map((tech) => (
            <span key={tech} className="netflix-tech-chip">
              {tech}
            </span>
          ))}
        </div>

        {/* Short Synopsis */}
        <p className="netflix-card-desc">
          {project.shortDescription || project.description || 'Full-stack enterprise application.'}
        </p>
      </div>
    </div>
  )
}
