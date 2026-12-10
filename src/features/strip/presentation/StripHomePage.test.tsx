import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';

import { StripHomePage } from './StripHomePage';

const renderHome = () =>
  render(
    <AnnouncerProvider>
      <MemoryRouter>
        <StripHomePage />
      </MemoryRouter>
    </AnnouncerProvider>,
  );

const readyName = () =>
  within(screen.getByRole('region', { name: 'Ready' })).getByRole('heading', { level: 2 }).textContent;
const recentNames = () =>
  within(screen.getByRole('region', { name: 'Recent' }))
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);

describe('StripHomePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('opens on the Ready deck with one tap to play, and two recents under it', () => {
    renderHome();

    expect(readyName()).toBe('2.6 Hog Cycle');
    expect(screen.getByRole('link', { name: 'Play this deck' })).toHaveAttribute(
      'href',
      'https://link.clashroyale.com/deck/en?deck=26000021;26000014;26000038;26000030;26000010;27000000;28000000;28000011',
    );
    expect(recentNames()).toEqual(['Hog Knight', 'Tesla Hog']);
  });

  it('swaps the Ready deck in one tap, keeps the old one as a recent, and remembers it', async () => {
    const { unmount } = renderHome();

    await userEvent.click(screen.getByRole('button', { name: 'Make ready: Tesla Hog' }));
    expect(readyName()).toBe('Tesla Hog');
    expect(recentNames()).toEqual(['2.6 Hog Cycle', 'Hog Knight']);

    unmount();
    renderHome();
    expect(readyName()).toBe('Tesla Hog');
  });

  it('keeps every other deck in a closed drawer', async () => {
    renderHome();
    const toggle = screen.getByRole('button', { name: /All decks/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading', { name: 'Archer Cycle' })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { name: 'Archer Cycle' })).toBeInTheDocument();
  });
});
