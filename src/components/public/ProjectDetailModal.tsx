import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Github, ImageIcon, Sparkles, X } from 'lucide-react';
import { isSafeUrl } from '../../lib/validators';
import type { Project } from '../../types/portfolio';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);

  useEffect(() => {
    setSelectedShotIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const galleryImages = [
    ...(project.thumbnail_url
      ? [{ id: 'thumb', image_url: project.thumbnail_url, caption: `${project.title} Cover` }]
      : []),
    ...(project.screenshots ?? [])
      .filter((shot) => shot.image_url !== project.thumbnail_url)
      .map((shot) => ({
        id: shot.id,
        image_url: shot.image_url,
        caption: shot.caption || project.title,
      })),
  ];

  const currentShot = galleryImages[selectedShotIdx] ?? galleryImages[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151828]/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="glass-pill absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full theme-text-primary transition hover:scale-105"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            {project.is_featured && (
              <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium theme-accent">
                <Sparkles className="h-3 w-3" />
                Featured Creation
              </span>
            )}
            {project.status === 'draft' && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300">
                Draft
              </span>
            )}
          </div>

          <h2
            id="project-modal-title"
            className="font-editorial mt-3 text-3xl font-medium theme-text-primary sm:text-4xl"
          >
            {project.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed theme-text-secondary sm:text-base">
            {project.full_description || project.short_description}
          </p>
        </div>

        {/* Screenshot Gallery */}
        <div className="mt-6">
          {galleryImages.length > 0 && currentShot ? (
            <div>
              <div
                className="aspect-[16/9] overflow-hidden rounded-2xl border border-white/20"
                style={{ background: 'var(--frame-bg)' }}
              >
                <img
                  src={currentShot.image_url}
                  alt={currentShot.caption}
                  className="h-full w-full object-contain"
                />
              </div>
              {currentShot.caption && (
                <p className="mt-2 text-center text-xs theme-text-muted">{currentShot.caption}</p>
              )}
              {galleryImages.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setSelectedShotIdx(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition ${
                        idx === selectedShotIdx
                          ? 'border-[#e6d3b3] ring-2 ring-[#e6d3b3]/30'
                          : 'border-white/15 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.image_url} alt={img.caption} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card-subtle flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-10 text-center">
              <ImageIcon className="mb-2 h-7 w-7 theme-accent opacity-80" />
              <p className="text-sm font-medium theme-text-primary">
                No application screenshots uploaded yet
              </p>
              <p className="mt-1 max-w-md text-xs theme-text-muted">
                Real screenshots uploaded from the Admin Dashboard will be rendered in this gallery.
              </p>
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {project.problem_statement && (
            <div className="glass-card-subtle rounded-2xl p-5">
              <h3 className="text-xs font-semibold tracking-wider uppercase theme-accent">
                Problem It Solves
              </h3>
              <p className="mt-2 text-sm leading-relaxed theme-text-secondary">
                {project.problem_statement}
              </p>
            </div>
          )}

          {project.challenges_solutions && (
            <div className="glass-card-subtle rounded-2xl p-5">
              <h3 className="text-xs font-semibold tracking-wider uppercase theme-accent">
                Challenges &amp; Solutions
              </h3>
              <p className="mt-2 text-sm leading-relaxed theme-text-secondary">
                {project.challenges_solutions}
              </p>
            </div>
          )}
        </div>

        {project.key_features.length > 0 && (
          <div className="glass-card-subtle mt-5 rounded-2xl p-5">
            <h3 className="text-xs font-semibold tracking-wider uppercase theme-accent">
              Key Features
            </h3>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {project.key_features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm theme-text-secondary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 theme-accent" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5">
          <h3 className="text-xs font-semibold tracking-wider uppercase theme-text-muted">
            Technologies
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-white/20 bg-white/15 px-3 py-1 text-xs font-medium theme-text-primary"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {(project.github_url || project.live_demo_url) && (
          <div className="mt-7 flex flex-wrap gap-3 border-t border-white/15 pt-5">
            {project.github_url && isSafeUrl(project.github_url) && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium theme-text-primary transition hover:scale-[1.02]"
              >
                <Github className="h-4 w-4" />
                <span>View Source on GitHub</span>
              </a>
            )}
            {project.live_demo_url && isSafeUrl(project.live_demo_url) && (
              <a
                href={project.live_demo_url}
                target="_blank"
                rel="noreferrer"
                className="champagne-glow inline-flex items-center gap-2 rounded-full border border-[#e6d3b3]/55 bg-[#a79cc8]/25 px-5 py-2.5 text-sm font-medium theme-text-primary transition hover:bg-[#a79cc8]/40"
              >
                <span>Open Live Demo</span>
                <ExternalLink className="h-4 w-4 theme-accent" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
