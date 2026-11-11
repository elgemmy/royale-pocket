import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { getShowcaseDeck } from '@/features/decks';

import { DeckTicket } from './DeckTicket';

const renderTicket = () =>
  render(
    <AnnouncerProvider>
      <DeckTicket deck={getShowcaseDeck()} shareAction={<button type="button">Share link</button>} />
    </AnnouncerProvider>,
  );

describe('DeckTicket', () => {
  it('shows the deck as a labelled article', () => {
    renderTicket();

    expect(screen.getByRole('article', { name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: '2.6 Hog Cycle' })).toBeInTheDocument();
    expect(screen.getByText('2.6 average elixir')).toBeInTheDocument();
    expect(
      screen.getByText('“Hold the Log for their barrel. Cannon in the middle, always.”'),
    ).toBeInTheDocument();

    const tags = within(screen.getByRole('list', { name: 'Tags' })).getAllByRole('listitem');
    expect(tags.map((tag) => tag.textContent)).toEqual(['Ladder', 'Cycle']);
  });

  it('lists the eight cards with their names and costs', () => {
    renderTicket();

    const cards = within(screen.getByRole('list', { name: 'Cards in this deck' })).getAllByRole('listitem');
    expect(cards).toHaveLength(8);
    expect(cards[0]).toHaveTextContent('Hog Rider, 4 elixir');
    expect(screen.getByText('The Log, 2 elixir')).toBeInTheDocument();
  });

  it('puts the share action before Copy to game', () => {
    renderTicket();

    const buttons = screen.getAllByRole('button').map((button) => button.textContent);
    expect(buttons).toEqual(['Share link', 'Copy to game']);
  });

  it('confirms Copy to game in place and announces it', async () => {
    renderTicket();

    await userEvent.click(screen.getByRole('button', { name: 'Copy to game' }));

    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(
      await screen.findByText('Copied. In the app this opens the deck in Clash Royale.'),
    ).toBeInTheDocument();
  });
});
