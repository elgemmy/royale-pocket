import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnnouncerProvider } from '@/design-system';
import { loadStrip } from '@/features/strip/data/storage';
import { EditDeckPage } from '@/features/strip/presentation/EditDeckPage';
import { NewDeckPage } from '@/features/strip/presentation/NewDeckPage';
import { SavedDeckPage } from '@/features/strip/presentation/SavedDeckPage';
import { StripHomePage } from '@/features/strip/presentation/StripHomePage';
import { editDeckPath, routes } from '@/shared/config/routes';

const golem =
  'https://link.clashroyale.com/deck/en?deck=26000009;26000015;26000039;26000046;28000003;28000012;26000048;28000007';
const hog =
  'https://link.clashroyale.com/deck/en?deck=26000014;26000021;26000038;26000030;26000010;27000000;28000000;28000011';

function open(path: string) {
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routes.home} element={<StripHomePage />} />
          <Route path={routes.newDeck} element={<NewDeckPage />} />
          <Route path={routes.editDeck} element={<EditDeckPage />} />
          <Route path={routes.deck} element={<SavedDeckPage />} />
        </Routes>
      </MemoryRouter>
    </AnnouncerProvider>,
  );
  return userEvent.setup();
}
const link = () => screen.getByRole('textbox', { name: 'Deck link' });
const name = () => screen.getByRole('textbox', { name: 'Name' });
const saved = (slug: string) => loadStrip().state.decks.find((deck) => deck.slug === slug);

describe('adding and editing decks', () => {
  const scrollIntoView = vi.fn();
  beforeEach(() => {
    window.localStorage.clear();
    // jsdom has no layout, so it lacks both of these.
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    Element.prototype.scrollIntoView = scrollIntoView;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    scrollIntoView.mockClear();
  });

  it('adds a deck from a game link without touching the Ready deck', async () => {
    const user = open(routes.home);
    await user.click(screen.getByRole('link', { name: 'Add a deck' }));
    expect(screen.getByRole('button', { name: 'Pick 8 more cards' })).toBeDisabled();
    await user.click(link());
    await user.paste(golem);
    expect(screen.getByText('All eight cards are in.')).toBeInTheDocument();
    await user.type(name(), 'Beatdown');
    await user.click(screen.getByRole('button', { name: 'Save deck' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Beatdown' })).toBeInTheDocument();
    expect(saved('beatdown')?.cardIds[0]).toBe('golem');
    expect(loadStrip().state.readySlug).toBe('2-6-hog-cycle');
  });

  it('builds a deck card by card, stops at eight, and names it when left blank', async () => {
    const user = open(routes.newDeck);
    const pick = async (card: RegExp) => {
      await user.click(screen.getByRole('button', { name: card }));
    };
    await user.type(screen.getByRole('searchbox'), 'pekka');
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    await pick(/^P\.E\.K\.K\.A,/);
    await user.clear(screen.getByRole('searchbox'));
    for (const card of [/^Zap,/, /^Bats,/, /^Mirror,/, /^Miner,/, /^Rage,/, /^Tesla,/]) await pick(card);
    expect(screen.getByRole('button', { name: 'Pick 1 more card' })).toBeDisabled();
    await pick(/^Golem,/);
    expect(screen.getByRole('button', { name: /^Giant,/ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Remove Golem' }));
    await pick(/^Giant,/);
    await user.click(screen.getByRole('button', { name: 'Save deck' }));
    expect(saved('p-e-k-k-a-deck')?.cardIds).toEqual([
      'pekka',
      'zap',
      'bats',
      'mirror',
      'miner',
      'rage',
      'tesla',
      'giant',
    ]);
  });

  it('explains a bad link and keeps the cards already picked', async () => {
    const user = open(routes.newDeck);
    await user.click(screen.getByRole('button', { name: /^Zap,/ }));
    await user.click(link());
    await user.paste('https://example.com');
    expect(screen.getByText(/That isn’t a deck link/)).toBeInTheDocument();
    expect(link()).toBeInvalid();
    expect(screen.getByRole('button', { name: 'Remove Zap' })).toBeInTheDocument();
  });

  it('points to the saved deck instead of saving the same cards twice', async () => {
    const user = open(routes.newDeck);
    await user.click(link());
    await user.paste(hog);
    expect(screen.getByRole('button', { name: 'Already saved' })).toBeDisabled();
    expect(screen.getByRole('link', { name: '2.6 Hog Cycle' })).toHaveAttribute(
      'href',
      '/deck/2-6-hog-cycle',
    );
  });

  it('renames a deck and swaps a card from its page', async () => {
    const user = open('/deck/tesla-hog');
    await user.click(screen.getByRole('link', { name: 'Edit deck' }));
    await user.clear(name());
    await user.type(name(), 'Log Hog');
    await user.click(screen.getByRole('button', { name: 'Remove Zap' }));
    await user.click(screen.getByRole('button', { name: /^Arrows,/ }));
    await user.click(screen.getByRole('button', { name: 'Save deck' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Log Hog' })).toBeInTheDocument();
    expect(saved('tesla-hog')).toMatchObject({ name: 'Log Hog' });
    expect(saved('tesla-hog')?.cardIds).toContain('arrows');
  });

  it('deletes the Ready deck only after a second tap', async () => {
    const user = open(editDeckPath('2-6-hog-cycle'));
    await user.click(screen.getByRole('button', { name: 'Delete deck' }));
    expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(saved('2-6-hog-cycle')).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Delete deck' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(saved('2-6-hog-cycle')).toBeUndefined();
    const ready = screen.getByRole('region', { name: 'Ready' });
    expect(within(ready).getByText('No Ready deck yet')).toBeInTheDocument();
  });

  it('stays on the form and says so when the browser cannot store the deck', async () => {
    const user = open(routes.newDeck);
    await user.click(link());
    await user.paste(golem);
    const store = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    await user.click(screen.getByRole('button', { name: 'Save deck' }));
    store.mockRestore();
    expect(screen.getByText('That change could not be saved in this browser.')).toBeInTheDocument();
    expect(link()).toHaveValue(golem);

    await user.click(screen.getByRole('button', { name: 'Save deck' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Golem deck' })).toBeInTheDocument();
  });
});
