import { useState } from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';
import type { Education, Experience } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

interface JourneyTimelineProps {
  experiences: Experience[];
  education: Education[];
}

export function JourneyTimeline({ experiences, education }: JourneyTimelineProps) {
  const [filter, setFilter] = useState<'all' | 'experience' | 'education'>('all');

  const items = [
    ...experiences.map((exp) => ({
      kind: 'experience' as const,
      id: exp.id,
      title: exp.role,
      org: exp.organization,
      badge: exp.employment_type || 'Experience',
      dateLabel:
        exp.end_date && exp.end_date !== exp.start_date
          ? `${exp.start_date} – ${exp.end_date}`
          : exp.start_date,
      description: exp.description,
      highlights: exp.highlights,
    })),
    ...education.map((edu) => ({
      kind: 'education' as const,
      id: edu.id,
      title: edu.degree,
      org: edu.institution,
      badge: 'Education & Training',
      dateLabel: edu.end_year ? `${edu.start_year} – ${edu.end_year}` : edu.start_year,
      description: edu.description,
      highlights: edu.highlights,
    })),
  ].filter((item) => filter === 'all' || item.kind === filter);

  return (
    <section id="journey" className="px-4 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
              05 — The Journey
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
              Experience &amp; Education
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'experience', label: 'Experience' },
                { id: 'education', label: 'Education & Training' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  filter === tab.id
                    ? 'champagne-glow glass-panel theme-text-primary'
                    : 'glass-card-subtle theme-text-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative space-y-6 before:absolute before:bottom-4 before:left-5 before:top-4 before:w-px before:bg-gradient-to-b before:from-[#e6d3b3]/70 before:via-[#a79cc8]/50 before:to-transparent sm:before:left-6">
          {items.map((item) => (
            <div key={item.id} className="relative pl-14 sm:pl-16">
              <span className="glass-pill champagne-glow absolute left-2 top-6 flex h-7 w-7 items-center justify-center rounded-full theme-accent sm:left-3">
                {item.kind === 'experience' ? (
                  <Briefcase className="h-3.5 w-3.5" />
                ) : (
                  <GraduationCap className="h-3.5 w-3.5" />
                )}
              </span>

              <GlassPanel className="p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <span className="glass-pill inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium theme-accent">
                      {item.badge}
                    </span>
                    <h3 className="font-editorial mt-2 text-2xl font-medium theme-text-primary">
                      {item.title}
                    </h3>
                    <p className="text-sm font-medium theme-text-muted">{item.org}</p>
                  </div>
                  <span className="glass-pill self-start rounded-full px-3 py-1 text-xs font-medium theme-accent sm:self-center">
                    {item.dateLabel}
                  </span>
                </div>

                {item.description && (
                  <p className="mt-3 text-sm leading-relaxed theme-text-secondary">
                    {item.description}
                  </p>
                )}

                {item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 border-t border-white/15 pt-3.5">
                    {item.highlights.map((h, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed theme-text-secondary sm:text-sm"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e6d3b3]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </GlassPanel>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
