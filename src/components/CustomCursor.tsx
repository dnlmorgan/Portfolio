import { useEffect, useRef, useState } from 'react'
import type { ThemeMode } from './Navbar'

const INTERACTIVE_SELECTOR =
  'a,button,input,textarea,select,summary,[role="button"],.interactive-hover'

interface BurstParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  decay: number
  colorRgb: string
}

interface Ripple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  lineWidth: number
  colorRgb: string
}

interface TrailPoint {
  x: number
  y: number
}

interface CachedTarget {
  el: HTMLElement
  cx: number
  cy: number
  w: number
  h: number
  br: number
  dirty: boolean
}

function resolveLabel(el: HTMLElement): string {
  const custom = el.getAttribute('data-cursor-label')
  if (custom) return custom

  const tag = el.tagName.toLowerCase()
  const anchor = tag === 'a' ? el : el.closest('a')
  const href = anchor?.getAttribute('href') ?? ''
  const text = (el.textContent ?? '').trim().toLowerCase()

  if (href.startsWith('mailto:') || text.includes('gmail.com')) return 'say hello'
  if (text.includes('resume') || href.includes('drive.google.com')) return 'resume ↗'
  if (href.includes('github.com')) return 'github ↗'
  if (href.includes('linkedin.com')) return 'linkedin ↗'
  if (href.includes('devpost.com')) return 'devpost ↗'
  if (href.includes('figma.com') || href.includes('figma.site')) return 'figma ↗'

  if (tag === 'input' || tag === 'textarea') return 'type'
  if (el.getAttribute('type') === 'submit') return 'submit'
  if (anchor) return href.startsWith('http') ? 'open ↗' : 'view →'
  if (text.includes('project')) return 'view →'
  if (text.includes('connect') || text.includes('contact')) return 'connect'
  if (text.includes('copy')) return 'copy'
  return ''
}

const FRAME_PAD = 14 // 7px uniform margin on all 4 sides

function readTargetMetrics(el: HTMLElement): CachedTarget {
  const rect = el.getBoundingClientRect()
  const rawBr = window.getComputedStyle(el).borderRadius
  const paddedH = rect.height + FRAME_PAD
  let br = 10
  if (rawBr) {
    if (rawBr.endsWith('%')) br = paddedH / 2
    else {
      const parsed = parseFloat(rawBr)
      br = Number.isNaN(parsed) ? 10 : Math.min(parsed + FRAME_PAD / 2, paddedH / 2)
    }
  }
  return {
    el,
    cx: rect.left + rect.width / 2,
    cy: rect.top + rect.height / 2,
    w: rect.width + FRAME_PAD,
    h: paddedH,
    br,
    dirty: false,
  }
}

/**
 * Precision HUD targeting cursor: keeps magnetic snap, rotating reticle,
 * corner brackets, scan sweep, ribbon trail, click burst and context labels,
 * while fixing mobile/reduced-motion waste, layout thrashing, and idle CPU burn.
 */
export default function CustomCursor({ theme }: { theme: ThemeMode }) {
  const [enabled, setEnabled] = useState(false)
  const [scanKey, setScanKey] = useState(0)

  const rootRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dotWrapRef = useRef<HTMLDivElement>(null)
  const dotInnerRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const bracketsRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const cursorColorsRef = useRef({
    primary: '34, 211, 238',
    secondary: '168, 85, 247',
    tertiary: '236, 72, 153',
  })

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const updateEnabled = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches)
    }
    updateEnabled()

    pointerQuery.addEventListener('change', updateEnabled)
    motionQuery.addEventListener('change', updateEnabled)
    return () => {
      pointerQuery.removeEventListener('change', updateEnabled)
      motionQuery.removeEventListener('change', updateEnabled)
    }
  }, [])

  useEffect(() => {
    const styles = window.getComputedStyle(document.documentElement)
    cursorColorsRef.current = {
      primary:
        styles.getPropertyValue('--cursor-primary').trim() || '34, 211, 238',
      secondary:
        styles.getPropertyValue('--cursor-secondary').trim() || '168, 85, 247',
      tertiary:
        styles.getPropertyValue('--cursor-tertiary').trim() || '236, 72, 153',
    }
  }, [theme])

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('custom-cursor-active')
      return
    }

    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const getCursorColors = () => cursorColorsRef.current

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let animId = 0
    let visible = false

    const mouse = { x: -100, y: -100 }
    const prevTick = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    const glowPos = { x: -300, y: -300 }
    let target: CachedTarget | null = null
    let lastLabel = ''

    const trail: TrailPoint[] = []
    let particles: BurstParticle[] = []
    let ripples: Ripple[] = []
    let canvasDirty = false
    let hoverFrames = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (target) target.dirty = true
    }
    resize()

    const applyRingSize = (w: number, h: number, br: number) => {
      if (ringRef.current) {
        ringRef.current.style.width = `${w}px`
        ringRef.current.style.height = `${h}px`
        ringRef.current.style.borderRadius = `${br}px`
        ringRef.current.style.setProperty('--scan-h', `${h}px`)
      }
      if (bracketsRef.current) {
        bracketsRef.current.style.width = `${w}px`
        bracketsRef.current.style.height = `${h}px`
      }
    }

    const startLoop = () => {
      if (!animId) animId = requestAnimationFrame(tick)
    }

    const tick = () => {
      animId = 0

      // Refresh cached rect lazily after scroll/resize or periodically during hover
      // so lifting cards/buttons (hover:-translate-y-0.5) stay pixel-aligned
      if (target) {
        hoverFrames += 1
        if (target.dirty || hoverFrames % 6 === 0) {
          target = readTargetMetrics(target.el)
          applyRingSize(target.w, target.h, target.br)
        }
      } else {
        hoverFrames = 0
      }

      const vx = mouse.x - prevTick.x
      const vy = mouse.y - prevTick.y
      prevTick.x = mouse.x
      prevTick.y = mouse.y
      const speed = Math.hypot(vx, vy)

      // Direct dot tracking + subtle velocity stretch
      if (dotWrapRef.current) {
        dotWrapRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`
      }
      if (dotInnerRef.current) {
        const angle = speed > 1 ? Math.atan2(vy, vx) * (180 / Math.PI) : 0
        const stretch = Math.min(1 + speed * 0.06, 2.2)
        dotInnerRef.current.style.transform = `rotate(${angle}deg) scaleX(${stretch})`
      }

      // Soft ambient glow (no CSS blur filter!)
      glowPos.x += (mouse.x - glowPos.x) * 0.08
      glowPos.y += (mouse.y - glowPos.y) * 0.08
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowPos.x - 170}px, ${glowPos.y - 170}px, 0)`
      }

      // Dead-center lock on hovered elements (prevents frame drift on wide buttons)
      const destX = target ? target.cx : mouse.x
      const destY = target ? target.cy : mouse.y
      const lerp = target ? 0.42 : 0.34
      ringPos.x += (destX - ringPos.x) * lerp
      ringPos.y += (destY - ringPos.y) * lerp

      const ringTransform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`
      if (ringRef.current) ringRef.current.style.transform = ringTransform
      if (bracketsRef.current) bracketsRef.current.style.transform = ringTransform

      // Label tracks pointer cleanly and flips below near the navbar
      if (labelRef.current && lastLabel) {
        const offY = mouse.y < 84 ? 26 : -34
        labelRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y + offY}px, 0) translate(-50%, 0)`
      }

      // Smooth ribbon tail convergence
      let trailMoving = false
      if (trail.length > 0) {
        for (let i = 0; i < trail.length - 1; i++) {
          const dx = trail[i + 1].x - trail[i].x
          const dy = trail[i + 1].y - trail[i].y
          trail[i].x += dx * 0.28
          trail[i].y += dy * 0.28
          if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) trailMoving = true
        }
        const tail = trail[trail.length - 1]
        const lx = mouse.x - tail.x
        const ly = mouse.y - tail.y
        tail.x += lx * 0.28
        tail.y += ly * 0.28
        if (Math.abs(lx) > 0.2 || Math.abs(ly) > 0.2) trailMoving = true
        else if (trail.length > 1) trail.shift()
      }

      // Render canvas only when there is something to draw or clear
      const hasCanvasWork = trail.length > 1 || particles.length > 0 || ripples.length > 0
      if (hasCanvasWork || canvasDirty) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.setLineDash([])
        canvasDirty = hasCanvasWork

        // Ribbon trail follows the active theme's accent colors.
        if (trail.length > 1) {
          ctx.lineCap = 'round'
          for (let i = 0; i < trail.length - 1; i++) {
            const ratio = i / (trail.length - 1)
            ctx.strokeStyle =
              ratio > 0.65
                ? `rgba(${getCursorColors().primary}, ${ratio * 0.36})`
                : ratio > 0.3
                  ? `rgba(${getCursorColors().secondary}, ${ratio * 0.3})`
                  : `rgba(${getCursorColors().tertiary}, ${ratio * 0.22})`
            ctx.lineWidth = 0.6 + ratio * 2.5
            ctx.beginPath()
            ctx.moveTo(trail[i].x, trail[i].y)
            ctx.lineTo(trail[i + 1].x, trail[i + 1].y)
            ctx.stroke()
          }
        }

        // Click burst particles (flat circles, zero gradient allocations)
        if (particles.length > 0) {
          particles = particles.filter((p) => {
            p.x += p.vx
            p.y += p.vy
            p.vx *= 0.96
            p.vy = p.vy * 0.96 + 0.04
            p.alpha -= p.decay
            if (p.alpha <= 0.02) return false
            ctx.fillStyle = `rgba(${p.colorRgb}, ${p.alpha})`
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
            ctx.fill()
            return true
          })
        }

        // Expanding target & click ripples
        if (ripples.length > 0) {
          ripples = ripples.filter((r) => {
            r.radius += (r.maxRadius - r.radius) * 0.14
            r.alpha -= 0.032
            if (r.alpha <= 0.02) return false
            ctx.strokeStyle = `rgba(${r.colorRgb}, ${r.alpha})`
            ctx.lineWidth = r.lineWidth * (1 - (r.radius / r.maxRadius) * 0.5)
            ctx.beginPath()
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
            ctx.stroke()
            return true
          })
        }
      }

      // Auto-sleep RAF when everything has settled (0% idle CPU!)
      const glowMoving =
        Math.abs(mouse.x - glowPos.x) > 0.6 || Math.abs(mouse.y - glowPos.y) > 0.6
      const ringMoving =
        Math.abs(destX - ringPos.x) > 0.25 || Math.abs(destY - ringPos.y) > 0.25
      if (
        speed > 0.2 ||
        glowMoving ||
        ringMoving ||
        trailMoving ||
        particles.length > 0 ||
        ripples.length > 0
      ) {
        startLoop()
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY

      if (!visible) {
        visible = true
        ringPos.x = e.clientX
        ringPos.y = e.clientY
        glowPos.x = e.clientX
        glowPos.y = e.clientY
        prevTick.x = e.clientX
        prevTick.y = e.clientY
        root.classList.add('is-visible')
        document.body.classList.add('custom-cursor-active')
      }

      // Theme changes and React rerenders can cause mouseout/mouseover events
      // to be skipped. Sync the hover target on movement so it cannot remain
      // locked onto the theme button after the cursor moves away.
      const elAtPoint = document.elementFromPoint(e.clientX, e.clientY)?.closest(
        INTERACTIVE_SELECTOR
      ) as HTMLElement | null
      if (elAtPoint !== target?.el) {
        if (elAtPoint) {
          target = readTargetMetrics(elAtPoint)
          hoverFrames = 0
          applyRingSize(target.w, target.h, target.br)
          root.classList.add('is-hover')
          setScanKey((k) => k + 1)

          const label = resolveLabel(elAtPoint)
          lastLabel = label
          if (labelRef.current) {
            labelRef.current.textContent = label
            labelRef.current.classList.toggle('has-label', Boolean(label))
          }
        } else {
          target = null
          root.classList.remove('is-hover')
          applyRingSize(36, 36, 18)
          lastLabel = ''
          if (labelRef.current) {
            labelRef.current.classList.remove('has-label')
          }
        }
      }

      const lastPt = trail[trail.length - 1]
      if (!lastPt || Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) > 4) {
        trail.push({ x: e.clientX, y: e.clientY })
        if (trail.length > 12) trail.shift()
      }

      startLoop()
    }

    const handleMouseOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest(
        INTERACTIVE_SELECTOR
      ) as HTMLElement | null
      if (!el || target?.el === el) return

      target = readTargetMetrics(el)
      hoverFrames = 0
      applyRingSize(target.w, target.h, target.br)
      root.classList.add('is-hover')
      setScanKey((k) => k + 1)

      const label = resolveLabel(el)
      lastLabel = label
      if (labelRef.current) {
        labelRef.current.textContent = label
        labelRef.current.classList.toggle('has-label', Boolean(label))
      }

      // Subtle lock-on pulse from the element center
      ripples.push({
        x: target.cx,
        y: target.cy,
        radius: 6,
        maxRadius: Math.min(Math.max(target.w, target.h) * 0.45 + 16, 110),
        alpha: 0.35,
        lineWidth: 1,
        colorRgb: getCursorColors().secondary,
      })
      startLoop()
    }

    const handleMouseOut = (e: MouseEvent) => {
      if (!target) return
      const related = (e.relatedTarget as HTMLElement | null)?.closest(
        INTERACTIVE_SELECTOR
      ) as HTMLElement | null
      if (related === target.el) return

      target = null
      root.classList.remove('is-hover')
      applyRingSize(36, 36, 18)
      lastLabel = ''
      if (labelRef.current) {
        labelRef.current.classList.remove('has-label')
      }
      startLoop()
    }

    const handleMouseDown = (e: MouseEvent) => {
      root.classList.add('is-clicked')
      mouse.x = e.clientX
      mouse.y = e.clientY

      const canvasRect = canvas.getBoundingClientRect()
      const x = canvasRect.width
        ? (mouse.x - canvasRect.left) * (width / canvasRect.width)
        : mouse.x
      const y = canvasRect.height
        ? (mouse.y - canvasRect.top) * (height / canvasRect.height)
        : mouse.y
      const cursorColors = getCursorColors()
      const burstColors = [
        cursorColors.primary,
        cursorColors.secondary,
        cursorColors.tertiary,
      ]

      // Cap total particles for slow devices
      if (particles.length < 36) {
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.35
          const spd = 1.6 + Math.random() * 3.4
          particles.push({
            x,
            y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            size: 1.4 + Math.random() * 1.8,
            alpha: 0.9,
            decay: 0.028 + Math.random() * 0.018,
            colorRgb: burstColors[i % burstColors.length],
          })
        }
      }

      ripples.push(
        { x, y, radius: 3, maxRadius: 48, alpha: 0.72, lineWidth: 1.4, colorRgb: getCursorColors().primary },
        { x, y, radius: 1, maxRadius: 34, alpha: 0.55, lineWidth: 1, colorRgb: getCursorColors().secondary }
      )
      startLoop()
    }

    const handleMouseUp = (e: MouseEvent) => {
      root.classList.remove('is-clicked')
      const elAtPoint = document.elementFromPoint(e.clientX, e.clientY)?.closest(
        INTERACTIVE_SELECTOR
      ) as HTMLElement | null
      if (elAtPoint !== target?.el) {
        target = elAtPoint ? readTargetMetrics(elAtPoint) : null
        root.classList.toggle('is-hover', Boolean(elAtPoint))
        if (!elAtPoint) {
          applyRingSize(36, 36, 18)
          lastLabel = ''
          if (labelRef.current) {
            labelRef.current.classList.remove('has-label')
          }
        }
      }
    }

    const handleScroll = () => {
      if (target) {
        target.dirty = true
        startLoop()
      }
    }

    const handleLeaveWindow = () => {
      visible = false
      target = null
      root.classList.remove('is-visible')
      root.classList.remove('is-hover')
      root.classList.remove('is-clicked')
      applyRingSize(36, 36, 18)
      lastLabel = ''
      if (labelRef.current) {
        labelRef.current.classList.remove('has-label')
      }
    }

    const handleSelectionChange = () => {
      const selection = document.getSelection()
      root.classList.toggle('is-selecting', Boolean(selection && !selection.isCollapsed))
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseover', handleMouseOver, { passive: true })
    window.addEventListener('mouseout', handleMouseOut, { passive: true })
    window.addEventListener('mousedown', handleMouseDown, { passive: true })
    window.addEventListener('mouseup', handleMouseUp, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true })
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('mouseleave', handleLeaveWindow)
    document.addEventListener('selectionchange', handleSelectionChange)
    handleSelectionChange()

    return () => {
      if (animId) cancelAnimationFrame(animId)
      document.body.classList.remove('custom-cursor-active')
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseover', handleMouseOver)
      window.removeEventListener('mouseout', handleMouseOut)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('scroll', handleScroll, { capture: true })
      window.removeEventListener('resize', resize)
      document.removeEventListener('mouseleave', handleLeaveWindow)
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div ref={glowRef} className="cursor-glow" />
      <canvas ref={canvasRef} className="cursor-canvas" />

      <div ref={dotWrapRef} className="cursor-dot-wrap">
        <div ref={dotInnerRef} className="cursor-dot-inner" />
      </div>

      <div ref={ringRef} className="cursor-ring">
        <svg className="cursor-hud-svg" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="44"
            className="hud-outer"
            stroke="rgba(var(--cursor-primary), 0.62)"
            strokeWidth="1.2"
            fill="none"
            strokeDasharray="20 16 4 16"
          />
          <circle
            cx="50"
            cy="50"
            r="35"
            className="hud-inner"
            stroke="rgba(var(--cursor-secondary), 0.55)"
            strokeWidth="0.9"
            fill="none"
            strokeDasharray="5 12"
          />
          <line x1="50" y1="1" x2="50" y2="8" stroke="rgba(var(--cursor-primary),0.8)" strokeWidth="1.4" />
          <line x1="50" y1="92" x2="50" y2="99" stroke="rgba(var(--cursor-primary),0.8)" strokeWidth="1.4" />
          <line x1="1" y1="50" x2="8" y2="50" stroke="rgba(var(--cursor-primary),0.8)" strokeWidth="1.4" />
          <line x1="92" y1="50" x2="99" y2="50" stroke="rgba(var(--cursor-primary),0.8)" strokeWidth="1.4" />
        </svg>
        {scanKey > 0 && <div key={scanKey} className="cursor-scan-line" />}
      </div>

      <div ref={bracketsRef} className="cursor-brackets">
        <span className="bracket bracket-tl" />
        <span className="bracket bracket-tr" />
        <span className="bracket bracket-bl" />
        <span className="bracket bracket-br" />
      </div>

      <div ref={labelRef} className="cursor-label" />
    </div>
  )
}
