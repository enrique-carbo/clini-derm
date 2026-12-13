import { useEffect } from 'react';
import { useAppStore, selectTheme } from '../store';

const LIGHT_THEME_COLOR = '#d5dff2';
const DARK_THEME_COLOR = '#122945';

export function useThemeEffect(): void {
  const theme = useAppStore(selectTheme);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolvedDark =
        theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', resolvedDark);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute(
          'content',
          resolvedDark ? DARK_THEME_COLOR : LIGHT_THEME_COLOR
        );
      }
      const favicon = document.getElementById('app-favicon');
      if (favicon instanceof HTMLLinkElement) {
        favicon.href = resolvedDark ? '/logo2.svg' : '/logo1.svg';
      }
    };

    applyTheme();

    if (theme === 'system') {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);
}
