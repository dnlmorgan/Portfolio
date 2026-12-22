import { useReveal } from '../hooks/useReveal'

type Project = {
  index: string
  title: string
  subtitle: string
  description: string
  tech: string[]
  link: string
  featured?: boolean
}

const projects: Project[] = [
  {
    index: '01',
    title: 'SURGE',
    subtitle: 'Real-Time Flood Response Platform',
    description:
      'Built a two-way real-time emergency communication platform that synchronizes government directives, evacuation routes, SOS reports, and resident updates across separate interfaces. Integrated Gemini and ElevenLabs into a contextual voice agent for speech-to-text, text-to-speech, live emergency queries, and location-based incident reporting.',
    tech: ['Next.js', 'React', 'TypeScript', 'Snowflake', 'Gemini', 'ElevenLabs'],
    link: 'https://github.com/dnlmorgan/SURGE',
    featured: true,
  },
  {
    index: '02',
    title: 'UBC Pair',
    subtitle: 'AI-Powered Campus Matchmaking Platform',
    description:
      'Built a full-stack campus matchmaking platform using Next.js, TypeScript, and Firebase, implementing a compatibility algorithm across interests, personality traits, and availability. Integrated LLM APIs to generate personalized match recommendations from user profiles and compatibility data.',
    tech: ['Next.js', 'TypeScript', 'Firebase', 'LLM APIs'],
    link: 'https://github.com/dnlmorgan/UBC-Pair',
  },
  {
    index: '03',
    title: 'Mockr',
    subtitle: 'AI Interview Simulation Platform',
    description:
      'Built an AI-powered mock interview platform during a 24-hour hackathon using TypeScript, Python, OpenCV, and LLM APIs. Integrated speech, computer vision, and AI components into an end-to-end interview simulation workflow.',
    tech: ['TypeScript', 'Python', 'OpenCV', 'LLM APIs'],
    link: 'https://github.com/dnlmorgan/Mockr',
  },
  {
    index: '04',
    title: 'Pawmora',
    subtitle: 'Social Pet Matching Platform',
    description:
      'Translated user research and competitive analysis into product requirements for a social pet adoption platform. Built a React, TypeScript, and Supabase MVP with core user and pet-matching functionality.',
    tech: ['React', 'TypeScript', 'Supabase'],
    link: 'https://github.com/dnlmorgan/Pawmora',
  },
  {
    index: '05',
    title: 'Anchor',
    subtitle: 'Peer Accountability Productivity App',
    description:
      'Led primary user research and designed a peer-based productivity platform in Figma, using survey insights to inform product decisions. Developed social accountability and incentive-based features to improve user engagement and productivity.',
    tech: ['Figma', 'UX Research', 'Product Design'],
    link: 'https://pin-child-74912954.figma.site',
  },
]

export default function Projects() {
  const { ref, visible } = useReveal()

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="text-xs font-medium tabular-nums text-cyan-accent">03</span>
        <span className="eyebrow">Projects</span>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="section-heading">Selected work</h2>
        <a
          href="https://github.com/dnlmorgan/"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-bone-dim transition-colors hover:text-cyan-accent"
        >
          More on GitHub ↗
        </a>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
        {projects.map((project) => (
          <a
            key={project.title}
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className={`group relative flex flex-col justify-between rounded-2xl border border-bone/10 bg-surface/75 p-4 sm:p-7 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-cyan-accent/40 hover:bg-surface-elevated ${
              project.featured ? 'md:col-span-2 md:grid md:grid-cols-[1.05fr_1.35fr] md:gap-10 md:items-start' : ''
            }`}
          >
            {/* Top accent hairline on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-cyan-accent/0 via-purple-accent/0 to-pink-accent/0 transition-all duration-300 group-hover:from-cyan-accent/70 group-hover:via-purple-accent/60 group-hover:to-pink-accent/40"
            />

            <div className="flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium tabular-nums text-cyan-accent">
                    {project.index}
                    {project.featured && (
                      <span className="ml-2.5 text-purple-accent">· Featured</span>
                    )}
                  </span>
                  <h3
                    className={`mt-2 font-semibold tracking-tight text-bone transition-colors group-hover:text-cyan-accent ${
                      project.featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                    }`}
                  >
                    {project.title}
                  </h3>
                  <p className="mt-1 text-sm text-bone-dim">{project.subtitle}</p>
                </div>

                {!project.featured && (
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bone/12 text-bone-muted transition-all duration-200 group-hover:border-cyan-accent/55 group-hover:text-cyan-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                )}
              </div>

              {project.featured && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span key={t} className="chip group-hover:border-bone/15">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className={`flex flex-col justify-between ${project.featured ? 'mt-5 md:mt-0 md:h-full' : 'mt-5'}`}>
              <p className="text-sm sm:text-[15px] leading-relaxed text-bone-muted">
                {project.description}
              </p>

              {project.featured ? (
                <div className="mt-6 flex justify-end">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bone/12 text-bone-muted transition-all duration-200 group-hover:border-cyan-accent/55 group-hover:text-cyan-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </div>
              ) : (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span key={t} className="chip group-hover:border-bone/15">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
