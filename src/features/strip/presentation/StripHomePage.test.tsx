import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { IncomingDeckPage } from '@/features/strip/presentation/IncomingDeckPage';
import { routes } from '@/shared/config/routes';

import { StripHomePage } from './StripHomePage';

const renderHome = () =>
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[routes.home]}>
        <Routes>
          <Route path={routes.home} element={<StripHomePage />} />
          <Route path={routes.play} element={<IncomingDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );

const readyName = () =>
  within(screen.getByRole('region', { name: 'Ready' })).getByRole('heading', { level: 1 }).textContent;
const recentNames = () =>
  within(screen.getByRole('region', { name: 'Recent' }))
    .getAllByRole('link')
    .map((row) => row.getAttribute('aria-label')?.split(',')[0]);

// jsdom cannot open the game link; stop the default action after React has seen the click.
const blockNavigation = (event: Event) => {
  if (event.target instanceof Element && event.target.closest('a[target="_blank"]')) event.preventDefault();
};

describe('StripHomePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.addEventListener('click', blockNavigation);
  });
  afterEach(() => {
    document.removeEventListener('click', blockNavigation);
  });

  it('opens on the Ready deck with one tap to play, and two plain recent rows under it', () => {
    renderHome();

    expect(readyName()).toBe('2.6 Hog Cycle');
    expect(screen.getByRole('link', { name: 'Play this deck' })).toHaveAttribute(
      'href',
      'https://link.clashroyale.com/deck/en?deck=26000021;26000014;26000038;26000030;26000010;27000000;28000000;28000011',
    );
    expect(recentNames()).toEqual(['Hog Knight', 'Tesla Hog']);
    expect(
      within(screen.getByRole('region', { name: 'Recent' })).queryByRole('button'),
    ).not.toBeInTheDocument();
  });

  it('opens a recent deck, makes it Ready there, keeps the old one as a recent, and remembers it', async () => {
    const { unmount } = renderHome();

    await userEvent.click(screen.getByRole('link', { name: /^Tesla Hog,/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Tesla Hog' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Make ready' }));
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();

    unmount();
    renderHome();
    expect(readyName()).toBe('Tesla Hog');
    expect(recentNames()).toEqual(['2.6 Hog Cycle', 'Hog Knight']);
  });

  it('keeps every other deck in a closed drawer', async () => {
    renderHome();
    const toggle = screen.getByRole('button', { name: /All decks/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: /^Archer Cycle,/ })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /^Archer Cycle,/ })).toBeInTheDocument();
  });
});
