import { useMemo, useState } from 'react';
import { Award, ExternalLink, Eye, X } from 'lucide-react';
import { isSafeUrl } from '../../lib/validators';
import type { Certification } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

export function CertificationsSection({ certifications }: { certifications: Certification[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [previewCert, setPreviewCert] = useState<Certification | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(certifications.map((c) => c.category || 'General')))],
    [certifications],
  );

  const visible = certifications.filter(
    (c) => selectedCategory === 'All' || (c.category || 'General') === selectedCategory,
  );

  return (
    <section id="certifications" className="px-4 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
              06 — The Constellation
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
              Certifications &amp; Courses
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'champagne-glow glass-panel theme-text-primary'
                    : 'glass-card-subtle theme-text-secondary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert) => (
            <GlassPanel
              key={cert.id}
              variant="subtle"
              className="flex flex-col justify-between p-5 transition hover:-translate-y-0.5"
            >
              <div>
                {cert.image_url && isSafeUrl(cert.image_url) ? (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="group relative mb-4 block aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/20 bg-[#1e2336]/40"
                  >
                    <img
                      src={cert.image_url}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
                      <Eye className="h-3 w-3" />
                      Preview
                    </span>
                  </button>
                ) : (
                  <div className="glass-pill mb-3 flex h-10 w-10 items-center justify-center rounded-xl theme-accent">
                    <Award className="h-4 w-4" />
                  </div>
                )}

                <span className="glass-pill inline-block rounded-full px-2.5 py-0.5 text-[11px] theme-text-muted">
                  {cert.category}
                </span>
                <h3 className="mt-2 text-base font-semibold leading-snug theme-text-primary">
                  {cert.title}
                </h3>
                <p className="mt-1 text-xs theme-text-secondary">{cert.issuer}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs theme-text-muted">
                <span>{cert.issue_date || 'Verified Credential'}</span>
                {cert.credential_url && isSafeUrl(cert.credential_url) && (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium theme-accent hover:underline"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </GlassPanel>
          ))}
        </div>
      </div>

      {previewCert && previewCert.image_url && isSafeUrl(previewCert.image_url) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="glass-panel relative max-w-3xl rounded-3xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewCert(null)}
              aria-label="Close certificate preview"
              className="glass-pill absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full theme-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewCert.image_url}
              alt={previewCert.title}
              className="max-h-[75vh] w-full rounded-2xl object-contain"
            />
            <div className="mt-3 text-center">
              <p className="font-medium theme-text-primary">{previewCert.title}</p>
              <p className="text-xs theme-text-secondary">
                {previewCert.issuer}
                {previewCert.issue_date ? ` · ${previewCert.issue_date}` : ''}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
