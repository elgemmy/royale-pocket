/*
  Every path in the app, in one place. Pages link with these constants, never with hand-written strings,
  so a route can move without leaving dead links behind.
*/
export const routes = {
  home: '/',
  signIn: '/sign-in',
  signUp: '/sign-up',
} as const;

/** In-page anchors on the landing page that the site navigation also points to. */
export const anchors = {
  howItWorks: 'one-deck',
} as const;
