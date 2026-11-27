import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type WorldThemeMode = 'night' | 'morning';

interface ThemeContextValue {
  mode: WorldThemeMode;
  setMode: (mode: WorldThemeMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialMode(): WorldThemeMode {
  if (typeof window === 'undefined') return 'night';
  try {
    const saved = window.localStorage.getItem('mg-portfolio-theme');
    if (saved === 'night' || saved === 'morning') return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'morning' : 'night';
  } catch {
    return 'night';
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<WorldThemeMode>(getInitialMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    try {
      window.localStorage.setItem('mg-portfolio-theme', mode);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [mode]);

  const setMode = (next: WorldThemeMode) => setModeState(next);
  const toggleMode = () => setModeState((prev) => (prev === 'night' ? 'morning' : 'night'));

  return (
    <ThemeContext.Provider value={{ mode, setMode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useWorldTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useWorldTheme must be used inside ThemeProvider');
  return ctx;
}
