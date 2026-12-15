import { useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'

/**
 * AntigravityCanvas
 * Interactive physics needle & particle field inspired by the Google Antigravity interface.
 * Particles respond to cursor coordinates with vector orientation, elastic displacement,
 * dynamic needle elongation, and a chromatic gradient (cyan -> violet -> rose).
 */
export default function AntigravityCanvas() {
  const canvasRef = useRef(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId
    let width = 0
    let height = 0
    let dpr = window.devicePixelRatio || 1

    // Mouse state
    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
      radius: 220,
    }

    // Detect mobile touch pointer
    const isTouchDevice = !window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768
    const spacing = isTouchDevice ? 52 : 36 // Scaled particle density for silky smooth mobile FPS

    // Needle particles
    let particles = []

    const initGrid = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width || window.innerWidth
      height = rect.height || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)

      particles = []
      const cols = Math.ceil(width / spacing) + 1
      const rows = Math.ceil(height / spacing) + 1

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const jitterX = Math.sin(c * 17 + r * 31) * spacing * 0.15
          const jitterY = Math.cos(c * 23 + r * 19) * spacing * 0.15
          const originX = c * spacing + jitterX
          const originY = r * spacing + jitterY

          const ratio = Math.max(0, Math.min(1, originX / (width || 1)))
          let activeColor
          if (ratio < 0.35) {
            activeColor = '#06b6d4'
          } else if (ratio < 0.65) {
            activeColor = '#8b5cf6'
          } else {
            activeColor = '#f43f5e'
          }

          particles.push({
            originX,
            originY,
            x: originX,
            y: originY,
            angle: 0,
            targetAngle: 0,
            length: 3,
            targetLength: 3,
            opacity: isDark ? 0.28 : 0.32,
            targetOpacity: isDark ? 0.28 : 0.32,
            activeColor,
            ratio,
          })
        }
      }
    }

    initGrid()

    // High performance animation loop with idle sleep optimization
    let isRunning = false

    const wakeUp = () => {
      if (!isRunning) {
        isRunning = true
        animationFrameId = requestAnimationFrame(render)
      }
    }

    // Handle mouse movement anywhere over the window
    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX
      mouse.targetY = e.clientY
      mouse.active = true
      wakeUp()
    }

    const handleMouseLeave = () => {
      mouse.active = false
      wakeUp()
    }

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        const touch = e.touches[0]
        mouse.targetX = touch.clientX
        mouse.targetY = touch.clientY
        mouse.active = true
        wakeUp()
      }
    }

    const handleTouchEnd = () => {
      mouse.active = false
      wakeUp()
    }

    const onResize = () => {
      initGrid()
      wakeUp()
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('resize', onResize)

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      initGrid()
      wakeUp()
    })
    resizeObserver.observe(canvas)

    // Animation loop with lightweight spring physics
    const render = () => {
      if (document.hidden) {
        isRunning = false
        return
      }

      ctx.clearRect(0, 0, width, height)
      let needsNextFrame = mouse.active

      // Smooth pointer interpolation
      if (mouse.active) {
        mouse.x += (mouse.targetX - mouse.x) * 0.15
        mouse.y += (mouse.targetY - mouse.y) * 0.15
        if (Math.abs(mouse.targetX - mouse.x) > 0.5 || Math.abs(mouse.targetY - mouse.y) > 0.5) {
          needsNextFrame = true
        }
      } else {
        mouse.targetX = -1000
        mouse.targetY = -1000
        mouse.x += (mouse.targetX - mouse.x) * 0.08
        mouse.y += (mouse.targetY - mouse.y) * 0.08
        if (mouse.x > -900) {
          needsNextFrame = true
        }
      }

      // Draw subtle ambient cursor spotlight
      if (mouse.active && mouse.x > 0 && mouse.x < width && mouse.y > 0 && mouse.y < height) {
        const radial = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          mouse.radius * 1.2
        )
        if (isDark) {
          radial.addColorStop(0, 'rgba(6, 182, 212, 0.08)')
          radial.addColorStop(0.5, 'rgba(139, 92, 246, 0.03)')
          radial.addColorStop(1, 'rgba(10, 13, 20, 0)')
        } else {
          radial.addColorStop(0, 'rgba(6, 182, 212, 0.06)')
          radial.addColorStop(0.5, 'rgba(139, 92, 246, 0.02)')
          radial.addColorStop(1, 'rgba(250, 250, 250, 0)')
        }
        ctx.fillStyle = radial
        ctx.beginPath()
        ctx.arc(mouse.x, mouse.y, mouse.radius * 1.2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Base idle color
      const idleColor = isDark
        ? 'rgba(148, 163, 184, 0.28)'
        : 'rgba(100, 116, 139, 0.35)'

      ctx.lineCap = 'round'

      // High performance direct trigonometry line drawing without ctx.save()/ctx.restore() overhead
      const count = particles.length
      for (let i = 0; i < count; i++) {
        const p = particles[i]

        const dx = mouse.x - p.x
        const dy = mouse.y - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < mouse.radius && mouse.active) {
          const force = 1 - dist / mouse.radius
          const easeForce = force * force

          p.targetAngle = Math.atan2(dy, dx)
          p.targetLength = 4 + easeForce * 9

          const pushDistance = easeForce * 14
          const pushX = p.originX - Math.cos(p.targetAngle) * pushDistance
          const pushY = p.originY - Math.sin(p.targetAngle) * pushDistance

          p.targetOpacity = Math.min(0.95, 0.35 + easeForce * 0.65)
          p.x += (pushX - p.x) * 0.12
          p.y += (pushY - p.y) * 0.12
          needsNextFrame = true
        } else {
          p.targetLength = 3.5
          p.targetOpacity = isDark ? 0.24 : 0.3
          const offX = p.originX - p.x
          const offY = p.originY - p.y
          p.x += offX * 0.08
          p.y += offY * 0.08
          if (Math.abs(offX) > 0.05 || Math.abs(offY) > 0.05) {
            needsNextFrame = true
          }
        }

        let angleDiff = p.targetAngle - p.angle
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
        p.angle += angleDiff * 0.14
        if (Math.abs(angleDiff) > 0.01) {
          needsNextFrame = true
        }

        const lenDiff = p.targetLength - p.length
        p.length += lenDiff * 0.12
        if (Math.abs(lenDiff) > 0.05) {
          needsNextFrame = true
        }

        const opDiff = p.targetOpacity - p.opacity
        p.opacity += opDiff * 0.12
        if (Math.abs(opDiff) > 0.02) {
          needsNextFrame = true
        }

        // Direct coordinate calculation (zero matrix save/restore overhead)
        const half = p.length * 0.5
        const cos = Math.cos(p.angle)
        const sin = Math.sin(p.angle)

        ctx.beginPath()
        ctx.moveTo(p.x - half * cos, p.y - half * sin)
        ctx.lineTo(p.x + half * cos, p.y + half * sin)
        ctx.lineWidth = p.length > 5 ? 2 : 1.5

        if (dist < mouse.radius && mouse.active) {
          ctx.strokeStyle = p.activeColor
          ctx.globalAlpha = p.opacity
        } else {
          ctx.strokeStyle = idleColor
          ctx.globalAlpha = p.opacity
        }

        ctx.stroke()
      }

      ctx.globalAlpha = 1

      if (needsNextFrame) {
        animationFrameId = requestAnimationFrame(render)
      } else {
        isRunning = false
      }
    }

    // Wake up to draw initial frame
    wakeUp()

    const onVisibilityChange = () => {
      if (!document.hidden) {
        wakeUp()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      resizeObserver.disconnect()
    }
  }, [isDark])

  return (
    <canvas
      ref={canvasRef}
      className="antigravity-canvas"
      aria-hidden="true"
    />
  )
}
