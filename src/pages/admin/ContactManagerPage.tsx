import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { useToast } from '../../components/ui/Toast';
import { profileSchema } from '../../lib/validators';
import { saveSiteProfile } from '../../services/adminApi';
import type { ExtraLink } from '../../types/portfolio';

export function ContactManagerPage() {
  const { profile, refresh } = useAdminData();
  const { notify } = useToast();

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [extraLinks, setExtraLinks] = useState<ExtraLink[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setEmail(profile.email);
    setPhone(profile.phone);
    setLinkedinUrl(profile.linkedin_url);
    setGithubUrl(profile.github_url);
    setExtraLinks(profile.extra_links ?? []);
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const parsed = profileSchema.safeParse({
      display_name: profile.display_name,
      role_title: profile.role_title,
      headline: profile.headline,
      short_intro: profile.short_intro,
      about_story: profile.about_story,
      engineering_approach: profile.engineering_approach,
      currently_exploring: profile.currently_exploring,
      portrait_url: profile.portrait_url,
      email,
      phone,
      linkedin_url: linkedinUrl,
      github_url: githubUrl,
      extra_links: extraLinks,
      calm_mode_default: profile.calm_mode_default,
      published: profile.published,
    });

    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Invalid contact details.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveSiteProfile(profile.id, {
        email: parsed.data.email,
        phone: parsed.data.phone,
        linkedin_url: parsed.data.linkedin_url,
        github_url: parsed.data.github_url,
        extra_links: parsed.data.extra_links,
      });
      await refresh();
      notify('Contact information updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-white">
          Contact &amp; Social Links
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Update public contact details and professional links.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-white/10 bg-[#23283d] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">LinkedIn URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">GitHub URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Additional Links</span>
            <button
              type="button"
              onClick={() => setExtraLinks((prev) => [...prev, { label: '', url: '' }])}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-slate-200 hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {extraLinks.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Credly)"
                  value={item.label}
                  onChange={(e) =>
                    setExtraLinks((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)),
                    )
                  }
                  className="w-1/3 rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-xs text-white focus:border-[#e6d3b3]/50 focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={item.url}
                  onChange={(e) =>
                    setExtraLinks((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, url: e.target.value } : l)),
                    )
                  }
                  className="flex-1 rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-xs text-white focus:border-[#e6d3b3]/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setExtraLinks((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-xl border border-rose-400/20 px-2.5 text-rose-300 hover:bg-rose-500/15"
                  aria-label="Remove link"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-white/10 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#a79cc8]/45 disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-[#e6d3b3]" />
            <span>{saving ? 'Saving...' : 'Save Contact Info'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
