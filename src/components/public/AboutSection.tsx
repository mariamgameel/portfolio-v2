import { Compass, HeartHandshake, Layers, Sparkles } from 'lucide-react';
import type { SiteProfile } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

export function AboutSection({ profile }: { profile: SiteProfile }) {
  return (
    <section id="about" className="scroll-mt-20 px-4 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
            02 — The Story
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
            Engineering with a human-centered mind.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Primary Biography Card */}
          <GlassPanel className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase theme-text-muted">
                  <HeartHandshake className="h-4 w-4 theme-accent" />
                  <span>About Me</span>
                </div>
                <span className="glass-pill rounded-full px-3 py-1 text-[11px] font-medium theme-accent">
                  {profile.role_title}
                </span>
              </div>

              <p className="mt-5 text-base leading-relaxed theme-text-secondary sm:text-[17px]">
                {profile.about_story}
              </p>
            </div>

            {profile.currently_exploring && (
              <div className="glass-card-subtle mt-7 flex items-start gap-3.5 rounded-2xl p-4 sm:p-5">
                <span className="glass-pill mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl theme-accent">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase theme-accent">
                    Currently Exploring
                  </p>
                  <p className="mt-1 text-sm leading-relaxed theme-text-secondary">
                    {profile.currently_exploring}
                  </p>
                </div>
              </div>
            )}
          </GlassPanel>

          {/* Right Philosophy Cards */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <GlassPanel className="flex-1 p-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase theme-accent">
                <Layers className="h-4 w-4" />
                <span>Engineering Approach</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed theme-text-secondary sm:text-[15px]">
                {profile.engineering_approach}
              </p>
            </GlassPanel>

            <GlassPanel className="flex-1 p-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase theme-accent">
                <Compass className="h-4 w-4" />
                <span>Psychology + Software</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed theme-text-secondary sm:text-[15px]">
                An academic background in Psychology from Suez Canal University sharpens analytical
                thinking, understanding of human behavior, and clarity across user-facing software
                workflows.
              </p>
            </GlassPanel>
          </div>
        </div>
      </div>
    </section>
  );
}
