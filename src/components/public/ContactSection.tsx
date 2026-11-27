import { useState, type FormEvent } from 'react';
import { ExternalLink, FileDown, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { isSafeUrl } from '../../lib/validators';
import type { SiteProfile } from '../../types/portfolio';
import { GlassPanel } from '../ui/GlassPanel';

export function ContactSection({ profile }: { profile: SiteProfile }) {
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');

  const handleComposeMail = (e: FormEvent) => {
    e.preventDefault();
    if (!profile.email) return;
    const subject = encodeURIComponent(
      senderName ? `Portfolio Inquiry from ${senderName}` : 'Portfolio Inquiry',
    );
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="px-4 pb-24 pt-20 sm:px-8 lg:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase theme-accent">
            07 — Let&apos;s Connect
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-medium theme-text-primary sm:text-5xl">
            Start a conversation.
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <GlassPanel className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div>
              <p className="text-base leading-relaxed theme-text-secondary">
                Open to software engineering roles, full-stack opportunities, and thoughtful
                engineering collaborations. Reach out directly through any channel below.
              </p>

              <div className="mt-6 space-y-3">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="glass-card-subtle flex items-center gap-3 rounded-2xl px-4 py-3 text-sm theme-text-primary transition hover:border-[#e6d3b3]/50"
                  >
                    <Mail className="h-4 w-4 theme-accent" />
                    <span>{profile.email}</span>
                  </a>
                )}

                {profile.phone && (
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="glass-card-subtle flex items-center gap-3 rounded-2xl px-4 py-3 text-sm theme-text-primary transition hover:border-[#e6d3b3]/50"
                  >
                    <Phone className="h-4 w-4 theme-accent" />
                    <span>{profile.phone}</span>
                  </a>
                )}

                {profile.linkedin_url && isSafeUrl(profile.linkedin_url) && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-card-subtle flex items-center justify-between rounded-2xl px-4 py-3 text-sm theme-text-primary transition hover:border-[#e6d3b3]/50"
                  >
                    <span className="flex items-center gap-3">
                      <Linkedin className="h-4 w-4 theme-accent" />
                      <span>LinkedIn</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 theme-text-muted" />
                  </a>
                )}

                {profile.github_url && isSafeUrl(profile.github_url) && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-card-subtle flex items-center justify-between rounded-2xl px-4 py-3 text-sm theme-text-primary transition hover:border-[#e6d3b3]/50"
                  >
                    <span className="flex items-center gap-3">
                      <Github className="h-4 w-4 theme-accent" />
                      <span>GitHub</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 theme-text-muted" />
                  </a>
                )}

                {profile.extra_links?.map((link, idx) =>
                  isSafeUrl(link.url) ? (
                    <a
                      key={`${link.label}-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="glass-card-subtle flex items-center justify-between rounded-2xl px-4 py-3 text-sm theme-text-primary transition hover:border-[#e6d3b3]/50"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 theme-text-muted" />
                    </a>
                  ) : null,
                )}
              </div>
            </div>

            {profile.cv_file_url && isSafeUrl(profile.cv_file_url) && (
              <div className="mt-6 border-t border-white/15 pt-5">
                <a
                  href={profile.cv_file_url}
                  download={profile.cv_filename || 'Mariam_Gameel_CV.pdf'}
                  target="_blank"
                  rel="noreferrer"
                  className="champagne-glow inline-flex items-center gap-2.5 rounded-full border border-[#e6d3b3]/55 bg-[#a79cc8]/25 px-6 py-3 text-sm font-medium theme-text-primary transition hover:bg-[#a79cc8]/40"
                >
                  <FileDown className="h-4 w-4 theme-accent" />
                  <span>Download CV ({profile.cv_filename || 'PDF'})</span>
                </a>
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="p-6 sm:p-8 lg:col-span-6">
            <h3 className="font-editorial text-2xl font-medium theme-text-primary">
              Send a Quick Note
            </h3>
            <p className="mt-1 text-xs theme-text-muted">
              Opens your default email client pre-addressed to {profile.email}.
            </p>

            <form onSubmit={handleComposeMail} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-medium theme-text-secondary"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Recruiter or collaborator name"
                  className="w-full rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm theme-text-primary placeholder:opacity-60 focus:border-[#e6d3b3]/60 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-msg"
                  className="mb-1.5 block text-xs font-medium theme-text-secondary"
                >
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about a role, project, or collaboration..."
                  className="w-full rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm theme-text-primary placeholder:opacity-60 focus:border-[#e6d3b3]/60 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium theme-text-primary transition hover:scale-[1.02]"
              >
                <Send className="h-4 w-4 theme-accent" />
                <span>Compose Email</span>
              </button>
            </form>
          </GlassPanel>
        </div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs theme-text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {profile.display_name}. Crafted with React, Three.js &amp;
            Supabase.
          </p>
          <p>An Enchanted Digital World — Where Ideas Become Experiences.</p>
        </footer>
      </div>
    </section>
  );
}
