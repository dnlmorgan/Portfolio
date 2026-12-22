import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type SectionKey = 'home' | 'about' | 'experience' | 'projects' | 'contact'
export type ThemeMode = 'dark' | 'light'

type NavbarProps = {
  activeSection: SectionKey
  onNavigate: (section: SectionKey) => void
  theme: ThemeMode
  onToggleTheme: () => void
}

const links: Array<{ label: string; key: Exclude<SectionKey, 'home'> }> = [
  { label: 'About', key: 'about' },
  { label: 'Experience', key: 'experience' },
  { label: 'Projects', key: 'projects' },
  { label: 'Contact', key: 'contact' },
]

const socials = [
  { label: 'Devpost', short: 'DP', href: 'https://devpost.com/danielmichelmorgan' },
  { label: 'GitHub', short: 'GH', href: 'https://github.com/dnlmorgan/' },
  { label: 'LinkedIn', short: 'LI', href: 'https://www.linkedin.com/in/danielmmorgan/' },
]

function ThemeIcon({ theme }: { theme: ThemeMode }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {theme === 'dark' ? (
        <>
          <circle cx="12" cy="12" r="3.7" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </>
      ) : (
        <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
      )}
    </svg>
  )
}

export default function Navbar({ activeSection, onNavigate, theme, onToggleTheme }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const pillRef = useRef<HTMLSpanElement>(null)
  const tabRefs = useRef<Partial<Record<Exclude<SectionKey, 'home'>, HTMLButtonElement | null>>>({})

  const updatePill = useCallback(() => {
    const pill = pillRef.current
    if (!pill) return
    if (activeSection === 'home') {
      pill.style.opacity = '0'
      return
    }
    const activeEl = tabRefs.current[activeSection]
    if (!activeEl) return
    pill.style.left = `${activeEl.offsetLeft}px`
    pill.style.width = `${activeEl.offsetWidth}px`
    pill.style.opacity = '1'
  }, [activeSection])

  useLayoutEffect(() => {
    updatePill()
  }, [updatePill])

  useEffect(() => {
    window.addEventListener('resize', updatePill, { passive: true })
    return () => window.removeEventListener('resize', updatePill)
  }, [updatePill])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isMenuOpen])

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        {/* Left wordmark pill (no logo image, just clean type) */}
        <button
          type="button"
          onClick={() => {
            onNavigate('home')
            setIsMenuOpen(false)
          }}
          data-cursor-label="top ↑"
          className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-2 text-[13px] font-semibold tracking-tight text-bone backdrop-blur-md transition-all duration-200 hover:border-cyan-accent/45 hover:text-cyan-accent sm:px-4 ${
            scrolled
              ? 'border-bone/12 bg-[var(--nav-bg-scrolled)] shadow-[var(--nav-shadow)]'
              : 'border-bone/10 bg-[var(--nav-bg)]'
          }`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-accent to-purple-accent"
            aria-hidden="true"
          />
          <span>Daniel Morgan</span>
        </button>

        {/* Center floating tab-pill switcher (desktop) */}
        <div
          className={`pointer-events-auto relative hidden items-center rounded-full border p-1 backdrop-blur-md transition-all duration-200 md:flex ${
            scrolled
              ? 'border-bone/14 bg-[var(--nav-bg-scrolled)] shadow-[var(--nav-shadow)]'
              : 'border-bone/10 bg-[var(--nav-bg)]'
          }`}
        >
          {/* Sliding active tab indicator */}
          <span
            ref={pillRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-gradient-to-r from-cyan-accent/18 via-purple-accent/22 to-pink-accent/14 border border-cyan-accent/35 opacity-0 transition-[left,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {links.map((link) => {
            const isActive = activeSection === link.key
            return (
              <button
                key={link.key}
                ref={(el) => {
                  tabRefs.current[link.key] = el
                }}
                type="button"
                onClick={() => onNavigate(link.key)}
                data-cursor-label={link.label.toLowerCase()}
                className={`relative z-10 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                  isActive ? 'text-bone' : 'text-bone-muted hover:text-bone'
                }`}
              >
                {link.label}
              </button>
            )
          })}
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {/* Right social links pill (desktop) */}
          <div
            className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 backdrop-blur-md transition-all duration-200 md:flex ${
              scrolled
                ? 'border-bone/12 bg-[var(--nav-bg-scrolled)] shadow-[var(--nav-shadow)]'
                : 'border-bone/10 bg-[var(--nav-bg)]'
            }`}
          >
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-2.5 py-1 text-[13px] font-medium text-bone-muted transition-colors hover:bg-bone/[0.06] hover:text-cyan-accent"
              >
                <span className="hidden lg:inline">{s.label}</span>
                <span className="lg:hidden">{s.short}</span>
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'light'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className={`pointer-events-auto hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border text-bone-muted backdrop-blur-md transition-[border-color,color,background-color] hover:border-cyan-accent/50 hover:text-cyan-accent md:flex md:h-10 md:w-10 ${
              scrolled
                ? 'border-bone/14 bg-[var(--nav-bg-scrolled)] shadow-[var(--nav-shadow)]'
                : 'border-bone/10 bg-[var(--nav-bg)]'
            }`}
          >
            <ThemeIcon theme={theme} />
          </button>
        </div>

        {/* Mobile Menu Pill Toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((v) => !v)}
          className={`pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md text-bone-muted transition-colors hover:border-cyan-accent/50 hover:text-bone md:hidden ${
            scrolled || isMenuOpen
              ? 'border-bone/14 bg-[var(--nav-bg-scrolled)] shadow-[var(--nav-shadow)]'
              : 'border-bone/10 bg-[var(--nav-bg)]'
          }`}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {isMenuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <>
                <line x1="5" y1="9" x2="19" y2="9" />
                <line x1="5" y1="15" x2="19" y2="15" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Floating Dropdown Pill Card */}
      {isMenuOpen && (
        <div id="mobile-navigation" className="pointer-events-auto mx-auto mt-2.5 max-w-6xl rounded-2xl border border-bone/12 bg-[var(--nav-bg-menu)] p-3 backdrop-blur-md shadow-[var(--nav-menu-shadow)] md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {links.map((link) => {
              const isActive = activeSection === link.key
              return (
                <button
                  key={link.key}
                  type="button"
                  onClick={() => {
                    onNavigate(link.key)
                    setIsMenuOpen(false)
                  }}
                  className={`flex min-h-11 items-center rounded-xl border px-3 text-left text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'border-cyan-accent/30 bg-cyan-accent/[0.1] text-bone'
                      : 'border-bone/10 bg-bone/[0.025] text-bone-muted hover:border-bone/20 hover:bg-bone/[0.05] hover:text-bone'
                  }`}
                >
                  {link.label}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center rounded-full px-1.5 text-[12px] font-medium text-bone-muted transition-colors hover:text-cyan-accent"
              >
                {s.label} ↗
              </a>
            ))}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-pressed={theme === 'light'}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bone/10 bg-bone/[0.03] text-bone-muted transition-colors hover:border-cyan-accent/40 hover:text-cyan-accent"
            >
              <ThemeIcon theme={theme} />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
