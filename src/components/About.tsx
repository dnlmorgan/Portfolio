import { useReveal } from '../hooks/useReveal'

const awards = [
  'StormHacks · Best Use of Snowflake (2026)',
  'UBC BUCS Hackathon · Audience Favourite (2026)',
  'UBC BizTech UX Open · Best UX Design (2025)',
  'Alberta VEX Robotics Provincial Champions (2024)',
]

const skillGroups = [
  {
    label: 'Languages',
    items: ['Python', 'C++', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    label: 'Development',
    items: ['React', 'Next.js', 'PyTorch', 'TensorFlow', 'OpenCV', 'Gemini'],
  },
  {
    label: 'Tools & systems',
    items: ['Snowflake', 'GDAL', 'LiDAR', 'Firebase', 'Git', 'Figma'],
  },
]

export default function About() {
  const { ref, visible } = useReveal()

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="text-xs font-medium tabular-nums text-cyan-accent">01</span>
        <span className="eyebrow">About</span>
      </div>

      <h2 className="section-heading">Building systems, solving problems.</h2>

      <div className="mt-6">
        <article>
          <p className="relative max-w-4xl text-[clamp(1.35rem,2.6vw,1.9rem)] font-medium leading-[1.38] tracking-[-0.025em] text-bone">
            I'm drawn to work where <span className="text-gradient-accent">technology meets real people</span>,
            from geospatial vision systems to products that make a difficult moment easier.
          </p>
        </article>

        <dl className="mt-8 grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-[0.8fr_1.15fr_1.05fr]">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-accent">
              Education
            </dt>
            <dd className="mt-2 text-sm font-medium leading-snug text-bone">
              UBC Sauder School of Business
            </dd>
            <dd className="mt-1 text-sm leading-snug text-bone-muted">
              Business &amp; Computer Science · Dean's List
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-accent">
              Key awards
            </dt>
            <dd className="mt-2 space-y-1.5 text-sm leading-[1.45] text-bone-muted">
              {awards.map((award) => (
                <p key={award}>{award}</p>
              ))}
            </dd>
          </div>

          <div className="md:col-span-2 lg:col-span-1">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-accent">
              Skills
            </dt>
            <dd className="mt-2 space-y-1.5 text-sm leading-[1.45] text-bone-muted">
              {skillGroups.map((group) => (
                <p key={group.label}>
                  <strong className="font-medium text-bone">{group.label}:</strong>{' '}
                  {group.items.join(', ')}
                </p>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
