import { useEffect, useRef, useState } from 'react'
import '../styles/CardCarousel.css'

const motionPreference = '(prefers-reduced-motion: reduce)'

// Keep project neighbours at the same angle as the five skill cards, even
// when a filter changes the number of projects. Other cards wait at the back.
function projectAngle(index, turn, count, slot) {
  if (count <= 2) return slot * 72
  const rotation = Math.floor((index - turn) / count) * 360
  if (slot === 0) return rotation
  if (slot === 1) return rotation + 72
  if (slot === count - 1) return rotation + 288
  return rotation + 180
}

export default function CardCarousel({ items, renderItem, renderPreview, label, intervalMs = 5000, suspended = false }) {
  const stageRef = useRef(null)
  const touchStart = useRef(null)
  const swiped = useRef(false)
  const [turn, setTurn] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches)
  const count = items.length
  const playing = count > 1 && visible && !suspended && !paused && !hovered && !focusInside && !reducedMotion

  useEffect(() => {
    const media = window.matchMedia(motionPreference)
    const updateMotion = () => setReducedMotion(media.matches)
    media.addEventListener('change', updateMotion)
    return () => media.removeEventListener('change', updateMotion)
  }, [])

  useEffect(() => {
    if (!stageRef.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [count])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setTurn(current => current + 1), intervalMs)
    return () => window.clearTimeout(timer)
  }, [playing, intervalMs, turn])

  if (!count) return null

  // Keep the angle continuous across the last-to-first step. Only the index wraps.
  const activeIndex = ((turn % count) + count) % count
  const step = (amount, { keepPlaying = false } = {}) => {
    if (!renderPreview && !keepPlaying) setPaused(true)
    setTurn(current => current + amount)
  }

  const handleKeyDown = (event) => {
    if (count < 2) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.currentTarget.focus({ preventScroll: true })
      step(event.key === 'ArrowLeft' ? -1 : 1)
    } else if (event.key === ' ' && event.target === event.currentTarget) setPaused(value => !value)
    else return
    event.preventDefault()
  }

  const handlePointerUp = (event) => {
    if (touchStart.current === null || !event.isPrimary) return
    const distance = event.clientX - touchStart.current
    touchStart.current = null
    if (Math.abs(distance) > 32) {
      swiped.current = true
      if (count > 1) step(distance < 0 ? 1 : -1)
    } else if (event.target.closest('a, button, [data-card-interactive="true"]')) return
    else if (reducedMotion) step(1)
    else setPaused(value => !value)
  }

  return (
    <div
      className="venus-card-carousel"
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
    >
      <div
        className="venus-card-carousel-stage"
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        aria-keyshortcuts="ArrowLeft ArrowRight Space"
        aria-live={playing ? 'off' : 'polite'}
        data-visible-count={Math.min(count, 3)}
        tabIndex={count > 1 ? 0 : undefined}
        style={{ '--rotation-time': `${Math.min(intervalMs, 750)}ms` }}
        onKeyDown={handleKeyDown}
        onFocus={event => setFocusInside(event.target !== event.currentTarget && event.target.matches(':focus-visible'))}
        onBlur={() => setFocusInside(false)}
        onPointerDown={event => {
          if (!event.isPrimary) return
          swiped.current = false
          if (event.pointerType !== 'mouse') touchStart.current = event.clientX
        }}
        onPointerCancel={() => { touchStart.current = null }}
        onPointerUp={handlePointerUp}
        onClickCapture={event => {
          // A swipe starting on a cover or link can also generate a click.
          if (!swiped.current || event.detail === 0) return
          event.preventDefault()
          event.stopPropagation()
          swiped.current = false
        }}
      >
        {items.map((item, index) => {
          const slot = (index - activeIndex + count) % count
          const isActive = slot === 0
          const side = isActive ? undefined : slot === 1 ? 'right' : slot === count - 1 ? 'left' : undefined
          const preview = Boolean(renderPreview && side)
          const hidden = !isActive && !side
          const angle = renderPreview ? projectAngle(index, turn, count, slot) : (index - turn) * 360 / count
          const itemLabel = item.name || item.title || item.category || `item ${index + 1}`
          const focusSideCard = (event) => {
            if (!side) return
            event.stopPropagation()
            if (event.detail === 0) stageRef.current?.focus({ preventScroll: true })
            step(side === 'left' ? -1 : 1, { keepPlaying: true })
          }
          return (
            <div
              className="venus-card-carousel-slide"
              key={item.id ?? item.category ?? index}
              style={{ '--angle': `${angle}deg` }}
              data-active={isActive ? 'true' : undefined}
              data-side={side}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={hidden}
              inert={hidden}
              onClick={side ? focusSideCard : undefined}
            >
              {renderItem(item, isActive)}
              {preview && (
                <button
                  type="button"
                  className="venus-carousel-preview"
                  aria-label={`Show ${itemLabel}`}
                  onClick={focusSideCard}
                >
                  {renderPreview(item)}
                </button>
              )}
              {side && !preview && (
                <button
                  type="button"
                  className="venus-carousel-side-trigger"
                  aria-label={`Show ${itemLabel}`}
                  onClick={focusSideCard}
                />
              )}
            </div>
          )
        })}
      </div>

      {count > 1 && (
        <div className="mobile-only-carousel-controls" aria-label="Carousel pagination">
          <button
            type="button"
            className="mobile-carousel-arrow"
            aria-label="Previous slide"
            onClick={() => step(-1)}
          >
            ‹
          </button>
          <div className="mobile-carousel-dots">
            {items.map((item, idx) => (
              <button
                key={item.id ?? item.category ?? idx}
                type="button"
                className={`mobile-carousel-dot ${idx === activeIndex ? 'active' : ''}`}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={() => {
                  const diff = idx - activeIndex
                  if (diff !== 0) step(diff)
                }}
              />
            ))}
          </div>
          <button
            type="button"
            className="mobile-carousel-arrow"
            aria-label="Next slide"
            onClick={() => step(1)}
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}
