# Frontend architecture

Royale Pocket is a Vite + React 19 + TypeScript single-page app, styled with Tailwind CSS v4 on top of the project's own design tokens and routed with React Router. This page explains how the code is organised and why. The rules here are enforced by ESLint (`eslint.config.js`) and tests wherever possible, so a mistake shows up in `npm run lint` or `npm test`, not in review.

## Folders

```
src/
  main.tsx            Entry: mounts <App/>, imports the global stylesheet.
  app/                The shell: providers, router, layout (header, footer), app-level pages.
  design-system/      Tokens, global styles, the mobile layer, primitives. No product knowledge.
  features/<name>/    One folder per product capability, split into layers (below).
  shared/             Framework-agnostic helpers and config used everywhere (cn, routes).
  test/               Test setup and repo-wide guard tests.
```

## Features and layers

A feature is a product capability with a name a user would recognise: `crossing`, `strip`, `decks`, `sharing`, `landing`. Each feature is split into layers with one job each:

| Layer           | Holds                                                                      | May import                                                                    |
| --------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `domain/`       | Types, rules and pure functions. No React, no DOM, no I/O.                 | `shared`                                                                      |
| `data/`         | Where data comes from: fixtures, API clients, browser APIs, static assets. | its own `domain`, `shared`                                                    |
| `application/`  | Use cases and hooks that combine domain and data; imperative engines.      | its own `domain` and `data`, `design-system`, `shared`                        |
| `presentation/` | Components and feature CSS.                                                | its own layers, `design-system`, `shared`, and other features' public `index` |
| `index.ts`      | The public API. The only file other code may import from a feature.        | its own layers                                                                |

Layers are optional: a feature only creates the ones it needs (`landing` has only `presentation`). The app shell may import `design-system`, `shared` and any feature's `index.ts`. `design-system` may import only itself and `shared`; `shared` only itself.

Why: the domain stays testable without a browser, data sources can be swapped (a real API instead of the sample decks) without touching components, and features cannot reach into each other's internals, so each one can be rewritten on its own.

Features in this repo:

| Feature    | Public API                                                                                                                                       | Notes                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `crossing` | `River`, `Landing`, `NextStop`, `lightBeacon`                                                                                                    | The scroll-linked courier, scenery and shared section layout.                      |
| `strip`    | `StripHomePage`, `NewDeckPage`, `EditDeckPage`, `SavedDeckPage`, `ShareDeckPage`, `IncomingDeckPage`, `DeliveryDraftProvider`, `useEditDelivery` | Ready, local deck storage, adding and editing decks, launch links and invitations. |
| `decks`    | `CardTile`, `CardRibbon`                                                                                                                         | Card artwork, as single tiles and as an eight-card ribbon.                         |
| `sharing`  | `CopyLinkButton`                                                                                                                                 | Copies a link, with a manual fallback. Knows nothing about decks.                  |
| `landing`  | `LandingPage`                                                                                                                                    | The three-stop guide at `/welcome` links into the working collection and sender.   |

### The crossing

The app shell keeps one canvas behind the router outlet. Each landing marks a
position in the journey. Native scrolling, bookmarks, focus and browser history
still work when artwork fails to load. The home page and guide follow the same
route. A saved deck starts at the bridge and carries that deck to the sender
without changing Ready. An invitation starts at the beacon.

`course.ts` maps measured section positions to the camera, the vessel's
heading and the perspective of the channel. The optional Set sail control
scrolls the same document. A screen of open water separates two stops, and the
scene glides after the scroll position over a fraction of a second, so a wheel
notch or a flick does not make it jump. A wheel, swipe, key or tap outside the boat
interrupts it. The browser owns manual scrolling, focus and history.

On a multi-stop page, each landing has a sticky stage with room for its
approach and departure. `landings.ts` measures the real card faces at rest
and moves them to and from the hold. It remeasures on a layout change or
replacement of cards. Pausing, requesting reduced motion or losing the
artwork leaves the ordinary document usable. Check keyboard navigation
in both directions with the collection expanded.

The river owns its drawing buffers, visibility listener and resize observer.
The canvas and the route measurements use the small viewport height. Opening
or closing phone browser controls leaves the horizon fixed. A size change
queues one animation frame. That frame prepares the complete background off
screen before resizing and painting the visible surface. Reflections for the
bank and ridge are prepared once per scene size. The rig, the near arch,
waterfall and lamps have their own projection and reflection. A stationary
camera reuses the background and the projected hull. No animation samples pixels
from the displayed canvas. On a phone, test slow swipes, rapid reversals, a
toolbar change, rotation and the software keyboard in the sender.

If a keyboard resizes the layout, earlier landings can shrink enough to
push the focused field above the viewport. A separate observer on the same
stable box keeps the form, or just the field on a short screen, in view.
It works independently of artwork loading and never listens to scroll.

Pausing preserves the current frame. Switching routes reuses the loaded paintings.
Switching theme or crossing a resolution breakpoint loads the relevant set.
The component tree owns the controls and the real deck state. The animation
loop runs outside React. `cueCourier` identifies just the response to show
when a deck, the collection or a draft changes. Only a successful copy or
native share calls `lightBeacon`. Neither event contains any deck data or
message text. The animation gives no assurance that anyone opened a link.

The last sender draft lives in memory so Edit and browser Back can restore the
selected deck and exact text after a preview. The return key identifies the
sender route and history entry. Only the share URL contains the cleaned note.
A reload, fresh sender or direct arrival carries no draft. As with all shared
links, anyone who has the URL can see the note, including in browser history.

Invitations use the current origin. A link from a loopback server only opens on
that device. On Vercel, `vercel.json` serves the index page for direct visits to `/play`,
`/deck/:slug`, `/deck/:slug/edit`, `/new`, `/share/:slug` and `/welcome`.

The builder at `/new` and `/deck/:slug/edit` reads a pasted Clash Royale or Royale
Pocket link (`domain/deckLink.ts`) or takes cards one at a time. A deck keeps its
slug when renamed. When Supercell adds a card, add one line to
`src/features/strip/data/catalogue.ts`; it shows initials until it has a painting.

See [the artwork guide](../art/river/README.md) to repaint the scenery and cards.

## Imports

- Across folders, always import through the `@/` alias (`@/features/decks`, `@/design-system`). `../` imports are a lint error, so every cross-folder dependency is visible in the import path and checkable.
- From outside a feature, import only its index: `@/features/decks`, never `@/features/decks/presentation/CardTile`.
- From outside the design system, import only `@/design-system`. Inside it, import the specific file to avoid cycles.

## Design tokens and the design system

`src/design-system/tokens/tokens.css` is the only place colors, type, radii, spacing names, breakpoints and easings are defined. They are Tailwind v4 `@theme` variables, so each one is both a CSS variable (`var(--color-panel)`) and a utility (`bg-panel`). Tailwind's own palette, type scale, radii, easings and breakpoints are cleared, so off-brand classes like `bg-blue-500` or `rounded-xl` do not exist. The light theme overrides the same variable names under `<html data-theme="light">`, so controls can use the same utilities. The river also selects the matching painted plates.

The reasons behind the values are in [`design/identity.md`](design/identity.md). The few values JavaScript needs are mirrored in `tokens/index.ts`, and `tokens.test.ts` fails if the two drift. `src/test/identity.test.ts` fails if a raw color appears anywhere outside the token sheet.

Build UI from the primitives in `@/design-system` (`Button`, `ButtonLink`, `buttonStyles`, `ActionButton`, `IconButton`, `Icon`, `Container`, `Crest`, `ThemeToggle`, …). Add a primitive when two features need the same piece; keep one-off layout in the feature.

## Mobile first

Every layout starts from a phone and grows:

- Breakpoints are min-width only: `sm` 480, `md` 700, `lg` 900, `xl` 1100, `2xl` 1440 (px). Unprefixed classes are the phone layout; `md:` and up add to it. Avoid `max-*:` variants except to hide something on phones.
- The mobile layer is global and lives in `design-system/styles/viewport.css`, applied once for every page: no text inflation, no sideways scrolling, no double-tap zoom delay, no iOS zoom on inputs, safe-area-aware page gutters (`px-gutter`, `page-container`, `pt-safe-top`, `pb-safe-bottom`) and the `tap-target` utility (44px minimum on touch screens), which every interactive primitive already uses. Features do not patch mobile behaviour themselves; if something is missing, add it to that layer.
- `hover:` only applies on devices that can hover (Tailwind v4 default), so taps never leave a hover state stuck. Do not write raw `:hover` rules.
- When behaviour, not just looks, depends on the screen, use `useBreakpointUp`, `useCanHover` or `useReducedMotion` from `@/design-system` instead of reading `window.innerWidth`.

## Motion

Animations use the token easings and are opt-in: `motion-safe:` utilities or feature CSS inside `@media (prefers-reduced-motion: no-preference)`. `design-system/styles/motion.css` turns everything off for visitors who ask for reduced motion. Content is visible by default and never waits for an animation.

## Routing

Routes are declared in `src/app/router.tsx`; path strings live in `src/shared/config/routes.ts` and every link uses those constants. Lazy-load later pages with `route.lazy`.

## Testing

Vitest with Testing Library on jsdom. Tests sit next to the code (`*.test.ts(x)`). Domain logic gets unit tests; components get behaviour tests through their accessible roles and names. Run everything with `npm run check` (types, lint, formatting, tests, build).
