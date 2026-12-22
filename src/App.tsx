import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Navbar, { type SectionKey, type ThemeMode } from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Contact from './components/Contact'
import ParticlesBackground from './components/ParticlesBackground'
import CustomCursor from './components/CustomCursor'

const NAV_OFFSET = 64
const getScrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

/** Static topographic contour lines (pure SVG, zero runtime cost). */
function TopoContours() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.045]"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <path
        d="M-80 620C140 540 260 660 460 570C660 480 790 300 1010 340C1230 380 1320 220 1520 180"
        stroke="var(--contour-color)"
        strokeWidth="1"
      />
      <path
        d="M-80 660C160 580 290 700 500 610C710 520 820 340 1040 380C1260 420 1340 270 1520 230"
        stroke="var(--contour-color)"
        strokeWidth="1"
      />
      <path
        d="M-80 700C180 625 320 740 540 650C760 560 860 390 1080 425C1300 460 1370 320 1520 280"
        stroke="var(--contour-accent)"
        strokeWidth="1"
      />
      <path
        d="M-60 220C120 280 240 160 430 190C620 220 710 110 920 130C1130 150 1280 40 1500 80"
        stroke="var(--contour-color)"
        strokeWidth="1"
      />
      <path
        d="M-60 260C140 315 270 200 460 230C650 260 750 155 960 170C1170 185 1300 85 1500 125"
        stroke="var(--contour-accent)"
        strokeWidth="1"
      />
      <circle cx="1140" cy="640" r="140" stroke="var(--contour-color)" strokeWidth="0.9" />
      <circle cx="1140" cy="640" r="195" stroke="var(--contour-color)" strokeWidth="0.7" />
      <circle cx="1140" cy="640" r="255" stroke="var(--contour-color)" strokeWidth="0.5" />
    </svg>
  )
}

export default function App() {
  const homeRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLElement>(null)
  const experienceRef = useRef<HTMLElement>(null)
  const projectsRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)

  const [activeSection, setActiveSection] = useState<SectionKey>('home')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const savedTheme = window.localStorage.getItem('portfolio-theme')
    if (savedTheme === 'light') document.documentElement.dataset.theme = 'light'
    return savedTheme === 'light' ? 'light' : 'dark'
  })

  const handleToggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    setTheme(nextTheme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('portfolio-theme', theme)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#07090f' : '#f5f7fb')
  }, [theme])

  const sections = useMemo(
    () => ({
      home: homeRef,
      about: aboutRef,
      experience: experienceRef,
      projects: projectsRef,
      contact: contactRef,
    }),
    []
  )

  const handleNavigate = useCallback(
    (section: SectionKey) => {
      if (section === 'home') {
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`)
        return
      }
      const el = sections[section]?.current
      if (!el) return
      el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' })
      window.history.pushState(null, '', `#${section}`)
    },
    [sections]
  )

  useEffect(() => {
    const ordered: Array<[SectionKey, HTMLElement | null]> = [
      ['about', aboutRef.current],
      ['experience', experienceRef.current],
      ['projects', projectsRef.current],
      ['contact', contactRef.current],
    ]

    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    let rafId = 0
    const updateActive = () => {
      rafId = 0
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      if (scrollY + vh >= docHeight - 24) {
        setActiveSection('contact')
        return
      }

      const spyLine = NAV_OFFSET + 1
      let current: SectionKey = 'home'
      for (const [key, el] of ordered) {
        if (!el) continue
        if (el.getBoundingClientRect().top <= spyLine) {
          current = key
        }
      }
      setActiveSection(current)
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive)
    }

    updateActive()
    const hash = window.location.hash.slice(1)
    if (hash && hash in sections) {
      window.requestAnimationFrame(() => {
        const el = sections[hash as SectionKey]?.current
        if (el) {
          if (hash === 'home') {
            window.scrollTo({ top: 0, behavior: 'auto' })
          } else {
            el.scrollIntoView({ behavior: 'instant', block: 'start' })
          }
        }
      })
    }

    const onPopState = () => {
      const hash = window.location.hash.slice(1)
      if (!hash || hash === 'home') {
        window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        return
      }
      if (!(hash in sections)) return
      const el = sections[hash as SectionKey]?.current
      if (!el) return
      el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('popstate', onPopState)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('popstate', onPopState)
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [sections])

  return (
    <div className="relative min-h-screen bg-ink text-bone overflow-x-clip">
      {/* Lightweight static topographic grid + subtle contour lines */}
      <div className="topo-grid-bg pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <TopoContours />
      <div className="topo-vignette pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {/* Interactive native-canvas constellation field */}
      <ParticlesBackground />

      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      <CustomCursor theme={theme} />

      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <section ref={homeRef} id="home" className="scroll-mt-0">
          <Hero onNavigate={handleNavigate} />
        </section>

        <section ref={aboutRef} id="about" className="pt-8 pb-10 md:pt-14 md:pb-24 scroll-mt-[64px]">
          <About />
        </section>

        <section
          ref={experienceRef}
          id="experience"
          className="pt-8 pb-10 md:pt-14 md:pb-24 scroll-mt-[64px]"
        >
          <Experience />
        </section>

        <section
          ref={projectsRef}
          id="projects"
          className="pt-8 pb-10 md:pt-14 md:pb-24 scroll-mt-[64px]"
        >
          <Projects />
        </section>

        <section
          ref={contactRef}
          id="contact"
          className="min-h-[calc(100svh-64px)] scroll-mt-[64px] pt-8 pb-10 md:pt-14 md:pb-24"
        >
          <Contact onNavigate={handleNavigate} />
        </section>
      </main>
    </div>
  )
}
