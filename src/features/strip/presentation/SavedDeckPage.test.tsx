import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { loadStrip } from '@/features/strip/data/storage';
import { recentDecks } from '@/features/strip/domain/strip';
import { SavedDeckPage } from '@/features/strip/presentation/SavedDeckPage';
import { deckPath, routes } from '@/shared/config/routes';

function renderDeck(slug: string) {
  return render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[deckPath(slug)]}>
        <Routes>
          <Route path={routes.deck} element={<SavedDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );
}

// jsdom cannot open the game link; stop the default action after React has seen the click.
const blockNavigation = (event: Event) => {
  if (event.target instanceof Element && event.target.closest('a[target="_blank"]')) event.preventDefault();
};

describe('SavedDeckPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.addEventListener('click', blockNavigation);
  });
  afterEach(() => {
    document.removeEventListener('click', blockNavigation);
  });

  it('opens Ready by slug with the saved name and Play', () => {
    renderDeck('2-6-hog-cycle');
    expect(screen.getByRole('heading', { name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Play this deck' })).toHaveAttribute('target', '_blank');
  });

  it('continues from the saved deck to its sender without changing Ready', async () => {
    const ready = loadStrip().state.readySlug;
    const user = userEvent.setup();
    renderDeck('tesla-hog');
    expect(screen.getByRole('link', { name: 'Send this deck' })).toHaveAttribute('href', '#send');
    expect(screen.getByRole('combobox')).toHaveValue('tesla-hog');
    await user.type(screen.getByRole('textbox'), 'A friendly race');
    const link = screen.getByRole('link', { name: 'See what they’ll see' });
    expect(link.getAttribute('href')).toContain('Tesla+Hog');
    expect(screen.getByRole('link', { name: 'Back to deck' })).toHaveAttribute('href', '#decks');
    expect(loadStrip().state.readySlug).toBe(ready);
  });

  it('records a played deck as the newest recent and offers the game link if the game did not open', async () => {
    renderDeck('archer-cycle');
    expect(screen.queryByText(/Sent to Clash Royale/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Play this deck' }));
    expect(screen.getByText(/Sent to Clash Royale .* s after this page opened/)).toBeInTheDocument();
    expect(screen.getByText(/We can’t see whether the game took it/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy game link' })).toBeInTheDocument();
    expect(recentDecks(loadStrip().state)[0]?.slug).toBe('archer-cycle');
  });

  it('explains an unknown saved deck instead of guessing by cards', () => {
    renderDeck('missing');
    expect(screen.getByRole('heading', { name: 'That deck isn’t here' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Play this deck' })).not.toBeInTheDocument();
  });
});
