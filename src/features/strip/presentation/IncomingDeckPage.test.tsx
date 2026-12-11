import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { initialStrip } from '@/features/strip/data/fixtures';
import { saveStrip } from '@/features/strip/data/storage';
import { routes } from '@/shared/config/routes';

import { IncomingDeckPage } from './IncomingDeckPage';

const lineup = ['hog-rider', 'archers', 'knight', 'ice-spirit', 'skeletons', 'cannon', 'fireball', 'zap'];
const hogCycle = [
  'the-log',
  'fireball',
  'cannon',
  'skeletons',
  'ice-spirit',
  'ice-golem',
  'musketeer',
  'hog-rider',
];

const renderAt = (query: string) =>
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[`${routes.play}?${query}`]}>
        <Link to={`${routes.play}?name=Copy&cards=${hogCycle.join(',')}&line=Try+this`}>
          Another incoming link
        </Link>
        <Link to={`${routes.play}?name=Next&cards=${lineup.join(',')}`}>Next incoming link</Link>
        <Link to={`${routes.play}?${query}`}>Same incoming link</Link>
        <Routes>
          <Route path={routes.play} element={<IncomingDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );

// jsdom cannot open tabs; stop the default action after React has seen the click.
const blockNavigation = (event: Event) => {
  if (event.target instanceof Element && event.target.closest('a[target="_blank"]')) event.preventDefault();
};

describe('IncomingDeckPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.addEventListener('click', blockNavigation);
  });
  afterEach(() => {
    document.removeEventListener('click', blockNavigation);
  });

  it('shows the deck and hands it to the game in one tap, with no account', () => {
    renderAt(`name=Friend+Hog&cards=${lineup.join(',')}`);

    expect(screen.getByRole('heading', { level: 1, name: 'Friend Hog' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    const play = screen.getByRole('link', { name: 'Play this deck' });
    expect(play).toHaveAttribute(
      'href',
      'https://link.clashroyale.com/deck/en?deck=26000021;26000001;26000000;26000030;26000010;27000000;28000000;28000008',
    );
    expect(play).toHaveAttribute('target', '_blank');
  });

  it('says the handoff started without claiming the game imported it', async () => {
    renderAt(`name=Friend+Hog&cards=${lineup.join(',')}`);

    await userEvent.click(screen.getByRole('link', { name: 'Play this deck' }));
    expect(screen.getByText(/Sent to Clash Royale .* s after this page opened/)).toBeInTheDocument();
    expect(screen.getByText(/We can’t see whether the game took it/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy game link' })).toBeInTheDocument();
  });

  it('keeps the deck without replacing the Ready deck', async () => {
    renderAt(`name=Friend+Hog&cards=${lineup.join(',')}`);

    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(screen.getByText('Kept in Recent. Your Ready deck is still 2.6 Hog Cycle.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kept' })).toBeDisabled();
  });

  it('recognises a deck that is already saved and offers no second copy', () => {
    renderAt(`name=Copy&cards=${hogCycle.join(',')}&line=Try+this`);

    expect(screen.getByRole('heading', { level: 1, name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Copy' })).not.toBeInTheDocument();
    expect(screen.getByText(/A deck sent to you/)).toBeInTheDocument();
    expect(screen.getByText('“Try this”')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Keep' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();
  });

  it('shows the saved name and incoming context for an owned deck that is not Ready', () => {
    saveStrip({ ...initialStrip(), readySlug: 'tesla-hog' });
    renderAt(`name=Copy&cards=${hogCycle.join(',')}&line=A+gift`);
    expect(screen.getByRole('heading', { name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByText('A deck sent to you · Your deck')).toBeInTheDocument();
    expect(screen.getByText('“A gift”')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make ready' })).toBeEnabled();
  });

  it('resets owned, kept and handoff state when navigating between incoming links', async () => {
    renderAt(`name=Friend&cards=${lineup.join(',')}`);
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    await userEvent.click(screen.getByRole('link', { name: 'Play this deck' }));
    await userEvent.click(screen.getByRole('link', { name: 'Another incoming link' }));
    expect(screen.getByRole('heading', { name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ready' })).toBeDisabled();
    expect(screen.queryByText(/Kept in Recent/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sent to Clash Royale/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Next incoming link' }));
    expect(screen.getByRole('heading', { name: 'Friend' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make ready' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Keep' })).not.toBeInTheDocument();
  });

  it('starts fresh when the identical link is opened again', async () => {
    renderAt(`name=Friend&cards=${lineup.join(',')}`);
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    await userEvent.click(screen.getByRole('link', { name: 'Play this deck' }));
    expect(screen.getByText(/Kept in Recent/)).toBeInTheDocument();
    expect(screen.getByText(/Sent to Clash Royale/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Same incoming link' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Friend' })).toBeInTheDocument();
    expect(screen.queryByText(/Kept in Recent/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sent to Clash Royale/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make ready' })).toBeEnabled();
  });

  it('explains a broken link instead of guessing', () => {
    renderAt(`name=Broken&cards=${lineup.slice(0, 7).join(',')}`);

    expect(
      screen.getByRole('heading', { level: 1, name: 'This deck link doesn’t work' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Play this deck' })).not.toBeInTheDocument();
  });
});
