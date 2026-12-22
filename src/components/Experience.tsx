import { useReveal } from '../hooks/useReveal'

const workExperience = [
  {
    role: 'Software Engineering Intern',
    company: 'GeoIntel',
    period: 'Apr 2026 - Aug 2026',
    details: [
      'Developed and optimized computer-vision pipelines for City of Calgary and City of Edmonton urban tree-canopy projects, processing aerial imagery and LiDAR with PyTorch, TensorFlow, LibTorch, and GDAL.',
      'Built model training, evaluation, and optimization workflows for large-scale geospatial datasets, improving reliability across diverse imagery and spatial data.',
      'Implemented C++ inference and spatial-processing pipelines, using Eigen and KD-tree searches to accelerate geometric operations.',
    ],
  },
]

const leadershipExperience = [
  {
    role: 'Events Director',
    company: 'UBC Startups',
    period: 'Jul 2026 - Present',
    detail:
      'Coordinate startup and technical events with founders, industry professionals, and student teams.',
  },
  {
    role: 'Event Manager',
    company: 'Sauder Summit Case Competition',
    period: 'Jan 2026 - Mar 2026',
    detail:
      'Managed event logistics for 16 teams and served as liaison between competitors, judges, and organizers.',
  },
  {
    role: 'Club Executive',
    company: 'Citizens of Churchill Club',
    period: 'Sep 2022 - Jun 2025',
    detail: 'Led school events for 1,500+ attendees, coordinating 150+ volunteers.',
  },
  {
    role: 'Builder & Programmer',
    company: 'VEX Robotics',
    period: 'Jun 2023 - May 2024',
    detail: 'Built and tested C++ robotics systems; competed at the VEX World Championship.',
  },
]

export default function Experience() {
  const { ref, visible } = useReveal()

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div className="mb-8 flex items-baseline gap-3">
        <span className="text-xs font-medium tabular-nums text-cyan-accent">02</span>
        <span className="eyebrow">Experience</span>
      </div>

      <h2 className="section-heading">Work &amp; leadership</h2>

      {/* Featured work experience ledger */}
      <div className="mt-8">
        {workExperience.map((item) => (
          <article
            key={`${item.role}-${item.company}`}
            className="border-t border-bone/12 pt-6 pb-8 md:grid md:grid-cols-[1.05fr_1.35fr] md:gap-10"
          >
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-bone">
                {item.role}
                <span className="text-bone-dim font-normal"> · {item.company}</span>
              </h3>
              <p className="mt-1 text-xs font-medium tabular-nums text-bone-dim">{item.period}</p>
            </div>

            <div className="mt-5 md:mt-0">
              <ul className="space-y-2.5 text-[15px] leading-relaxed text-bone-muted">
                {item.details.map((detail) => (
                  <li key={detail} className="flex gap-3">
                    <span
                      className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-purple-accent"
                      aria-hidden="true"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      {/* Leadership & volunteer ruled grid */}
      <div className="mt-8">
        <div className="grid gap-x-10 border-t border-bone/12 md:grid-cols-2">
          {leadershipExperience.map((item) => (
            <article
              key={`${item.role}-${item.company}`}
              className="group border-b border-bone/[0.08] py-6 transition-colors"
            >
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-bone">
                  {item.role}
                  <span className="font-normal text-bone-dim"> · {item.company}</span>
                </h3>
                <p className="mt-1 text-xs font-medium tabular-nums text-bone-dim">{item.period}</p>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-bone-muted">{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
