import { type LaunchCard, readIncoming, resolveDeckCards } from '@/features/strip/domain/strip';

export type LinkProblem = 'not-a-deck' | 'wrong-count' | 'unknown-card';

export type LinkReading =
  { ok: true; name?: string; cards: LaunchCard[] } | { ok: false; problem: LinkProblem };

const ENCODED_SEPARATOR = /%3B/gi;

/**
 * Finds a deck in pasted text. Clash Royale has shared decks as a plain web link and as a web link wrapping
 * a `copyDeck` command; both list game ids in `deck=`. Other parameters, such as the tower troop, are ignored.
 */
export function readDeckLink(text: string, catalogue: readonly LaunchCard[]): LinkReading {
  const own = /\/play\?(\S+)/.exec(text)?.[1];
  if (own) {
    const incoming = readIncoming(new URLSearchParams(own), catalogue);
    return incoming ? { ok: true, ...incoming } : { ok: false, problem: 'not-a-deck' };
  }

  const list = /[?&]deck=([\d;]+)/i.exec(text.replace(ENCODED_SEPARATOR, ';'))?.[1];
  if (!list || !/clashroyale/i.test(text)) return { ok: false, problem: 'not-a-deck' };
  const gameIds = list.split(';').filter(Boolean).map(Number);
  const known = gameIds
    .map((gameId) => catalogue.find((card) => card.gameId === gameId))
    .filter((card): card is LaunchCard => card !== undefined);
  if (known.length !== gameIds.length) return { ok: false, problem: 'unknown-card' };
  const cards = resolveDeckCards(
    known.map((card) => card.id),
    catalogue,
  );
  return cards ? { ok: true, cards } : { ok: false, problem: 'wrong-count' };
}

const searchable = (text: string) =>
  text
    .toLowerCase()
    .replace(/[.'’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Matches names loosely, so 'pekka' finds P.E.K.K.A and 'x bow' finds X-Bow. */
export function searchCards(catalogue: readonly LaunchCard[], query: string): readonly LaunchCard[] {
  const wanted = searchable(query);
  return wanted ? catalogue.filter((card) => searchable(card.name).includes(wanted)) : catalogue;
}
