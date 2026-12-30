import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { initialStrip } from '@/features/strip/data/fixtures';
import { saveStrip } from '@/features/strip/data/storage';
import { SavedDeckPage } from '@/features/strip/presentation/SavedDeckPage';
import { routes } from '@/shared/config/routes';

import { StripHomePage } from './StripHomePage';

const renderHome = () =>
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[routes.home]}>
        <Routes>
          <Route path={routes.home} element={<StripHomePage />} />
          <Route path={routes.deck} element={<SavedDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );

const readyName = () =>
  within(screen.getByRole('region', { name: 'Ready' })).getByRole('heading', { level: 1 }).textContent;
/** Each Recent row, in order, shows exactly these deck names. */
const expectRecents = (names: string[]) => {
  const rows = within(screen.getByRole('region', { name: 'Recent' })).getAllByRole('link');
  expect(rows).toHaveLength(names.length);
  rows.forEach((row, index) => {
    expect(within(row).getByText(names[index] ?? '')).toBeInTheDocument();
  });
};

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

  it('opens on the Ready deck with one tap to play, and two recent deck previews under it', () => {
    renderHome();

    expect(readyName()).toBe('2.6 Hog Cycle');
    expect(screen.getByRole('link', { name: 'Play this deck' })).toHaveAttribute(
      'href',
      'https://link.clashroyale.com/deck/en?deck=26000021;26000014;26000038;26000030;26000010;27000000;28000000;28000011',
    );
    expectRecents(['Hog Knight', 'Tesla Hog']);
    expect(screen.getByRole('link', { name: 'Tesla Hog, 2.8 average elixir' })).toHaveAttribute(
      'href',
      '/deck/tesla-hog',
    );
    expect(
      within(screen.getByRole('region', { name: 'Recent' })).queryByRole('button'),
    ).not.toBeInTheDocument();
  });

  it('opens a recent deck, makes it Ready there, keeps the old one as a recent, and remembers it', async () => {
    const { unmount } = renderHome();

    await userEvent.click(screen.getByRole('link', { name: 'Tesla Hog, 2.8 average elixir' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Tesla Hog' })).toBeInTheDocument();
    expect(screen.getByText('Your deck')).toBeInTheDocument();
    expect(screen.queryByText('A deck sent to you')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Make ready' }));
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();

    unmount();
    renderHome();
    expect(readyName()).toBe('Tesla Hog');
    expectRecents(['2.6 Hog Cycle', 'Hog Knight']);
  });

  it('keeps every other deck in a closed drawer', async () => {
    renderHome();
    const toggle = screen.getByRole('button', { name: /All decks/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: /^Archer Cycle,/ })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /^Archer Cycle,/ })).toBeInTheDocument();
    const readyRow = screen.getByRole('link', { name: '2.6 Hog Cycle, Ready, 2.6 average elixir' });
    expect(within(readyRow).getByText('Ready')).toBeInTheDocument();
  });

  it('keeps the deck label in reading order and describes its eight cards separately', async () => {
    renderHome();
    await userEvent.click(screen.getByRole('button', { name: /All decks/ }));
    const rows = screen.getAllByRole('link', { name: 'Tesla Hog, 2.8 average elixir' });
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row).toHaveAccessibleDescription(
        'Hog Rider, Ice Spirit, Skeletons, Fireball, Valkyrie, Tesla, Zap, The Log',
      );
    }
    const ready = screen.getByRole('link', { name: '2.6 Hog Cycle, Ready, 2.6 average elixir' });
    expect(ready).toHaveTextContent('2.6 Hog Cycle Ready 2.6');
    expect(ready).toHaveAccessibleDescription(
      'Hog Rider, Musketeer, Ice Golem, Ice Spirit, Skeletons, Cannon, Fireball, The Log',
    );
  });

  it('renders a heading and the shared panel when there is no Ready deck', () => {
    saveStrip({ ...initialStrip(), readySlug: null });
    renderHome();
    expect(screen.getByRole('heading', { level: 1, name: 'No Ready deck yet' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Ready' })).toBeInTheDocument();
  });
});
