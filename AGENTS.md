# AGENTS.md

Guidance for anyone, human or agent, changing this repository. Read [`docs/architecture.md`](docs/architecture.md) and [`docs/design/identity.md`](docs/design/identity.md) before larger changes.

## Commands

```sh
npm install          # Node >= 22.12 (see .nvmrc)
npm run dev          # http://localhost:5173
npm run check        # typecheck + lint + format check + tests + build. Must pass before every commit.
npm test             # tests only
npm run format       # Prettier (also sorts Tailwind classes)
```

## Rules that keep the identity intact

- Style only with the design tokens: Tailwind utilities generated from `src/design-system/tokens/tokens.css` (`bg-panel`, `text-ink-muted`, `rounded-card`, `ease-spring`, …) or `var(--color-…)` in CSS. Never write raw hex, rgb or hsl colors in components; a test fails if you do. Arbitrary values (`w-[…]`) are for layout geometry only.
- Need a new color, size or easing? Add a token to `tokens.css` (both themes for colors), mirror it in `docs/design/identity.md`, and only then use it.
- Build from the primitives in `@/design-system` instead of styling raw buttons and links. Icons come from the Lucide registry in `src/design-system/icons/icons.tsx`; add new ones there.
- Lexend 500 for headings, Inter for text. Pills for buttons and tags. One primary action per section.
- Every animation respects reduced motion (`motion-safe:` or the global rules in `design-system/styles/motion.css`).

## Rules that keep the architecture intact

- Put code in a feature (`src/features/<name>/`) split into `domain`, `data`, `application`, `presentation`, with `index.ts` as its only public entry. ESLint enforces who may import whom; do not disable the boundaries rule to make an import work, move the code instead.
- Import across folders with `@/…`; `../` imports are rejected.
- Domain code is plain TypeScript: no React, DOM or network.
- Component files export only components. Put hooks, types and constants in `.ts` files.
- Routes come from `src/shared/config/routes.ts`; never hard-code a path.

## Mobile first

- Write the phone layout first with unprefixed classes, then add `md:`/`lg:` for larger screens.
- Phone behaviour (tap targets, safe areas, no sideways scroll, no input zoom) is handled globally in `src/design-system/styles/viewport.css`. Fix gaps there, not per component.
- Check every UI change at 360px wide as well as desktop, in both themes.

## Security

- No secrets in the repo, ever. Local values go in `.env.local` (git-ignored); document new variables in `.env.example`.
- Every `VITE_*` variable ships in the public bundle. Anything secret belongs on a server, not in the frontend.
- Pencil `.pen` files carry an account-linked token and are git-ignored everywhere; commit their PNG exports instead.
- `dangerouslySetInnerHTML` is only for bundled, trusted assets (Kip's SVG art). Never pass user or network data to it.
- CI runs a gitleaks scan over the full history on every push and pull request, and `npm audit` on production dependencies.
- Pin GitHub Actions to commit SHAs. Dependency versions are exact; `overrides` in package.json patches a vulnerable transitive package until upstream catches up.

## Commits

- Small, focused commits. The message says why the change is needed; the diff already shows what changed.
- `npm run check` passes before each commit.
- Never commit `.pen` files or `.env` files; both are git-ignored.
