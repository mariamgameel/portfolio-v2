import { useEffect, useState } from 'react';
import { Menu, Moon, Pause, Play, Sparkles, Sun, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WorldThemeMode } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'explore', label: 'Explore' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  displayName: string;
  mode: WorldThemeMode;
  onToggleMode: () => void;
  calmMode: boolean;
  onToggleCalmMode: () => void;
  previewMode?: boolean;
}

export function Navbar({
  displayName,
  mode,
  onToggleMode,
  calmMode,
  onToggleCalmMode,
  previewMode = false,
}: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('explore');
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMorning = mode === 'morning';

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean,
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: calmMode ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8">
      {previewMode && (
        <div className="mx-auto mb-2 flex max-w-6xl items-center justify-between rounded-xl border border-[#e6d3b3]/50 bg-[#23273b]/90 px-4 py-1.5 text-xs text-[#f1e5ce] backdrop-blur-md">
          <span>Admin Preview Mode — Draft projects and unpublished items are visible only to you.</span>
          <Link to="/admin" className="font-medium underline underline-offset-4 hover:text-white">
            Back to Dashboard
          </Link>
        </div>
      )}

      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3"
      >
        <a
          href="#explore"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('explore');
          }}
          className="group flex items-center gap-2.5 text-sm font-medium tracking-wide theme-text-primary transition"
        >
          <span className="glass-pill flex h-8 w-8 items-center justify-center rounded-full theme-accent transition group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-medium tracking-wide">{displayName}</span>
        </a>

        {/* Center Floating Glass Navigation Pill */}
        <div className="glass-pill hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition ${
                  isActive
                    ? isMorning
                      ? 'border border-[#8c6b3f]/45 bg-white/75 text-[#1f243b] shadow-sm'
                      : 'border border-[#e6d3b3]/55 bg-white/18 text-white shadow-[0_0_20px_rgba(230,211,179,0.22)]'
                    : isMorning
                      ? 'border border-transparent text-[#2d3452]/80 hover:bg-white/45 hover:text-[#1f243b]'
                      : 'border border-transparent text-slate-200/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                {isActive && <Sparkles className="h-3 w-3 theme-accent" />}
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>

        {/* Right Controls: Day/Night Toggle + Reduced-Motion Calm Toggle + Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMode}
            aria-label={isMorning ? 'Switch to Night mode' : 'Switch to Morning mode'}
            title={isMorning ? 'Switch to Night Sky' : 'Switch to Morning Sky'}
            className="glass-pill flex h-9 items-center gap-2 rounded-full px-3 text-xs font-medium theme-text-primary transition hover:scale-[1.03]"
          >
            {isMorning ? (
              <>
                <Sun className="h-4 w-4 text-[#a9782f]" />
                <span className="hidden sm:inline">Morning</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#e6d3b3]" />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCalmMode}
            aria-pressed={calmMode}
            title={calmMode ? 'Resume 3D Motion' : 'Calm Mode (Pause 3D Motion)'}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full theme-text-primary transition hover:scale-[1.03]"
            aria-label={calmMode ? 'Resume 3D motion' : 'Enable reduced motion calm mode'}
          >
            {calmMode ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full theme-text-primary md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="glass-panel mx-auto mt-3 max-w-6xl rounded-2xl p-3 md:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border border-[#e6d3b3]/45 bg-white/20 theme-text-primary'
                      : 'theme-text-secondary hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 theme-accent" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
