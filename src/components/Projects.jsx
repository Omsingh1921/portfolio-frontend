import { useState, useEffect, useCallback, useRef } from 'react'
import { projects as initialProjects } from '../data/portfolioData'
import { getProjects } from '../services/api'
import ProjectLightbox from './ProjectLightbox'
import CaseStudyModal from './CaseStudyModal'
import VideoModal from './VideoModal'
import CardCarousel from './CardCarousel'
import ScrollReveal from './ScrollReveal'
import '../styles/Projects.css'
import '../styles/NetflixPortfolio.css'

function getProjectImages(project) {
  if (Array.isArray(project.images) && project.images.length) return project.images
  return Array.isArray(project.galleryImages) ? project.galleryImages : []
}

function ProjectCover({ project }) {
  const images = getProjectImages(project)
  const cover = images.find(image => image.isMain) || images[0]
  const src = project.imageUrl || project.thumbnailUrl || cover?.thumb || cover?.src || (typeof cover === 'string' && cover)
  return src
    ? <img src={src} alt="" loading="lazy" />
    : <span className="venus-project-placeholder">{project.name || project.title}</span>
}

function renderProjectPreview(project) {
  return (
    <span className="venus-preview-copy">
      <span className="venus-preview-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
          <path d="m10 11-2.5 2.5L10 16m4-5 2.5 2.5L14 16" />
        </svg>
      </span>
      <strong>{project.name || project.title}</strong>
    </span>
  )
}

function ProjectSummary({ project, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [project])

  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : typeof project.technologies === 'string'
      ? project.technologies.split(',').map((item) => item.trim()).filter(Boolean)
      : []

  return (
    <dialog ref={ref} className="venus-project-summary" aria-labelledby="project-summary-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div>
        <div className="venus-project-actions">
          <span className="venus-project-subtitle">{project.subtitle || 'Project details'}</span>
          <button type="button" onClick={onClose}>Close</button>
        </div>
        <h2 id="project-summary-title">{project.title || project.name}</h2>
        <p>{project.description || project.shortDescription}</p>
        {technologies.length > 0 && (
          <div className="venus-project-tech">
            {technologies.map((tech) => <span key={tech}>{tech}</span>)}
          </div>
        )}
        {project.features?.map(feature => (
          <div key={feature.title}>
            <h3>{feature.title}</h3>
            <p>{feature.desc}</p>
          </div>
        ))}
        <div className="venus-project-actions">
          {(project.liveDemoUrl || project.liveUrl) && <a href={project.liveDemoUrl || project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo</a>}
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>}
        </div>
      </div>
    </dialog>
  )
}

export default function Projects() {
  const [projectList, setProjectList] = useState(initialProjects)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lightboxImages, setLightboxImages] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [activeVideoUrl, setActiveVideoUrl] = useState('')
  const [activeVideoTitle, setActiveVideoTitle] = useState('')
  const [activeFilter, setActiveFilter] = useState('All Projects')
  const projectFilters = ['All Projects', 'Full Stack', 'Backend', 'Frontend', 'API']

  const projectMatchesFilter = (project) => {
    if (activeFilter === 'All Projects') return true
    const technologyList = Array.isArray(project.technologies)
      ? project.technologies
      : typeof project.technologies === 'string'
        ? project.technologies.split(',').map((item) => item.trim())
        : []
    const technologyNames = technologyList.map((item) => item.toLowerCase())
    const projectType = `${project.category || ''} ${project.type || ''} ${project.subtitle || ''}`.toLowerCase()
    if (activeFilter === 'Full Stack') return /full.?stack/.test(projectType) || (technologyNames.includes('react') && technologyNames.some((item) => ['java', 'spring boot', 'node.js'].includes(item)))
    if (activeFilter === 'Backend') return /backend|back-end/.test(projectType) || technologyNames.some((item) => ['java', 'spring boot', 'node.js', 'express'].includes(item))
    if (activeFilter === 'Frontend') return /frontend|front-end/.test(projectType) || (technologyNames.includes('react') && !technologyNames.some((item) => ['java', 'spring boot', 'node.js'].includes(item)))
    return /api/.test(projectType) || technologyNames.some((item) => item.includes('api') || item === 'rest')
  }

  const loadProjects = useCallback(() => {
    getProjects().then((res) => {
      if (Array.isArray(res.data) && (res.isDynamic || res.data.length > 0)) {
        setProjectList(res.data)
      }
    })
  }, [])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  const flagshipProject = projectList.find((p) => p.featured) || projectList[0]

  // Handlers for Modals
  const handleOpenVideoModal = (url, title) => {
    setActiveVideoUrl(url)
    setActiveVideoTitle(title)
    setIsVideoModalOpen(true)
  }

  const handleOpenLightbox = (project) => {
    const projectImages = getProjectImages(project)
    if (projectImages.length > 0) {
      setLightboxImages(projectImages)
      setActiveImageIndex(0)
      setIsLightboxOpen(true)
    } else if (project.imageUrl || project.thumbnailUrl) {
      const displayName = project.title || project.name
      setLightboxImages([
        {
          src: project.imageUrl || project.thumbnailUrl,
          title: displayName,
          module: displayName,
          projectTitle: displayName,
        },
      ])
      setActiveImageIndex(0)
      setIsLightboxOpen(true)
    }
  }

  const renderProjectCard = (project, active) => {
    const hasScreenshots = project.imageUrl || project.thumbnailUrl || getProjectImages(project).length
    const primaryVideoUrl = Array.isArray(project.videoUrl)
      ? project.videoUrl.find((u) => typeof u === 'string' && u.trim()) || ''
      : project.videoUrl || ''
    const technologies = Array.isArray(project.technologies)
      ? project.technologies
      : typeof project.technologies === 'string'
        ? project.technologies.split(',').map((item) => item.trim()).filter(Boolean)
        : []

    return (
      <article
        className={`venus-project-card ${active ? 'is-center-card' : ''}`}
        data-card-interactive={active ? 'true' : undefined}
        inert={!active}
        onClick={(e) => {
          if (!active || e.target.closest('a, button')) return
          setSelectedProject(project)
        }}
      >
        <button className="venus-project-image" type="button" onClick={() => hasScreenshots ? handleOpenLightbox(project) : setSelectedProject(project)} aria-label={hasScreenshots ? `View ${project.name} screenshots` : `View ${project.name} details`}>
          <ProjectCover project={project} />
          <span className="mobile-only-cover-expand" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </span>
          {project.featured && <span className="venus-project-featured">Featured</span>}
        </button>
        <div className="venus-project-content">
          <span className="venus-project-subtitle">
            <svg className="mobile-only-layers-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m12 2 9 5-9 5-9-5 9-5Z" />
              <path d="m3 12 9 5 9-5" />
              <path d="m3 17 9 5 9-5" />
            </svg>
            {project.subtitle || 'Full-stack project'}
          </span>
          <h3>{project.title || project.name}</h3>
          <p>{project.shortDescription || project.description || 'A software project exploring practical application development.'}</p>
          {technologies.length > 0 && <div className="venus-project-tech">{technologies.slice(0, 5).map((item) => <span key={item}>{item}</span>)}</div>}
          <div className="venus-project-actions">
            <button type="button" onClick={() => setSelectedProject(project)}>
              <span className="desktop-only-project-label">View project</span>
              <span className="mobile-only-project-label">View Project</span>
              <span aria-hidden="true">↗</span>
            </button>
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <svg className="mobile-only-gh-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.69.12 2.98.72.78 1.15 1.78 1.15 3 0 4.28-2.61 5.22-5.1 5.5.4.35.76 1.02.76 2.06v3.05c0 .3.2.65.77.54A12 12 0 0 0 12 .5Z" />
                </svg>
                GitHub
              </a>
            )}
            {primaryVideoUrl && (
              <button type="button" onClick={() => handleOpenVideoModal(primaryVideoUrl, project.title || project.name)}>
                Demo
              </button>
            )}
          </div>
        </div>
      </article>
    )
  }

  const filteredProjects = projectList.filter(projectMatchesFilter)

  return (
    <section id="projects" className="projects-section netflix-catalog-section" aria-label="Projects Catalog">
      <div className="container">
        {/* Section Header */}
        <ScrollReveal className="section-header">
          <div className="section-header-top-row">
            <div className="section-label-badge">
              <span className="section-label-dot" />
              <span className="section-label-text desktop-only-project-label">SELECTED WORK</span>
              <span className="section-label-text mobile-only-project-label">SELECTED PROJECTS</span>
            </div>

          </div>

          <h2 className="section-heading">
            Projects I’ve <em className="desktop-only-project-label">built</em><em className="mobile-only-project-label">Built</em>
          </h2>
          <p className="section-subheading">
            A selection of full-stack applications and backend systems. Open a project to explore its details.
          </p>
          <div className="venus-project-filters" role="group" aria-label="Filter projects">
            {projectFilters.map((filter) => (
              <button key={filter} type="button" className={activeFilter === filter ? 'active' : ''} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>
                {filter}
              </button>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <div className="venus-container">
        {filteredProjects.length ? (
          <CardCarousel
            key={activeFilter}
            items={filteredProjects}
            label="Selected projects"
            renderItem={renderProjectCard}
            renderPreview={renderProjectPreview}
            intervalMs={5000}
            suspended={isLightboxOpen || isVideoModalOpen || !!selectedProject}
          />
        ) : (
          <p className="venus-project-empty">No projects in this category yet.</p>
        )}
      </div>
      {/* Interactive Lightbox Modal */}
      <ProjectLightbox
        isOpen={isLightboxOpen}
        images={lightboxImages.length > 0 ? lightboxImages : (flagshipProject ? getProjectImages(flagshipProject) : [])}
        currentIndex={activeImageIndex}
        onClose={() => setIsLightboxOpen(false)}
        onPrev={() => setActiveImageIndex((prev) => (prev === 0 ? (lightboxImages.length || 1) - 1 : prev - 1))}
        onNext={() => setActiveImageIndex((prev) => (prev === (lightboxImages.length || 1) - 1 ? 0 : prev + 1))}
      />

      {/* Interactive Video Modal */}
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        videoUrl={activeVideoUrl}
        projectTitle={activeVideoTitle}
      />

      {selectedProject && (selectedProject.caseStudy ? (
        <CaseStudyModal
          isOpen
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onOpenLightbox={(idx) => {
            setLightboxImages(getProjectImages(selectedProject))
            setActiveImageIndex(idx)
            setIsLightboxOpen(true)
          }}
        />
      ) : (
        <ProjectSummary project={selectedProject} onClose={() => setSelectedProject(null)} />
      ))}
    </section>
  )
}
