import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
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

describe('SavedDeckPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });
  it('opens Ready by slug with the saved name and Play', () => {
    renderDeck('2-6-hog-cycle');
    expect(screen.getByRole('heading', { name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Play this deck' })).toHaveAttribute('target', '_blank');
  });
  it('explains an unknown saved deck instead of guessing by cards', () => {
    renderDeck('missing');
    expect(screen.getByRole('heading', { name: 'That deck isn’t here' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Play this deck' })).not.toBeInTheDocument();
  });
});
