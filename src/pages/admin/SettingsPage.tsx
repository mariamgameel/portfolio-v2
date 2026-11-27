import { useEffect, useState, type FormEvent } from 'react';
import { Download, Save, ShieldCheck } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { useToast } from '../../components/ui/Toast';
import { saveSiteProfile } from '../../services/adminApi';

export function SettingsPage() {
  const { profile, projects, skills, experiences, education, certifications, refresh } =
    useAdminData();
  const { notify } = useToast();

  const [calmDefault, setCalmDefault] = useState(false);
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setCalmDefault(profile.calm_mode_default);
    setPublished(profile.published);
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await saveSiteProfile(profile.id, {
        calm_mode_default: calmDefault,
        published,
      });
      await refresh();
      notify('Settings saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      profile,
      projects,
      skills,
      experiences,
      education,
      certifications,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mariam-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Portfolio backup JSON exported.', 'success');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-white">Settings &amp; Backup</h1>
        <p className="mt-1 text-sm text-slate-300">
          Configure experience defaults and export a full JSON snapshot of your portfolio.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-white/10 bg-[#23283d] p-6"
      >
        <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#191d2e] p-4">
          <input
            type="checkbox"
            checked={calmDefault}
            onChange={(e) => setCalmDefault(e.target.checked)}
            className="mt-1"
          />
          <div>
            <p className="text-sm font-medium text-white">Default to Calm Mode (Reduced Motion)</p>
            <p className="text-xs text-slate-400">
              Loads the 3D scene in static atmospheric mode by default unless visitors toggle it on.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#191d2e] p-4">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="mt-1"
          />
          <div>
            <p className="text-sm font-medium text-white">Public Profile Enabled</p>
            <p className="text-xs text-slate-400">
              Allows anonymous visitors to read your published profile record from Supabase.
            </p>
          </div>
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#a79cc8]/45 disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-[#e6d3b3]" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-white/10 bg-[#23283d] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-white">Export JSON Snapshot</h2>
            <p className="mt-1 text-xs text-slate-400">
              Download all database records locally as a portable backup.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-white/12"
          >
            <Download className="h-4 w-4 text-[#e6d3b3]" />
            <span>Download Backup</span>
          </button>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5 text-xs text-slate-300">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
        <p className="leading-relaxed">
          Security reminder: Public signup should remain disabled in Supabase Authentication, and only
          your account UUID should exist in <code className="font-mono">public.admin_users</code>.
        </p>
      </div>
    </div>
  );
}
