import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock, Sparkles } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export function AdminLoginPage() {
  const { user, isAdmin, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,#394060_0%,#1c2032_70%)] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#23283d]/90 p-7 shadow-2xl backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#e6d3b3]/35 bg-[#e6d3b3]/10 px-2.5 py-0.5 text-[11px] text-[#f1e5ce]">
            <Lock className="h-3 w-3" />
            Private
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#e6d3b3]/40 bg-[#e6d3b3]/10 text-[#e6d3b3]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-editorial text-3xl font-medium text-white">Admin Sign In</h1>
            <p className="text-xs text-slate-300">Manage Mariam Gameel&apos;s portfolio content</p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-xl border border-amber-300/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
            Supabase environment variables are not configured yet. Add{' '}
            <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code className="font-mono">.env</code> (see <code className="font-mono">README.md</code>).
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-slate-200">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mariamgameel51@gmail.com"
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e6d3b3]/60 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-slate-200">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e6d3b3]/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="w-full rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a79cc8]/45 disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          Public registration is disabled. Access is restricted to the configured admin account.
        </p>
      </div>
    </div>
  );
}
