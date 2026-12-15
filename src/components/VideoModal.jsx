import { useEffect } from 'react'

/**
 * Normalizes video URLs to determine whether to render HTML5 video or iframe
 */
function resolveVideoSource(url) {
  if (!url) return null

  // Direct video files (uploaded to Spring Boot /uploads/ or direct video extensions)
  const isDirectVideo =
    url.startsWith('/uploads/') ||
    /\.(mp4|webm|mov|mkv|ogg)($|\?)/i.test(url)

  if (isDirectVideo) {
    return { type: 'html5', src: url }
  }

  // YouTube Links
  const ytMatch = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i
  )
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'embed',
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    }
  }

  // Loom Links
  if (url.includes('loom.com/share/')) {
    return {
      type: 'embed',
      src: url.replace('/share/', '/embed/'),
    }
  }

  // Vimeo Links
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'embed',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    }
  }

  return { type: 'embed', src: url }
}

export default function VideoModal({ isOpen, onClose, videoUrl, projectTitle }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen || !videoUrl) return null

  const resolved = resolveVideoSource(videoUrl)

  return (
    <div
      className="video-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${projectTitle || 'Project'} Demo Video`}
    >
      <div className="video-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header bar */}
        <div className="video-modal-header">
          <div className="video-modal-title-wrap">
            <span className="video-live-dot" aria-hidden="true" />
            <h4 className="video-modal-title">
              {projectTitle ? `${projectTitle} · Video Demo` : 'Project Showcase Video'}
            </h4>
          </div>
          <button
            type="button"
            className="video-modal-close-btn"
            onClick={onClose}
            aria-label="Close demo video"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Video Player Area */}
        <div className="video-modal-player-wrap">
          {resolved?.type === 'html5' ? (
            <video
              className="video-html5-player"
              src={resolved.src}
              controls
              autoPlay
              playsInline
              preload="metadata"
            >
              Your browser does not support HTML5 video streaming.
            </video>
          ) : (
            <iframe
              className="video-iframe-player"
              src={resolved?.src}
              title={`${projectTitle || 'Project'} Demo Video`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>

        {/* Footer info bar */}
        <div className="video-modal-footer">
          <span className="video-modal-source">
            Source:{' '}
            <a href={videoUrl} target="_blank" rel="noopener noreferrer">
              {videoUrl}
            </a>
          </span>
          <span className="video-modal-hint">Press ESC to exit</span>
        </div>
      </div>
    </div>
  )
}
