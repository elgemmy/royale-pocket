import { type ReactNode, useCallback, useMemo, useState } from 'react';

import { prefersReducedMotion } from '@/design-system/responsive';
import { applyTheme, readTheme, saveTheme } from '@/design-system/theme/themeDom';
import { ThemeContext } from '@/design-system/theme/useTheme';
import { type Theme } from '@/design-system/tokens';

/** Owns the light/dark theme. The initial value comes from <html data-theme>, set before paint by index.html. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readTheme);

  const setTheme = useCallback((next: Theme) => {
    const change = () => {
      applyTheme(next);
      setThemeState(next);
    };
    saveTheme(next);
    if ('startViewTransition' in document && !prefersReducedMotion()) {
      document.startViewTransition(change);
    } else {
      change();
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme: () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
      },
    }),
    [theme, setTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
