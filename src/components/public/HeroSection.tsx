import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  ImageIcon,
  Linkedin,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useWorldTheme } from '../../context/ThemeContext';
import { isSafeUrl } from '../../lib/validators';
import type { Project, SiteProfile } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

interface HeroSectionProps {
  profile: SiteProfile;
  projects: Project[];
  activeProjectIndex: number;
  calmMode: boolean;
  onSelectProjectIndex: (index: number) => void;
  onExploreWork: () => void;
  onOpenProject: (project: Project) => void;
}

export function HeroSection({
  profile,
  projects,
  activeProjectIndex,
  calmMode,
  onSelectProjectIndex,
  onExploreWork,
  onOpenProject,
}: HeroSectionProps) {
  const { mode } = useWorldTheme();
  const isMorning = mode === 'morning';
  const cardBodyRef = useRef<HTMLDivElement>(null);

  const activeProject = projects[activeProjectIndex] ?? projects[0];
  const heroImage =
    activeProject?.thumbnail_url || activeProject?.screenshots?.[0]?.image_url || '';

  useEffect(() => {
    if (calmMode || !cardBodyRef.current) return;
    gsap.fromTo(
      cardBodyRef.current,
      { opacity: 0.5, y: 8 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
    );
  }, [activeProjectIndex, calmMode]);

  const goPrev = () => {
    if (projects.length === 0) return;
    onSelectProjectIndex((activeProjectIndex - 1 + projects.length) % projects.length);
  };

  const goNext = () => {
    if (projects.length === 0) return;
    onSelectProjectIndex((activeProjectIndex + 1) % projects.length);
  };

  const counterText =
    projects.length > 0
      ? `${String(activeProjectIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`
      : '00 / 00';

  return (
    <section
      id="explore"
      className="relative flex min-h-screen flex-col justify-between px-4 pb-8 pt-24 sm:px-8 lg:pt-28"
    >
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Editorial Column — clean open sky & concise headline */}
        <div className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase theme-text-secondary">
            <span
              className={`h-px w-8 ${isMorning ? 'bg-[#5b4f82]/50' : 'bg-[#e6d3b3]/60'}`}
            />
            <span>{profile.role_title}</span>
          </div>

          <h1 className="font-editorial text-5xl leading-[1.03] font-medium tracking-tight theme-text-primary sm:text-6xl lg:text-[4.15rem]">
            Building{' '}
            <span
              className={`bg-clip-text text-transparent ${
                isMorning
                  ? 'bg-gradient-to-r from-[#2c2550] via-[#4c3e75] to-[#7a582b]'
                  : 'bg-gradient-to-r from-[#e6d3b3] via-[#d8d0ec] to-[#a79cc8]'
              }`}
            >
              ideas
            </span>
            <br />
            into digital
            <br />
            <span className="inline-flex items-center gap-2">
              <span
                className={`bg-clip-text text-transparent ${
                  isMorning
                    ? 'bg-gradient-to-r from-[#242a46] to-[#4b3e72]'
                    : 'bg-gradient-to-r from-[#f1e5ce] to-[#c8bfe2]'
                }`}
              >
                experiences.
              </span>
              <Sparkles className="h-5 w-5 theme-accent" aria-hidden="true" />
            </span>
          </h1>

          <p className="mt-4 max-w-sm text-sm leading-relaxed theme-text-secondary">
            {profile.short_intro}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreWork}
              className="glass-pill champagne-glow inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium theme-text-primary transition hover:scale-[1.02]"
            >
              <span>Explore My Work</span>
              <ArrowRight className="h-4 w-4 theme-accent" />
            </button>
          </div>
        </div>

        {/* Right Floating Showcase Composition (Vertical Thumbnail Rail + Sleek Landscape Glass Card) */}
        {activeProject && (
          <div className="flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center lg:col-span-7">
            {/* Vertical Thumbnail Rail */}
            <div className="relative order-2 flex flex-row items-center gap-2.5 overflow-x-auto pb-1 sm:order-1 sm:flex-col sm:overflow-visible sm:pb-0">
              <div
                aria-hidden="true"
                className={`hidden sm:block absolute -left-3 top-2 bottom-2 w-px ${
                  isMorning
                    ? 'bg-gradient-to-b from-transparent via-[#5b4f82]/45 to-transparent'
                    : 'bg-gradient-to-b from-transparent via-[#e6d3b3]/50 to-transparent'
                }`}
              />

              {projects.map((project, idx) => {
                const isSelected = idx === activeProjectIndex;
                const thumb = project.thumbnail_url || project.screenshots?.[0]?.image_url || '';
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProjectIndex(idx)}
                    aria-label={`Select ${project.title}`}
                    className={`group relative flex h-16 w-24 shrink-0 flex-col justify-between overflow-hidden rounded-xl border p-2 text-left transition sm:h-[64px] sm:w-[98px] ${
                      isSelected
                        ? 'champagne-glow border-[#e6d3b3]/85 bg-white/25'
                        : isMorning
                          ? 'border-white/75 bg-white/45 hover:bg-white/65'
                          : 'border-white/25 bg-white/10 hover:border-white/40 hover:bg-white/18'
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={project.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-85"
                      />
                    ) : (
                      <>
                        <span className="text-[9px] font-semibold tracking-wider uppercase theme-accent">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="line-clamp-2 text-[10px] leading-tight font-medium theme-text-primary">
                          {project.title}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sleek Landscape Floating Glass Card */}
            <div className="order-1 flex-1 sm:order-2">
              <GlassPanel className="overflow-hidden p-4 sm:p-6">
                <div ref={cardBodyRef} className="grid items-center gap-5 md:grid-cols-12">
                  {/* Framed Application Window */}
                  <div className="md:col-span-6">
                    <div
                      className="aspect-[16/11] overflow-hidden rounded-2xl border border-white/25 shadow-inner"
                      style={{ background: 'var(--frame-bg)' }}
                    >
                      {heroImage ? (
                        <img
                          src={heroImage}
                          alt={`${activeProject.title} application preview`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col justify-between p-4">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#e6d3b3]/75" />
                            <span className="h-2 w-2 rounded-full bg-[#a79cc8]/65" />
                            <span className="h-2 w-2 rounded-full bg-white/35" />
                          </div>
                          <div className="text-center">
                            <ImageIcon className="mx-auto mb-1.5 h-5 w-5 theme-accent opacity-80" />
                            <p className="font-editorial text-base leading-tight font-medium theme-text-primary">
                              {activeProject.title}
                            </p>
                            <p className="mt-1 text-[10px] theme-text-muted">
                              Upload real screenshots in /admin
                            </p>
                          </div>
                          <div className="flex justify-center gap-1">
                            {activeProject.technologies.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] theme-text-secondary"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Metadata Column */}
                  <div className="md:col-span-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="glass-pill inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium theme-text-primary">
                        <Sparkles className="h-2.5 w-2.5 shrink-0 theme-accent" />
                        {activeProject.is_featured ? 'Featured Project' : 'Selected Project'}
                      </span>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="whitespace-nowrap text-[11px] font-medium tabular-nums theme-text-muted">
                          {counterText}
                        </span>
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Previous project"
                          className="glass-pill flex h-6 w-6 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Next project"
                          className="glass-pill flex h-6 w-6 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h2 className="font-editorial mt-3 text-2xl leading-[1.15] font-medium theme-text-primary sm:text-[1.65rem]">
                      {activeProject.title}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed theme-text-secondary">
                      {activeProject.short_description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {activeProject.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/20 bg-white/15 px-2 py-0.5 text-[10px] font-medium theme-text-primary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProject(activeProject)}
                        className="champagne-glow inline-flex items-center gap-2 rounded-full border border-[#e6d3b3]/60 bg-[#a79cc8]/30 px-4 py-1.5 text-xs font-semibold theme-text-primary transition hover:bg-[#a79cc8]/45"
                      >
                        <span>View Project</span>
                        <ArrowRight className="h-3.5 w-3.5 theme-accent" />
                      </button>

                      {activeProject.github_url && isSafeUrl(activeProject.github_url) && (
                        <a
                          href={activeProject.github_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${activeProject.title} GitHub repository`}
                          className="glass-pill flex h-8 w-8 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                        >
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {activeProject.live_demo_url && isSafeUrl(activeProject.live_demo_url) && (
                        <a
                          href={activeProject.live_demo_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${activeProject.title} live demo`}
                          className="glass-pill flex h-8 w-8 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </GlassPanel>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Rail */}
      <div className="mx-auto mt-8 flex w-full max-w-6xl items-center justify-between pt-2">
        <a
          href="#about"
          className="inline-flex items-center gap-2.5 text-xs tracking-wide theme-text-secondary transition hover:opacity-100"
        >
          <span className="glass-pill flex h-7 w-5 items-center justify-center rounded-full">
            <ArrowDown className="h-3 w-3 theme-accent" />
          </span>
          <span>Scroll to explore</span>
        </a>

        <div className="flex items-center gap-2.5">
          {profile.github_url && isSafeUrl(profile.github_url) && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {profile.linkedin_url && isSafeUrl(profile.linkedin_url) && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Send email"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
