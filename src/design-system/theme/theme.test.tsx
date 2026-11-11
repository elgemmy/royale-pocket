import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { THEME_STORAGE_KEY, ThemeProvider, ThemeToggle } from '@/design-system';

describe('theme', () => {
  afterEach(() => {
    document.documentElement.dataset.theme = 'dark';
    localStorage.clear();
  });

  it('switches the page theme, remembers it and updates the browser chrome color', async () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(meta.content).toBe('#f6f5f2');
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument();
    meta.remove();
  });
});
