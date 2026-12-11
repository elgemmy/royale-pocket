import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import { AnnouncerProvider } from '@/design-system';
import { routes } from '@/shared/config/routes';
import { ShareDeckPage } from './ShareDeckPage';

beforeEach(() => {
  window.localStorage.clear();
});
it('sends bare decks immediately and previews the optional line', async () => {
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={['/share/2-6-hog-cycle']}>
        <Routes>
          <Route path={routes.share} element={<ShareDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );
  expect(screen.getByRole('button', { name: 'Copy link' })).toBeEnabled();
  expect(screen.getByRole('link', { name: 'See what they’ll see' }).getAttribute('href')).not.toContain(
    'line=',
  );
  await userEvent.type(screen.getByRole('textbox'), 'Try winning without offensive Log');
  expect(screen.getByText('“Try winning without offensive Log”')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'See what they’ll see' }).getAttribute('href')).toContain(
    'line=Try+winning+without+offensive+Log',
  );
});
