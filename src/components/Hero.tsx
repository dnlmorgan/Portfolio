import { useEffect, useState } from 'react'
import type { SectionKey } from './Navbar'

type HeroProps = {
  onNavigate: (section: SectionKey) => void
}

const PHRASES: Array<{ text: string; pause: number }> = [
  { text: 'Daniel Morgan.', pause: 3000 },
  { text: 'a developer.', pause: 2000 },
  { text: 'a designer.', pause: 2000 },
  { text: 'a builder.', pause: 2000 },
]

const RESUME_URL =
  'https://drive.google.com/file/d/1NtBOqw5m1UeuKaS30ZWOLGKLYJ8wZEzw/view?usp=sharing'

/** Zero-dependency typewriter that respects prefers-reduced-motion. */
function useTypewriter(phrases: Array<{ text: string; pause: number }>) {
  const [text, setText] = useState(phrases[0].text)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let phraseIndex = 0
    let charIndex = phrases[0].text.length
    let deleting = false
    let timer = 0

    const step = () => {
      const current = phrases[phraseIndex]

      if (!deleting) {
        if (charIndex < current.text.length) {
          charIndex += 1
          setText(current.text.slice(0, charIndex))
          timer = window.setTimeout(step, 52)
        } else {
          deleting = true
          timer = window.setTimeout(step, current.pause)
        }
      } else {
        if (charIndex > 0) {
          charIndex -= 1
          setText(current.text.slice(0, charIndex))
          timer = window.setTimeout(step, 28)
        } else {
          deleting = false
          phraseIndex = (phraseIndex + 1) % phrases.length
          timer = window.setTimeout(step, 260)
        }
      }
    }

    timer = window.setTimeout(() => {
      deleting = true
      step()
    }, phrases[0].pause)

    return () => window.clearTimeout(timer)
  }, [phrases])

  return text
}

export default function Hero({ onNavigate }: HeroProps) {
  const typed = useTypewriter(PHRASES)

  return (
    <div className="flex min-h-[100svh] flex-col justify-end gap-6 pt-24 pb-16 sm:gap-9 sm:pt-28 sm:pb-28 md:pb-32">
      <div className="hero-rise hero-rise-1">
        <span className="text-[11px] sm:text-sm font-medium uppercase tracking-[0.24em] sm:tracking-[0.32em] text-cyan-accent">
          UBC Business &amp; CS Student
        </span>
      </div>

      <div>
        <h1 className="hero-rise hero-rise-2 min-h-[2.3em] text-[clamp(1.95rem,8.7vw,2.125rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-bone sm:min-h-[1.25em] sm:text-[clamp(2rem,5vw,3.75rem)]">
          <span className="block sm:inline">Hello World! I'm </span>
          <span className="block bg-gradient-to-r from-purple-accent to-cyan-accent bg-clip-text text-transparent sm:inline">
            {typed}
            <span className="typing-caret" aria-hidden="true" />
          </span>
        </h1>

        <div className="hero-rise hero-rise-3 mt-6 flex flex-wrap items-center gap-1 sm:mt-10 sm:gap-4">
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-purple-accent to-pink-accent px-2.5 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_24px_-6px_rgba(168,85,247,0.45)] transition-opacity hover:opacity-90 sm:px-6 sm:py-3 sm:text-sm"
          >
            Resume Link
          </a>

          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="hero-project-button inline-flex min-h-11 items-center justify-center rounded-full bg-cyan-accent px-2.5 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-cyan-300 sm:px-6 sm:py-3 sm:text-sm"
          >
            View Projects
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-bone/20 px-2.5 py-2.5 text-[13px] font-semibold text-bone-muted transition-colors hover:border-bone/40 hover:text-bone sm:px-6 sm:py-3 sm:text-sm"
          >
            Let's Connect
          </button>
        </div>
      </div>
    </div>
  )
}
