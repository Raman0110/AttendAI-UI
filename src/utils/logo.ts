import type { ResolvedTheme } from '@/config/theme.config';

/** favicon.png (white-text dark badge) for dark mode, favicon2.png (dark-text light badge) for light mode. */
export const themeLogo = (theme: ResolvedTheme): string =>
  theme === 'dark' ? '/favicon.png' : '/favicon2.png';
