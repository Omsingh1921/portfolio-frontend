import { useState, useEffect, useRef } from 'react'
import { skillsDetails, skillCategories as initialCategories } from '../data/portfolioData'
import { getSkills } from '../services/api'
import CardCarousel from './CardCarousel'
import ScrollReveal from './ScrollReveal'
import '../styles/Skills.css'

function SkillCategoryModal({ category, getCategoryIcon, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [category])

  if (!category) return null
  const skillsList = Array.isArray(category.skills) ? category.skills : []

  return (
    <dialog
      ref={ref}
      className="venus-skill-modal"
      aria-labelledby="skill-modal-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="venus-skill-modal-body">
        <div className="venus-skill-modal-header">
          <div className="venus-skill-modal-title-group">
            <div className="skill-icon-wrap">{getCategoryIcon(category.icon)}</div>
            <div>
              <span className="venus-skill-modal-eyebrow">TECHNICAL SKILLS</span>
              <h2 id="skill-modal-title">{category.category}</h2>
            </div>
          </div>
          <button
            type="button"
            className="venus-skill-modal-close"
            onClick={onClose}
            aria-label={`Close ${category.category} skills`}
          >
            ✕
          </button>
        </div>

        <p className="venus-skill-modal-subtitle">
          {skillsList.length} {skillsList.length === 1 ? 'technology' : 'technologies'} & engineering tools under {category.category}.
        </p>

        <div className="venus-skill-modal-grid">
          {skillsList.map((skill) => (
            <span key={skill} className="venus-skill-modal-chip">
              {skill}
            </span>
          ))}
        </div>

        <div className="venus-skill-modal-footer">
          <button type="button" className="venus-skill-modal-done" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default function Skills() {
  const [categories, setCategories] = useState(initialCategories)
  const [isDynamic, setIsDynamic] = useState(false)
  const [activeMobileCatIdx, setActiveMobileCatIdx] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const dockRef = useRef(null)

  useEffect(() => {
    getSkills().then(({ data, isDynamic: dynamicActive }) => {
      if (data && data.length > 0) {
        setCategories(data)
        setIsDynamic(dynamicActive)
      }
    })
  }, [])

  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'code':
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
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
        )
      case 'server':
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="6" x2="6.01" y2="6" />
            <line x1="6" y1="18" x2="6.01" y2="18" />
          </svg>
        )
      case 'layout':
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
        )
      case 'database':
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          </svg>
        )
      case 'tools':
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
          </svg>
        )
      default:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        )
    }
  }

  const renderSkillCategory = (cat, active) => (
    <article
      className={`skill-card ${active ? 'is-center-card' : ''}`}
      data-card-interactive={active ? 'true' : undefined}
      role={active ? 'button' : undefined}
      tabIndex={active ? 0 : undefined}
      aria-label={active ? `Open ${cat.category} skills details` : undefined}
      onClick={active ? () => setSelectedCategory(cat) : undefined}
      onKeyDown={
        active
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setSelectedCategory(cat)
              }
            }
          : undefined
      }
    >
      <div className="skill-card-top">
        <div className="skill-icon-wrap">
          {getCategoryIcon(cat.icon)}
        </div>
        <h3 className="skill-card-title">{cat.category}</h3>
      </div>
      <div className="skill-badges-wrap">
        {cat.skills.map((skill, sIdx) => (
          <span key={sIdx} className="skill-badge interactive-badge">
            {skill}
          </span>
        ))}
      </div>
    </article>
  )

  return (
    <section id="skills" className="skills-section" aria-label="Technical Skills">
      <div className="container">
        {/* Section Header */}
        <ScrollReveal className="section-header">
          <div className="section-label-badge">
            <span className="section-label-dot"></span>
            <span className="section-label-text">
              {skillsDetails.sectionLabel} {isDynamic && '• REST API SYNC'}
            </span>
          </div>

          <h2 className="section-heading">Core Technical <em>Competencies</em></h2>
          <p className="section-subheading">{skillsDetails.description}</p>
        </ScrollReveal>

        <CardCarousel
          key={categories.length}
          items={categories}
          renderItem={renderSkillCategory}
          label="Technical skill categories"
          intervalMs={3500}
          suspended={Boolean(selectedCategory)}
        />

        {/* Mobile-only dark grid & tech dock driven dynamically by categories */}
        <div className="mobile-only-skills-layout">
          <div className="mobile-skills-cat-grid">
            {categories.map((cat, idx) => {
              const title = cat.category.charAt(0) + cat.category.slice(1).toLowerCase()
              const previewText = cat.skills.slice(0, 2).join(' • ')
              return (
                <button
                  key={cat.category}
                  type="button"
                  className={`mobile-skill-cat-card ${idx === activeMobileCatIdx ? 'active' : ''}`}
                  onClick={() => setActiveMobileCatIdx(idx)}
                >
                  <span className="mobile-skill-cat-icon" aria-hidden="true">
                    {getCategoryIcon(cat.icon)}
                  </span>
                  <strong>{title}</strong>
                  <span>{previewText}</span>
                </button>
              )
            })}
          </div>

          <div className="mobile-skills-dock-wrap">
            <button
              type="button"
              className="mobile-dock-arrow"
              aria-label="Scroll skills left"
              onClick={() => dockRef.current?.scrollBy({ left: -140, behavior: 'smooth' })}
            >
              ‹
            </button>
            <div className="mobile-skills-dock" ref={dockRef}>
              {(categories[activeMobileCatIdx]?.skills || []).concat(
                categories.flatMap((c, idx) => (idx === activeMobileCatIdx ? [] : c.skills))
              ).map((skill) => (
                <span className="mobile-dock-chip" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="mobile-dock-arrow"
              aria-label="Scroll skills right"
              onClick={() => dockRef.current?.scrollBy({ left: 140, behavior: 'smooth' })}
            >
              ›
            </button>
          </div>
        </div>
      </div>
      {selectedCategory && (
        <SkillCategoryModal
          category={selectedCategory}
          getCategoryIcon={getCategoryIcon}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </section>
  )
}
