import React, { createContext, useContext, useState, useLayoutEffect } from 'react';
import { THEME_PRESETS, DEFAULT_THEME, type ThemeName, type ThemeTokens } from '@/config/theme.config';

interface ThemeContextType {
  theme: ThemeName;
  tokens: ThemeTokens;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const tokenToCssVar = (key: string): string => {
  return '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
};

const applyThemeTokens = (tokens: ThemeTokens, themeName: ThemeName) => {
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

const getSavedTheme = (): ThemeName => {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const saved = localStorage.getItem('attendai-theme') as ThemeName;
  if (saved && THEME_PRESETS[saved]) return saved;
  return DEFAULT_THEME;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeName>(() => getSavedTheme());
  const tokens = THEME_PRESETS[theme];

  useLayoutEffect(() => {
    applyThemeTokens(tokens, theme);
  }, [theme, tokens]);

  const setTheme = (newTheme: ThemeName) => {
    if (!THEME_PRESETS[newTheme]) return;
    localStorage.setItem('attendai-theme', newTheme);
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, tokens, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
