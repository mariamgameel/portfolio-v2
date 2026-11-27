import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { useToast } from '../../components/ui/Toast';
import { profileSchema } from '../../lib/validators';
import { saveSiteProfile } from '../../services/adminApi';

export function AboutManagerPage() {
  const { profile, refresh } = useAdminData();
  const { notify } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [headline, setHeadline] = useState('');
  const [shortIntro, setShortIntro] = useState('');
  const [aboutStory, setAboutStory] = useState('');
  const [engineeringApproach, setEngineeringApproach] = useState('');
  const [currentlyExploring, setCurrentlyExploring] = useState('');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.display_name);
    setRoleTitle(profile.role_title);
    setHeadline(profile.headline);
    setShortIntro(profile.short_intro);
    setAboutStory(profile.about_story);
    setEngineeringApproach(profile.engineering_approach);
    setCurrentlyExploring(profile.currently_exploring);
    setPublished(profile.published);
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const parsed = profileSchema.safeParse({
      display_name: displayName,
      role_title: roleTitle,
      headline,
      short_intro: shortIntro,
      about_story: aboutStory,
      engineering_approach: engineeringApproach,
      currently_exploring: currentlyExploring,
      portrait_url: '',
      email: profile.email,
      phone: profile.phone,
      linkedin_url: profile.linkedin_url,
      github_url: profile.github_url,
      extra_links: profile.extra_links ?? [],
      calm_mode_default: profile.calm_mode_default,
      published,
    });

    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Validation failed.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveSiteProfile(profile.id, parsed.data);
      await refresh();
      notify('About Me & Profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-white">About Me &amp; Hero</h1>
        <p className="mt-1 text-sm text-slate-300">
          Update your headline, professional introduction, biography, and engineering philosophy.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#23283d] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">
              Professional Title
            </label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-200">Hero Headline</label>
          <input
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-200">
            Hero Short Introduction
          </label>
          <textarea
            rows={2}
            required
            value={shortIntro}
            onChange={(e) => setShortIntro(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-200">
            Biography (About Story)
          </label>
          <textarea
            rows={5}
            required
            value={aboutStory}
            onChange={(e) => setAboutStory(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-200">
            Engineering Approach
          </label>
          <textarea
            rows={3}
            required
            value={engineeringApproach}
            onChange={(e) => setEngineeringApproach(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-200">
            Currently Exploring
          </label>
          <input
            type="text"
            value={currentlyExploring}
            onChange={(e) => setCurrentlyExploring(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded border-white/25 bg-[#191d2e]"
            />
            <span>Publish profile publicly</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#a79cc8]/45 disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-[#e6d3b3]" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
