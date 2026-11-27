import { useMemo, useState } from 'react';
import { Code2, Database, Layout, Server, Wrench } from 'lucide-react';
import { SKILL_CATEGORIES, type Skill, type SkillCategory } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

const CATEGORY_META: Record<SkillCategory, { icon: typeof Code2; blurb: string }> = {
  'Programming Languages': {
    icon: Code2,
    blurb: 'Core languages used across frontend interfaces, backend services, and relational queries.',
  },
  'Frontend Development': {
    icon: Layout,
    blurb: 'Component-driven interfaces, responsive layouts, and accessible UI styling.',
  },
  'Backend Development': {
    icon: Server,
    blurb: 'Modular server architectures, RESTful APIs, validation, and business logic.',
  },
  Databases: {
    icon: Database,
    blurb: 'Relational and document data modeling, migrations, and query optimization.',
  },
  'Tools & Technologies': {
    icon: Wrench,
    blurb: 'Authentication & security, local AI integration, version control, DevOps, and AWS cloud.',
  },
};

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('Programming Languages');

  const grouped = useMemo(() => {
    const map = new Map<SkillCategory, Skill[]>();
    SKILL_CATEGORIES.forEach((cat) => map.set(cat, []));
    skills.forEach((skill) => {
      const list = map.get(skill.category) ?? [];
      list.push(skill);
      map.set(skill.category, list);
    });
    return map;
  }, [skills]);

  const activeCategories =
    selectedCategory === 'All' ? SKILL_CATEGORIES : [selectedCategory];

  return (
    <section id="skills" className="px-4 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
              03 — The Arsenal
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
              Skills &amp; Technologies
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedCategory === 'All'
                  ? 'champagne-glow glass-panel theme-text-primary'
                  : 'glass-card-subtle theme-text-secondary hover:opacity-100'
              }`}
            >
              All ({skills.length})
            </button>
            {SKILL_CATEGORIES.map((category) => {
              const count = grouped.get(category)?.length ?? 0;
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    active
                      ? 'champagne-glow glass-panel theme-text-primary'
                      : 'glass-card-subtle theme-text-secondary hover:opacity-100'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6">
          {activeCategories.map((category) => {
            const items = grouped.get(category) ?? [];
            if (items.length === 0) return null;
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;

            const subgroups = Array.from(new Set(items.map((i) => i.subgroup || 'General')));
            const showSubgroups = subgroups.length > 1 && category === 'Tools & Technologies';

            return (
              <GlassPanel key={category} className="p-6 sm:p-8">
                <div className="flex flex-col gap-3 border-b border-white/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="glass-pill flex h-10 w-10 items-center justify-center rounded-2xl theme-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-editorial text-2xl font-medium theme-text-primary">
                        {category}
                      </h3>
                      <p className="text-xs theme-text-muted">{meta.blurb}</p>
                    </div>
                  </div>
                </div>

                {showSubgroups ? (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {subgroups.map((sub) => (
                      <div key={sub} className="glass-card-subtle rounded-2xl p-4">
                        <p className="mb-3 text-[11px] font-semibold tracking-wider uppercase theme-accent">
                          {sub}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {items
                            .filter((i) => (i.subgroup || 'General') === sub)
                            .map((skill) => (
                              <span
                                key={skill.id}
                                className="rounded-xl border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-medium theme-text-primary transition hover:border-[#e6d3b3]/50"
                              >
                                {skill.name}
                              </span>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {items.map((skill) => (
                      <div
                        key={skill.id}
                        className="glass-card-subtle group flex items-center gap-2.5 rounded-2xl px-4 py-2.5 transition hover:-translate-y-0.5"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#e6d3b3]" />
                        <span className="text-sm font-medium theme-text-primary">{skill.name}</span>
                        {skill.subgroup && (
                          <span className="text-[11px] theme-text-muted">{skill.subgroup}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </GlassPanel>
            );
          })}
        </div>
      </div>
    </section>
  );
}
