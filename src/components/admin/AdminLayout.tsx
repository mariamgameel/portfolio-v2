import { useState } from 'react';
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminDataProvider, useAdminData } from './AdminContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/about', label: 'About Me', icon: User },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Wrench },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/contact', label: 'Contact', icon: Mail },
  { to: '/admin/cv', label: 'CV & Files', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
] as const;

function AdminShell() {
  const { user, signOut } = useAuth();
  const { loading, error, refresh } = useAdminData();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#e6d3b3]/40 bg-[#e6d3b3]/10 text-[#e6d3b3]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Portfolio Admin</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={'end' in item ? item.end : false}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'border border-[#e6d3b3]/40 bg-[#a79cc8]/20 text-white'
                      : 'border border-transparent text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-[#e6d3b3]" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <a
          href="/?preview=true"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-[#e6d3b3]/45 hover:bg-white/10"
        >
          <span>Preview Portfolio</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#e6d3b3]" />
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1b1f30] text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#21263b] lg:block">
          {navContent}
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="w-64 bg-[#21263b] shadow-2xl">{navContent}</div>
            <button
              type="button"
              aria-label="Close sidebar"
              className="flex-1 bg-black/60"
              onClick={() => setSidebarOpen(false)}
            />
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-white/10 bg-[#21263b]/80 px-4 py-3 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen((p) => !p)}
                className="rounded-lg border border-white/15 p-2 text-slate-200 lg:hidden"
                aria-label="Toggle menu"
              >
                {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <span className="text-xs font-medium tracking-wider text-slate-300 uppercase">
                Content Management Studio
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/"
                className="text-xs font-medium text-[#e6d3b3] hover:underline"
              >
                View Public Site
              </a>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8">
            {error ? (
              <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-200">
                <p className="font-semibold">Unable to load Supabase data</p>
                <p className="mt-1 text-rose-200/85">{error}</p>
                <button
                  type="button"
                  onClick={refresh}
                  className="mt-4 rounded-xl border border-rose-300/30 px-4 py-2 text-xs font-medium hover:bg-rose-500/20"
                >
                  Retry
                </button>
              </div>
            ) : loading ? (
              <div className="py-20 text-center text-sm text-slate-300">
                Loading portfolio records...
              </div>
            ) : (
              <Outlet />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  return (
    <AdminDataProvider>
      <AdminShell />
    </AdminDataProvider>
  );
}
