import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  ImageIcon,
  Sparkles,
} from 'lucide-react';
import { isSafeUrl } from '../../lib/validators';
import type { Project } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

interface FeaturedProjectShowcaseProps {
  projects: Project[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  calmMode: boolean;
  onSelectProjectDetails: (project: Project) => void;
}

export function FeaturedProjectShowcase({
  projects,
  activeIndex,
  onSelectIndex,
  calmMode,
  onSelectProjectDetails,
}: FeaturedProjectShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (calmMode || !stageRef.current) return;
    gsap.fromTo(
      stageRef.current,
      { opacity: 0.45, y: 10 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
    );
  }, [activeIndex, calmMode]);

  if (projects.length === 0) {
    return (
      <section id="projects" className="px-4 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <GlassPanel className="p-8 text-center theme-text-secondary">
            No published projects yet. Add or publish a project in the Admin Dashboard.
          </GlassPanel>
        </div>
      </section>
    );
  }

  const activeProject = projects[activeIndex] ?? projects[0];
  const primaryImage =
    activeProject.thumbnail_url || activeProject.screenshots?.[0]?.image_url || '';

  const goPrev = () =>
    onSelectIndex((activeIndex - 1 + projects.length) % projects.length);
  const goNext = () =>
    onSelectIndex((activeIndex + 1) % projects.length);

  const counterText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;

  return (
    <section id="projects" className="px-4 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
              04 — The Creations
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
              Selected Software Projects
            </h2>
          </div>
          <p className="max-w-md text-sm theme-text-secondary">
            Explore problem statements, engineering architecture, and real application previews.
          </p>
        </div>

        <div className="grid items-center gap-5 lg:grid-cols-12">
          <div className="order-2 flex gap-3 overflow-x-auto pb-2 lg:order-1 lg:col-span-3 lg:flex-col lg:overflow-visible lg:pb-0">
            {projects.map((project, idx) => {
              const isSelected = idx === activeIndex;
              const thumb = project.thumbnail_url || project.screenshots?.[0]?.image_url || '';
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`group relative flex min-w-[210px] items-center gap-3 rounded-2xl border p-2.5 text-left transition lg:min-w-0 ${
                    isSelected
                      ? 'champagne-glow glass-panel'
                      : 'glass-card-subtle hover:border-white/40'
                  }`}
                >
                  <div
                    className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20"
                    style={{ background: 'var(--frame-bg)' }}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center theme-accent opacity-70">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10px] tracking-wider uppercase theme-accent">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      {project.is_featured && <span>• Featured</span>}
                    </div>
                    <p className="truncate text-xs font-semibold theme-text-primary">
                      {project.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] theme-text-muted">
                      {project.technologies.slice(0, 2).join(' · ')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="order-1 lg:order-2 lg:col-span-9">
            <GlassPanel className="overflow-hidden p-5 sm:p-8">
              <div ref={stageRef} className="grid items-center gap-7 md:grid-cols-12">
                <div className="md:col-span-6">
                  <div
                    className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-white/25 shadow-inner"
                    style={{ background: 'var(--frame-bg)' }}
                  >
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={`${activeProject.title} application screenshot`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e6d3b3]/35 bg-white/15 theme-accent">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                        <p className="font-editorial text-xl font-medium theme-text-primary">
                          {activeProject.title}
                        </p>
                        <p className="mt-1.5 max-w-xs text-xs leading-relaxed theme-text-muted">
                          No screenshots uploaded yet. Real application captures added in the Admin
                          Dashboard will automatically appear here.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium theme-text-primary">
                      <Sparkles className="h-3 w-3 theme-accent" />
                      {activeProject.is_featured ? 'Featured Project' : 'Project Showcase'}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium tabular-nums theme-text-muted">
                        {counterText}
                      </span>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous project"
                        className="glass-pill flex h-8 w-8 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next project"
                        className="glass-pill flex h-8 w-8 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-editorial mt-4 text-3xl leading-tight font-medium theme-text-primary">
                    {activeProject.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed theme-text-secondary">
                    {activeProject.short_description}
                  </p>

                  {activeProject.status === 'draft' && (
                    <span className="mt-3 inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                      Draft Preview
                    </span>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2">
                    {activeProject.technologies.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/20 bg-white/15 px-2.5 py-1 text-xs font-medium theme-text-primary"
                      >
                        {tech}
                      </span>
                    ))}
                    {activeProject.technologies.length > 6 && (
                      <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs theme-text-muted">
                        +{activeProject.technologies.length - 6} more
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProjectDetails(activeProject)}
                      className="champagne-glow inline-flex items-center gap-2 rounded-full border border-[#e6d3b3]/60 bg-[#a79cc8]/30 px-5 py-2.5 text-sm font-medium theme-text-primary transition hover:bg-[#a79cc8]/45"
                    >
                      <span>View Project</span>
                      <ArrowRight className="h-4 w-4 theme-accent" />
                    </button>

                    {activeProject.github_url && isSafeUrl(activeProject.github_url) && (
                      <a
                        href={activeProject.github_url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${activeProject.title} GitHub repository`}
                        className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    )}

                    {activeProject.live_demo_url && isSafeUrl(activeProject.live_demo_url) && (
                      <a
                        href={activeProject.live_demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium theme-text-primary transition hover:scale-105"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </section>
  );
}
