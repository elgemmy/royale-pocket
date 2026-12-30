/*
  The launch strip: one Ready deck, a couple of recent choices and everything else in a drawer.
  "Recent" means chosen in this app (played, kept or replaced as Ready), never verified match history.
*/
import { averageElixir, DECK_SIZE, type Rarity } from '@/shared/lib/cards';

export interface LaunchCard {
  id: string;
  name: string;
  elixir: number;
  rarity: Rarity;
  /** The id Clash Royale uses in its copy-deck links. */
  gameId: number;
}

export interface SavedDeck {
  slug: string;
  name: string;
  cardIds: string[];
}

export interface StripState {
  decks: SavedDeck[];
  readySlug: string | null;
  /** When each deck was last chosen here, in milliseconds. Orders the recents. */
  chosenAt: Record<string, number>;
}

export interface IncomingDeck {
  name: string;
  cards: LaunchCard[];
}

export const MAX_NAME_LENGTH = 40;
const GAME_DECK_LINK = 'https://link.clashroyale.com/deck/en?deck=';

export function formatElixir(cards: readonly LaunchCard[]): string {
  return averageElixir(cards).toFixed(1);
}

/** Supercell's public copy-deck link. On a phone with the game installed it hands the deck to Clash Royale. */
export function gameDeckUrl(cards: readonly LaunchCard[]): string {
  return `${GAME_DECK_LINK}${cards.map((card) => String(card.gameId)).join(';')}`;
}

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

/** Eight distinct known cards, in order, or null. */
export function resolveDeckCards(
  ids: readonly string[],
  catalogue: readonly LaunchCard[],
): LaunchCard[] | null {
  if (ids.length !== DECK_SIZE || new Set(ids).size !== DECK_SIZE) return null;
  const cards = ids.map((id) => catalogue.find((card) => card.id === id));
  return cards.every((card): card is LaunchCard => card !== undefined) ? cards : null;
}

/** The query string of a shared deck link: readable, and carrying nothing but a name and eight card ids. */
export function incomingQuery(name: string, cardIds: readonly string[]): string {
  return new URLSearchParams({ name: cleanName(name), cards: cardIds.join(',') }).toString();
}

/** Reads a shared deck link. Anything malformed or unknown is rejected rather than guessed at. */
export function readIncoming(params: URLSearchParams, catalogue: readonly LaunchCard[]): IncomingDeck | null {
  const cards = resolveDeckCards((params.get('cards') ?? '').split(','), catalogue);
  if (!cards) return null;
  return { name: cleanName(params.get('name') ?? '') || 'Shared deck', cards };
}

export function sameCards(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id) => b.includes(id));
}

export function slugFor(name: string, taken: readonly string[]): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'deck';
  let slug = base;
  for (let n = 2; taken.includes(slug); n += 1) slug = `${base}-${String(n)}`;
  return slug;
}

export function readyDeckOf(state: StripState): SavedDeck | undefined {
  return state.decks.find((deck) => deck.slug === state.readySlug);
}

/** The most recently chosen decks other than the Ready one, newest first. */
export function recentDecks(state: StripState, count = 2): SavedDeck[] {
  return state.decks
    .filter((deck) => deck.slug !== state.readySlug)
    .sort((a, b) => (state.chosenAt[b.slug] ?? 0) - (state.chosenAt[a.slug] ?? 0))
    .slice(0, count);
}

export function chooseDeck(state: StripState, slug: string, now: number): StripState {
  if (!state.decks.some((deck) => deck.slug === slug)) return state;
  return { ...state, chosenAt: { ...state.chosenAt, [slug]: now } };
}

/** Makes a deck Ready. The deck it replaces becomes the newest recent, so it stays one tap away. */
export function makeReady(state: StripState, slug: string, now: number): StripState {
  if (state.readySlug === slug || !state.decks.some((deck) => deck.slug === slug)) return state;
  const chosenAt = { ...state.chosenAt };
  if (state.readySlug) chosenAt[state.readySlug] = now;
  return { ...state, readySlug: slug, chosenAt };
}

/**
 * Keeps a received deck as a recent. It never touches the Ready deck, and a lineup already saved
 * (in any order) is reused instead of duplicated.
 */
export function keepDeck(
  state: StripState,
  incoming: { name: string; cardIds: readonly string[] },
  now: number,
): StripState {
  const existing = state.decks.find((deck) => sameCards(deck.cardIds, incoming.cardIds));
  if (existing) return chooseDeck(state, existing.slug, now);
  const name = cleanName(incoming.name) || 'Shared deck';
  const deck = {
    slug: slugFor(
      name,
      state.decks.map((saved) => saved.slug),
    ),
    name,
    cardIds: [...incoming.cardIds],
  };
  return { ...state, decks: [...state.decks, deck], chosenAt: { ...state.chosenAt, [deck.slug]: now } };
}

/** Renames a deck or changes its cards. Its slug stays, so its page keeps its address. */
export function updateDeck(
  state: StripState,
  slug: string,
  change: { name: string; cardIds: readonly string[] },
): StripState {
  return {
    ...state,
    decks: state.decks.map((deck) =>
      deck.slug === slug
        ? { slug, name: cleanName(change.name) || deck.name, cardIds: [...change.cardIds] }
        : deck,
    ),
  };
}

/** Deletes a deck. Deleting the Ready one leaves none Ready, because picking another is the player's call. */
export function removeDeck(state: StripState, slug: string): StripState {
  return {
    decks: state.decks.filter((deck) => deck.slug !== slug),
    readySlug: state.readySlug === slug ? null : state.readySlug,
    chosenAt: Object.fromEntries(Object.entries(state.chosenAt).filter(([key]) => key !== slug)),
  };
}

/** Validates stored state. Returns null when it cannot be trusted. */
export function parseState(raw: unknown, isCardId: (id: string) => boolean): StripState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const value = raw as Partial<Record<keyof StripState, unknown>>;
  if (!Array.isArray(value.decks)) return null;
  const decks: SavedDeck[] = [];
  for (const item of value.decks as unknown[]) {
    if (typeof item !== 'object' || item === null) return null;
    const deck = item as Partial<Record<keyof SavedDeck, unknown>>;
    if (typeof deck.slug !== 'string' || typeof deck.name !== 'string' || !Array.isArray(deck.cardIds)) {
      return null;
    }
    const ids = (deck.cardIds as unknown[]).filter((id): id is string => typeof id === 'string');
    if (ids.length !== DECK_SIZE || new Set(ids).size !== DECK_SIZE || !ids.every(isCardId)) return null;
    if (decks.some((saved) => saved.slug === deck.slug)) return null;
    decks.push({ slug: deck.slug, name: cleanName(deck.name) || 'Deck', cardIds: ids });
  }
  const readySlug =
    typeof value.readySlug === 'string' && decks.some((deck) => deck.slug === value.readySlug)
      ? value.readySlug
      : null;
  const chosenAt: Record<string, number> = {};
  if (typeof value.chosenAt === 'object' && value.chosenAt !== null) {
    for (const [slug, at] of Object.entries(value.chosenAt as Record<string, unknown>)) {
      if (typeof at === 'number' && decks.some((deck) => deck.slug === slug)) chosenAt[slug] = at;
    }
  }
  return { decks, readySlug, chosenAt };
}
