# Royale Pocket visual identity

Royale Pocket lets Clash Royale players save, tag and share their decks, and open any of them in the game with one tap. The identity is calm and spacious, with one friendly character doing the heavy lifting.

The values below are mirrored in code at `src/design-system/tokens/`. If they disagree, the code wins and this file is out of date.

## Principles

- **Calm, not loud.** One headline, one primary action and lots of space per section. No badges, no uppercase kicker labels and no decorative gradients beyond Kip's glow.
- **One accent, taken from Kip.** The accent is the gold of Kip's crown, so the page and the mascot read as one brand. It is used sparingly: the glow behind Kip, focus rings and small highlights. Primary buttons stay neutral.
- **Graphite pages.** Neutral warm-grey surfaces let Kip carry all the colour.
- **Dark first.** Dark is the default theme; light is a full equal, not an afterthought.
- **Mobile first.** Every layout starts from a phone and grows. See `../architecture.md`.

## Palette (graphite)

Token names are the ones used in code: each is a CSS variable (`--color-panel`) and a Tailwind utility (`bg-panel`, `text-panel`, `border-panel`). The Pencil file uses older `p-*` names for the same values (`p-bg` is `page`, `p-text` is `ink`, `p-soft` is `ink-soft`, `p-muted` is `ink-muted`, `p-cta-text` is `on-cta`).

| Token            | Dark                  | Light                 | Use                                                        |
| ---------------- | --------------------- | --------------------- | ---------------------------------------------------------- |
| `page`           | `#141416`             | `#F6F5F2`             | Page background                                            |
| `panel`          | `#1D1D20`             | `#FFFFFF`             | Raised surfaces: deck ticket, link field                   |
| `line`           | `#303035`             | `#E4E2DD`             | Hairlines and borders                                      |
| `ink`            | `#F5F4F2`             | `#18181B`             | Primary text                                               |
| `ink-soft`       | `#CFCFD4`             | `#3F3F46`             | Lead paragraphs                                            |
| `ink-muted`      | `#A3A3AB`             | `#66666E`             | Secondary text                                             |
| `cta` / `on-cta` | `#F5F4F2` / `#141416` | `#18181B` / `#FFFFFF` | Primary button                                             |
| `accent`         | `#FBCE40`             | `#8F5E00`             | Focus rings, highlights. Light value passes 4.5:1 as text. |
| `outline`        | `#F5F4F2` at 35%      | `#18181B` at 35%      | Outline buttons                                            |
| `elixir`         | `#C58BF2`             | `#9A4FD0`             | Elixir cost and icon                                       |
| `glow`           | `#FBCE40` at 19%      | `#FBCE40` at 32%      | Radial glow behind Kip                                     |
| `shadow`         | black at 55%          | `#18181B` at 18%      | Contact shadow under Kip                                   |
| `hill`           | `#1C1A26`             | `#ECE8F7`             | Hero floor                                                 |
| `star`           | `#F5F4F2` at 70%      | `#8F77EE` at 50%      | Hero stars                                                 |

Card tiles by rarity (`tile-common`/`glyph-common`, `tile-rare`/`glyph-rare`, `tile-legendary`/`glyph-legendary`): tile `#2C2C31` / `#43362B` / `#283A35` with glyph `#B4B4BD` / `#F2B36B` / `#7FD6B4` on dark; tile `#EFEEEC` / `#FCEDDE` / `#DFF6ED` with glyph `#5E5E68` / `#9A5A16` / `#1F7A58` on light.

## Kip

Kip is a small lilac king in a violet coat with a gold crown. He is a flat vector drawing: one fill and one darker shade per part, a short white highlight, an even outline, and black oval eyes with white glints.

| Part (token `kip-*`) | Fill                        | Shade                    |
| -------------------- | --------------------------- | ------------------------ |
| Skin                 | `#B9A3FF`                   | `#8F77EE`                |
| Coat                 | `#6A3FD1`                   | `#4B2A9E`                |
| Collar tint          | `#EEE8FF`                   |                          |
| Crown                | `#FBCE40`                   | `#F89D08`                |
| Blush                | `#FB9BAF`                   |                          |
| Eyes                 | `#0B0C10` with white glints |                          |
| Outline              | white on dark pages         | `#18181B` on light pages |

Why these colours: the body is one purple family, so the gold crown stands out and becomes the brand mark. Purple and gold read as royalty at a glance. The crown must stay gold, so Kip never gets a yellow, lime or peach skin.

Poses: **greeting** (hero, lifting his crown) and **champion** (share section, holding a card up, crown floating). The app icon is his head on a graphite tile.

## Typography

| Role                 | Family | Weight     | Notes                                                                        |
| -------------------- | ------ | ---------- | ---------------------------------------------------------------------------- |
| Display and headings | Lexend | 500        | Tight tracking (-0.03em display, -0.024em section titles), balanced wrapping |
| Body and UI          | Inter  | 400 to 700 | 16px base, 1.5 line height                                                   |

Both fonts are self-hosted variable WOFF2 files (OFL), in `public/fonts/`. Type sizes are tokens too: `text-display`, `text-title`, `text-heading`, `text-subheading`, `text-lead`, `text-body-lg`, `text-action`, `text-body`, `text-label`, `text-small`, `text-micro`, each with its line height and tracking built in.

## Shape

- Buttons, tags, link fields: fully rounded pills.
- Large panels: 32px radius on wide screens, 24px on phones.
- Card tiles: 14px radius.
- Radius tokens: `rounded-icon` 10px, `rounded-tile` 14px, `rounded-badge` 21px, `rounded-card` 24px, `rounded-panel` 32px, `rounded-full` for pills.
- Borders are 1px hairlines in `line`; shadows are rare and soft.

## Motion

- Two easings: `ease-out` `cubic-bezier(0.2, 0.7, 0.2, 1)` for most movement, and `ease-spring` `cubic-bezier(0.34, 1.56, 0.64, 1)` for playful settles.
- Content rises in on arrival and on scroll, a little at a time.
- Kip floats, blinks, follows the pointer with his eyes, leans with scroll, hops when tapped, and plays a short gesture on his own every few seconds while he is on screen.
- With reduced motion requested, everything appears at once and nothing moves.

## Legal

Every page footer carries Supercell's fan content notice: "This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy."
