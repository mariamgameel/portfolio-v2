import { Award, FileText, FolderKanban, Plus, User, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminData } from '../../components/admin/AdminContext';

export function OverviewPage() {
  const { profile, projects, skills, certifications } = useAdminData();

  const publishedProjects = projects.filter((p) => p.status === 'published').length;
  const draftProjects = projects.filter((p) => p.status === 'draft').length;

  const recentUpdates = [
    ...(profile?.updated_at
      ? [{ label: 'Profile & About Me', updatedAt: profile.updated_at, to: '/admin/about' }]
      : []),
    ...projects
      .filter((p) => p.updated_at)
      .map((p) => ({
        label: `Project: ${p.title}`,
        updatedAt: p.updated_at as string,
        to: '/admin/projects',
      })),
    ...certifications
      .filter((c) => c.updated_at)
      .map((c) => ({
        label: `Certification: ${c.title}`,
        updatedAt: c.updated_at as string,
        to: '/admin/certifications',
      })),
  ]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-white">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-300">
          Manage projects, screenshots, skills, journey entries, certifications, and CV files.
        </p>
      </div>

      {/* Real Content Counts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#23283d] p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Total Projects</span>
            <FolderKanban className="h-4 w-4 text-[#e6d3b3]" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-white">{projects.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#23283d] p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Published Projects</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-emerald-300">{publishedProjects}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#23283d] p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Draft Projects</span>
            <span className="h-2 w-2 rounded-full bg-amber-300" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-amber-200">{draftProjects}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#23283d] p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Total Skills / Certs</span>
            <Wrench className="h-4 w-4 text-[#c8bfe2]" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-white">
            {skills.length}{' '}
            <span className="text-sm font-normal text-slate-400">/ {certifications.length}</span>
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-white/10 bg-[#23283d] p-6">
        <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/admin/projects"
            className="flex items-center gap-2.5 rounded-xl border border-[#e6d3b3]/35 bg-[#e6d3b3]/10 px-4 py-3 text-sm font-medium text-[#f1e5ce] transition hover:bg-[#e6d3b3]/20"
          >
            <Plus className="h-4 w-4" />
            <span>Manage Projects</span>
          </Link>
          <Link
            to="/admin/about"
            className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <User className="h-4 w-4 text-[#c8bfe2]" />
            <span>Edit About Me</span>
          </Link>
          <Link
            to="/admin/cv"
            className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <FileText className="h-4 w-4 text-[#c8bfe2]" />
            <span>Update CV PDF</span>
          </Link>
          <Link
            to="/admin/certifications"
            className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <Award className="h-4 w-4 text-[#c8bfe2]" />
            <span>Certifications</span>
          </Link>
        </div>
      </div>

      {/* Latest Content Updates */}
      <div className="rounded-2xl border border-white/10 bg-[#23283d] p-6">
        <h2 className="text-sm font-semibold text-white">Latest Content Updates</h2>
        {recentUpdates.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No update timestamps recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {recentUpdates.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between py-3 text-sm">
                <Link to={item.to} className="text-slate-100 hover:text-[#e6d3b3]">
                  {item.label}
                </Link>
                <span className="text-xs text-slate-400">
                  {new Date(item.updatedAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
