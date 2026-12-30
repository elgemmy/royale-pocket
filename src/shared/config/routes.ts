/*
  Every path in the app, in one place. Pages link with these constants, never with hand-written strings,
  so a route can move without leaving dead links behind.
*/
export const routes = {
  home: '/',
  play: '/play',
  deck: '/deck/:slug',
  newDeck: '/new',
  editDeck: '/deck/:slug/edit',
  share: '/share/:slug',
  welcome: '/welcome',
  signIn: '/sign-in',
  signUp: '/sign-up',
} as const;

/** Where a saved deck opens on this device. */
export function deckPath(slug: string): string {
  return `/deck/${encodeURIComponent(slug)}`;
}

/** Where a saved deck is renamed, changed or deleted. */
export function editDeckPath(slug: string): string {
  return `${deckPath(slug)}/edit`;
}

/** Where a saved deck is sent from. */
export function sharePath(slug: string): string {
  return `/share/${encodeURIComponent(slug)}`;
}

/** Where a shared deck opens, given its query string. */
export function playPath(query: string): string {
  return `${routes.play}?${query}`;
}

/** In-page anchors on the landing page that the site navigation also points to. */
export const anchors = {
  howItWorks: 'one-deck',
  howToSend: 'pass-it-on',
  ready: 'ready',
  decks: 'decks',
  send: 'send',
} as const;
