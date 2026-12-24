import { useEffect, useRef } from 'react'

interface NodePoint {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  kind: 0 | 1 | 2 // 0: purple, 1: cyan, 2: pink
  alpha: number
  alphaDir: number
  alphaSpeed: number
}

interface HuntBurst {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  decay: number
  kind: 0 | 1 | 2
}

interface HuntRipple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  kind: 0 | 1 | 2
}

const NODE_COLORS: Record<NodePoint['kind'], string> = {
  0: '168, 85, 247', // #a855f7
  1: '6, 182, 212',  // #06b6d4
  2: '236, 72, 153', // #ec4899
}

/**
 * Lightweight native-canvas recreation of the original tsparticles constellation:
 * - Purple (#a855f7), cyan (#06b6d4), and pink (#ec4899) circles sized 1-4px
 * - Density matching 80 particles per 800x800 area (capped for performance)
 * - Purple connecting lines within 150px at 0.2 opacity
 * - Bounce edges, organic twinkling opacity (0.3-0.7), and 100px hover repulse
 * - Zero external particle library, DPR capped at 1.5, pauses on hidden tabs
 */
export default function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const isCoarse = window.matchMedia('(pointer: coarse)').matches
    if (isCoarse) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let animId = 0
    let lastTime = 0
    let isHidden = document.hidden

    const mouse = { x: -9999, y: -9999, active: false }
    let nodes: NodePoint[] = []
    let huntIndex = -1
    let huntProgress = 0
    let huntPulse = 0
    let huntBursts: HuntBurst[] = []
    let huntRipples: HuntRipple[] = []
    let mouseTrail: Array<{ x: number; y: number; age: number }> = []
    let lastTrailX = -9999
    let lastTrailY = -9999

    const LINK_DIST = 150
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST
    const REPULSE_DIST = 100
    const REPULSE_SQ = REPULSE_DIST * REPULSE_DIST
    // Gentle 50fps cap keeps it super smooth and light on older devices
    const MIN_FRAME_MS = 1000 / 50

    const seedNodes = () => {
      // Matches original density: 80 particles per 800x800 (640,000 px^2)
      const scaled = Math.round(((width * height) / (800 * 800)) * 80)
      const count = Math.max(40, Math.min(82, scaled))
      nodes = Array.from({ length: count }, (_, i) => {
        const mod = i % 3
        const kind: NodePoint['kind'] = mod === 0 ? 0 : mod === 1 ? 1 : 2
        const angle = Math.random() * Math.PI * 2
        const speed = 0.55 + Math.random() * 0.9
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1 + Math.random() * 3, // original: min 1, max 4
          kind,
          alpha: 0.3 + Math.random() * 0.4, // original: min 0.3, max 0.7
          alphaDir: Math.random() > 0.5 ? 1 : -1,
          alphaSpeed: 0.004 + Math.random() * 0.006,
        }
      })
      huntIndex = nodes.length > 12 ? 12 + Math.floor(Math.random() * (nodes.length - 12)) : 0
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedNodes()
      if (reducedMotion) renderFrame(false, 1)
    }

    const renderFrame = (step: boolean, dtFactor: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineCap = 'butt'
      ctx.lineJoin = 'miter'
      ctx.setLineDash([])

      if (step) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          n.x += n.vx * dtFactor
          n.y += n.vy * dtFactor

          // Bounce off viewport edges
          if (n.x - n.radius < 0) {
            n.x = n.radius
            n.vx = Math.abs(n.vx)
          } else if (n.x + n.radius > width) {
            n.x = width - n.radius
            n.vx = -Math.abs(n.vx)
          }
          if (n.y - n.radius < 0) {
            n.y = n.radius
            n.vy = Math.abs(n.vy)
          } else if (n.y + n.radius > height) {
            n.y = height - n.radius
            n.vy = -Math.abs(n.vy)
          }

          // Smooth independent opacity pulse between 0.3 and 0.7
          n.alpha += n.alphaDir * n.alphaSpeed * dtFactor
          if (n.alpha >= 0.7) {
            n.alpha = 0.7
            n.alphaDir = -1
          } else if (n.alpha <= 0.3) {
            n.alpha = 0.3
            n.alphaDir = 1
          }

          // Original hover repulse (distance 100)
          if (mouse.active) {
            const dx = n.x - mouse.x
            const dy = n.y - mouse.y
            const dSq = dx * dx + dy * dy
            if (dSq > 1 && dSq < REPULSE_SQ) {
              const d = Math.sqrt(dSq)
              const push = ((REPULSE_DIST - d) / REPULSE_DIST) * 3.8 * dtFactor
              n.x += (dx / d) * push
              n.y += (dy / d) * push
            }
          }
        }

        if (mouse.active) {
          const dx = mouse.x - lastTrailX
          const dy = mouse.y - lastTrailY
          if (dx * dx + dy * dy > 180) {
            mouseTrail.push({ x: mouse.x, y: mouse.y, age: 0 })
            if (mouseTrail.length > 16) mouseTrail.shift()
            lastTrailX = mouse.x
            lastTrailY = mouse.y
          }
        }

        for (const point of mouseTrail) point.age += dtFactor
        mouseTrail = mouseTrail.filter((point) => point.age < 90)
        if (huntPulse > 0) huntPulse -= dtFactor

        huntBursts = huntBursts.filter((particle) => {
          particle.x += particle.vx * dtFactor
          particle.y += particle.vy * dtFactor
          particle.vx *= Math.pow(0.96, dtFactor)
          particle.vy = particle.vy * Math.pow(0.96, dtFactor) + 0.04 * dtFactor
          particle.alpha -= particle.decay * dtFactor
          return particle.alpha > 0.02
        })
        huntRipples = huntRipples.filter((ripple) => {
          ripple.radius += (ripple.maxRadius - ripple.radius) * 0.14 * dtFactor
          ripple.alpha -= 0.032 * dtFactor
          return ripple.alpha > 0.02
        })

        if (huntIndex >= 0 && huntIndex < nodes.length) {
          const target = nodes[huntIndex]
          if (mouse.active) {
            const dx = mouse.x - target.x
            const dy = mouse.y - target.y
            const distSq = dx * dx + dy * dy
            if (distSq < 105 * 105) {
              huntProgress += (1 - Math.sqrt(distSq) / 105) * 0.038 * dtFactor
              if (huntProgress >= 1) {
                huntBursts.push(
                  ...Array.from({ length: 14 }, (_, i) => {
                    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.18
                    const speed = 1.1 + Math.random() * 1.8
                    return {
                      x: target.x,
                      y: target.y,
                      vx: Math.cos(angle) * speed,
                      vy: Math.sin(angle) * speed,
                      radius: 1.2 + Math.random() * 1.4,
                      alpha: 0.9,
                      decay: 0.028 + Math.random() * 0.018,
                      kind: (i % 3) as 0 | 1 | 2,
                    }
                  }),
                )
                huntRipples.push(
                  { x: target.x, y: target.y, radius: 4, maxRadius: 42, alpha: 0.5, kind: 1 },
                  { x: target.x, y: target.y, radius: 2, maxRadius: 30, alpha: 0.36, kind: 0 },
                )
                huntPulse = 42
                huntProgress = 0
                huntIndex = Math.floor(Math.random() * nodes.length)
              }
            } else {
              huntProgress = Math.max(0, huntProgress - 0.012 * dtFactor)
            }
          } else {
            huntProgress = Math.max(0, huntProgress - 0.008 * dtFactor)
          }
        }
      }

      // Draw purple constellation links (original: #a855f7, distance 150, opacity 0.2, width 1)
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dSq = dx * dx + dy * dy
          if (dSq < LINK_DIST_SQ) {
            const opacity = (1 - Math.sqrt(dSq) / LINK_DIST) * 0.24
            ctx.strokeStyle = `rgba(168, 85, 247, ${opacity})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Draw particle circles (flat arcs, zero shadowBlur or gradient allocations)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        ctx.fillStyle = `rgba(${NODE_COLORS[n.kind]}, ${n.alpha})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (mouseTrail.length > 1) {
        ctx.lineWidth = 1
        for (let i = 1; i < mouseTrail.length; i++) {
          const a = mouseTrail[i - 1]
          const b = mouseTrail[i]
          const fade = Math.max(0, 1 - b.age / 90)
          const dx = b.x - a.x
          const dy = b.y - a.y
          if (Math.hypot(dx, dy) < 110) {
            ctx.strokeStyle = `rgba(168, 85, 247, ${fade * 0.04})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }

          ctx.fillStyle = `rgba(34, 211, 238, ${fade * 0.1})`
          ctx.beginPath()
          ctx.arc(b.x, b.y, 1.1, 0, Math.PI * 2)
          ctx.fill()
        }

        for (const point of mouseTrail) {
          const fade = Math.max(0, 1 - point.age / 90)
          for (const node of nodes) {
            const dx = point.x - node.x
            const dy = point.y - node.y
            const distanceSq = dx * dx + dy * dy
            if (distanceSq < 34 * 34) {
              ctx.strokeStyle = `rgba(168, 85, 247, ${fade * 0.045 * (1 - Math.sqrt(distanceSq) / 34)})`
              ctx.beginPath()
              ctx.moveTo(point.x, point.y)
              ctx.lineTo(node.x, node.y)
              ctx.stroke()
            }
          }
        }
      }

      if (huntIndex >= 0 && huntIndex < nodes.length) {
        const target = nodes[huntIndex]
        const huntDist = mouse.active
          ? Math.hypot(mouse.x - target.x, mouse.y - target.y)
          : 9999
        const huntReveal = huntDist < 150

        if (huntPulse > 0) {
          const pulseRadius = 18 + (42 - huntPulse) * 1.35
          ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, huntPulse / 42) * 0.58})`
          ctx.beginPath()
          ctx.arc(target.x, target.y, pulseRadius, 0, Math.PI * 2)
          ctx.stroke()
          ctx.strokeStyle = `rgba(168, 85, 247, ${Math.max(0, huntPulse / 42) * 0.34})`
          ctx.beginPath()
          ctx.arc(target.x, target.y, pulseRadius * 0.62, 0, Math.PI * 2)
          ctx.stroke()
        } else {
          const nearMouse = huntReveal
          if (nearMouse || huntProgress > 0) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.22 + huntProgress * 0.48})`
            ctx.beginPath()
            ctx.arc(target.x, target.y, 9 + huntProgress * 8, 0, Math.PI * 2)
            ctx.stroke()
          }
          ctx.strokeStyle = `rgba(34, 211, 238, ${huntReveal ? 0.15 : 0.07})`
          ctx.beginPath()
          ctx.arc(target.x, target.y, huntReveal ? 12 : 8, 0, Math.PI * 2)
          ctx.stroke()
          if (huntProgress > 0) {
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)'
            ctx.beginPath()
            ctx.arc(target.x, target.y, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * huntProgress)
            ctx.stroke()
          }
        }

        ctx.fillStyle = `rgba(34, 211, 238, ${huntReveal ? 0.72 + huntProgress * 0.28 : 0.48 + huntProgress * 0.52})`
        ctx.beginPath()
        ctx.arc(target.x, target.y, huntReveal ? 3.2 + huntProgress * 2.2 : 2.8, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const ripple of huntRipples) {
        ctx.lineWidth = ripple.kind === 1 ? 1.2 : 1
        ctx.strokeStyle = `rgba(${NODE_COLORS[ripple.kind]}, ${ripple.alpha})`
        ctx.beginPath()
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
        ctx.stroke()
      }

      for (const particle of huntBursts) {
        ctx.fillStyle = `rgba(${NODE_COLORS[particle.kind]}, ${particle.alpha})`
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        ctx.fill()
      }

    }

    const tick = (now: number) => {
      if (isHidden) {
        animId = 0
        return
      }
      if (now - lastTime >= MIN_FRAME_MS) {
        const rawDt = lastTime === 0 ? 16.67 : Math.min(now - lastTime, 50)
        const dtFactor = rawDt / 16.67
        lastTime = now
        renderFrame(true, dtFactor)
      }
      animId = requestAnimationFrame(tick)
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    }

    const handleMouseLeave = () => {
      mouse.active = false
    }

    const handleVisibility = () => {
      isHidden = document.hidden
      if (isHidden && animId) {
        cancelAnimationFrame(animId)
        animId = 0
      } else if (!isHidden && !reducedMotion && !animId) {
        lastTime = 0
        animId = requestAnimationFrame(tick)
      }
    }

    let resizeTimer = 0
    const handleResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(resize, 150)
    }

    resize()
    if (!reducedMotion) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
      document.addEventListener('mouseleave', handleMouseLeave)
      document.addEventListener('visibilitychange', handleVisibility)
      animId = requestAnimationFrame(tick)
    }
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      if (animId) cancelAnimationFrame(animId)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-55 max-md:hidden"
    />
  )
}
