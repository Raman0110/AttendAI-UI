export interface ThemeTokens {
  background: string;
  sidebarBg: string;
  surface: string;
  textPrimary: string;
  textMuted: string;
  primary: string;
  secondary: string;
  border: string;
}

export type ThemeName = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_PRESETS: Record<ResolvedTheme, ThemeTokens> = {
  light: {
    background: '#f1f5f9',
    sidebarBg: '#1e293b',
    surface: '#ffffff',
    textPrimary: '#0f172a',
    textMuted: '#475569',
    primary: '#4f46e5',
    secondary: '#0ea5e9',
    border: '#cbd5e1',
  },
  dark: {
    background: '#0f172a',
    sidebarBg: '#020617',
    surface: '#1e293b',
    textPrimary: '#f8fafc',
    textMuted: '#94a3b8',
    primary: '#818cf8',
    secondary: '#38bdf8',
    border: '#334155',
  },
};

export const DEFAULT_THEME: ThemeName = 'light';
