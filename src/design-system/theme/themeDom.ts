import { pageColor, type Theme } from '@/design-system/tokens';

/** localStorage key for the chosen theme. index.html reads it before first paint, so keep the two in sync. */
export const THEME_STORAGE_KEY = 'rp-theme';

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', pageColor[theme]);
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private browsing can block storage; the theme still switches for this visit.
  }
}
