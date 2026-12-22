import { useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import type { SectionKey } from './Navbar'

const EMAIL = 'danielmichelmorgan@gmail.com'

type ContactProps = {
  onNavigate: (section: SectionKey) => void
}

export default function Contact({ onNavigate }: ContactProps) {
  const { ref, visible } = useReveal()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: open mail client if clipboard permission is unavailable
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="text-xs font-medium tabular-nums text-cyan-accent">04</span>
        <span className="eyebrow">Contact</span>
      </div>

      <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-10">
        <div>
          <h2 className="text-[clamp(2.2rem,5vw,3.6rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-bone">
            Say hello.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-bone-muted">
            Always happy to chat about internships, engineering problems, hackathon teams, or
            interesting ideas.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${EMAIL}`}
              className="group inline-flex items-center gap-2 rounded-full border border-bone/15 bg-surface px-4 py-2.5 text-sm font-medium text-bone transition-colors hover:border-cyan-accent/60 hover:text-cyan-accent"
            >
              <span>{EMAIL}</span>
              <span aria-hidden="true" className="text-bone-dim group-hover:text-cyan-accent">
                ↗
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              data-cursor-label={copied ? 'copied!' : 'copy'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                copied
                  ? 'border-cyan-accent/60 bg-cyan-accent/12 text-cyan-accent'
                  : 'border-bone/15 text-bone-muted hover:border-purple-accent/55 hover:text-bone'
              }`}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bone-dim">
            Elsewhere
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end text-sm">
            <a
              href="https://github.com/dnlmorgan/"
              target="_blank"
              rel="noreferrer"
              className="text-bone-muted transition-colors hover:text-cyan-accent"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/danielmmorgan/"
              target="_blank"
              rel="noreferrer"
              className="text-bone-muted transition-colors hover:text-cyan-accent"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://devpost.com/danielmichelmorgan"
              target="_blank"
              rel="noreferrer"
              className="text-bone-muted transition-colors hover:text-cyan-accent"
            >
              Devpost ↗
            </a>
          </div>
        </div>
      </div>

      {/* Minimal colophon footer */}
      <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-bone/10 pt-6 pb-8">
        <span className="text-xs text-bone-dim">
          © {new Date().getFullYear()} Daniel Morgan
        </span>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          data-cursor-label="top ↑"
          className="text-xs font-medium uppercase tracking-[0.14em] text-bone-dim transition-colors hover:text-cyan-accent"
        >
          Back to top ↑
        </button>
      </footer>
    </div>
  )
}
