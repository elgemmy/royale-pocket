import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import { AnnouncerProvider } from '@/design-system';
import { routes, playPath } from '@/shared/config/routes';
import { LabPage } from './LabPage';
import { ShareLabPage } from './ShareLabPage';

const original = [
  'hog-rider',
  'musketeer',
  'ice-golem',
  'ice-spirit',
  'skeletons',
  'cannon',
  'fireball',
  'the-log',
];
function present<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Expected a value');
  return value;
}
const query = new URLSearchParams({
  name: 'Defense',
  original: original.join(','),
  removed: 'ice-golem',
  added: 'knight',
  reason: 'Can I defend more comfortably?',
}).toString();
function renderAt(path: string = routes.home) {
  return render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routes.home} element={<LabPage />} />
          <Route path={routes.play} element={<LabPage />} />
          <Route path={routes.share} element={<ShareLabPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );
}
beforeEach(() => {
  localStorage.clear();
});
it('opens with one comparison, exact delta, and both playable decks', async () => {
  renderAt();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Knight instead of Ice Golem');
  expect(screen.getByText('+0.125 average elixir')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Play variant' })).toHaveAttribute(
    'href',
    'https://link.clashroyale.com/deck/en?deck=26000021;26000014;26000000;26000030;26000010;27000000;28000000;28000011',
  );
  const originalUrl = screen.getByRole('link', { name: 'Play original' }).getAttribute('href');
  expect(originalUrl).toContain('26000038');
  await userEvent.click(screen.getByRole('button', { name: 'Original' }));
  expect(screen.getByRole('article')).toHaveAccessibleName('Hog defense test · Original');
  expect(screen.getByRole('link', { name: 'Play original' })).toHaveAttribute('href', present(originalUrl));
  await userEvent.click(screen.getByRole('button', { name: 'Variant' }));
  expect(screen.getByRole('article')).toHaveAccessibleName('Hog defense test · Variant');
  expect(screen.getByRole('button', { name: /All decks/ })).toHaveAttribute('aria-expanded', 'false');
});
it('shows the change first and sends a one-card answer to the received variant', async () => {
  renderAt(playPath(query));
  expect(screen.getByText('A one-card proposal for you')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Send a one-card answer' }));
  const form = present(screen.getByRole('button', { name: 'Preview answer' }).closest('form'));
  expect(within(form).getByLabelText('Take out')).not.toHaveTextContent('Ice Golem');
  await userEvent.selectOptions(within(form).getByLabelText('Take out'), 'knight');
  await userEvent.selectOptions(within(form).getByLabelText('Put in'), 'valkyrie');
  await userEvent.type(within(form).getByLabelText('My reason'), 'Can Valkyrie handle swarms?');
  await userEvent.click(within(form).getByRole('button', { name: 'Preview answer' }));
  expect(screen.getByRole('heading', { name: 'Send a playable proposal' })).toBeInTheDocument();
  const href = present(screen.getByRole('link', { name: 'See what they’ll see' }).getAttribute('href'));
  const params = new URLSearchParams(href.split('?')[1]);
  expect(params.get('original')).toBe(
    'hog-rider,musketeer,knight,ice-spirit,skeletons,cannon,fireball,the-log',
  );
  expect(params.get('removed')).toBe('knight');
  expect(params.get('added')).toBe('valkyrie');
  expect(params.get('reason')).toBe('Can Valkyrie handle swarms?');
  await userEvent.click(screen.getByRole('link', { name: 'See what they’ll see' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Valkyrie instead of Knight');
});
it('deliberately keeps a received experiment and restores it on home', async () => {
  const view = renderAt(playPath(query));
  await userEvent.click(screen.getByRole('button', { name: 'Keep comparison' }));
  expect(screen.getByRole('button', { name: 'Kept as active' })).toBeDisabled();
  view.unmount();
  renderAt();
  expect(screen.getByText('“Can I defend more comfortably?”')).toBeInTheDocument();
});
it('starts another experiment from the quiet drawer and keeps seven cards', async () => {
  renderAt();
  await userEvent.click(screen.getByRole('button', { name: /All decks/ }));
  await userEvent.click(present(screen.getAllByRole('button', { name: 'Test one swap' })[0]));
  await userEvent.selectOptions(screen.getByLabelText('Take out'), 'ice-golem');
  await userEvent.selectOptions(screen.getByLabelText('Put in'), 'valkyrie');
  await userEvent.type(screen.getByLabelText('My reason'), 'Test splash defense');
  await userEvent.click(screen.getByRole('button', { name: 'Make active' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Valkyrie instead of Ice Golem');
  expect(screen.getByText('+0.250 average elixir')).toBeInTheDocument();
});
it('rejects a malformed comparison', () => {
  renderAt(playPath('original=hog-rider&added=knight'));
  expect(screen.getByRole('heading', { name: 'This comparison link doesn’t work' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Play variant' })).not.toBeInTheDocument();
});
