import React, { createContext, useContext, useState, useLayoutEffect, useEffect, useMemo } from 'react';
import { THEME_PRESETS, DEFAULT_THEME, type ThemeName, type ThemeTokens, type ResolvedTheme } from '@/config/theme.config';

interface ThemeContextType {
  theme: ThemeName;
  resolvedTheme: ResolvedTheme;
  tokens: ThemeTokens;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const tokenToCssVar = (key: string): string => {
  return '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
};

const applyThemeTokens = (tokens: ThemeTokens, themeName: ResolvedTheme) => {
  const root = document.documentElement;
  Object.entries(tokens).forEach(([key, value]) => {
    root.style.setProperty(tokenToCssVar(key), value);
  });
  root.setAttribute('data-theme', themeName);
  if (themeName === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
};

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getSavedTheme = (): ThemeName => {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const saved = localStorage.getItem('attendai-theme') as ThemeName;
  if (saved && (saved === 'light' || saved === 'dark' || saved === 'system')) return saved;
  if (saved && (saved as any) in THEME_PRESETS) return saved as ThemeName;
  return DEFAULT_THEME;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeName>(() => getSavedTheme());
  const resolvedTheme: ResolvedTheme = useMemo(() => theme === 'system' ? getSystemTheme() : (theme as ResolvedTheme), [theme]);
  const tokens = THEME_PRESETS[resolvedTheme];

  useLayoutEffect(() => {
    applyThemeTokens(tokens, resolvedTheme);
  }, [resolvedTheme, tokens]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const sys = mql.matches ? 'dark' as ResolvedTheme : 'light' as ResolvedTheme;
      applyThemeTokens(THEME_PRESETS[sys], sys);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [theme]);

  const setTheme = (newTheme: ThemeName) => {
    if (newTheme !== 'light' && newTheme !== 'dark' && newTheme !== 'system') return;
    localStorage.setItem('attendai-theme', newTheme);
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, tokens, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
