# Docs

Reference material for Royale Pocket. Code is the source of truth for values; these docs explain the intent behind them.

| Path                                       | What it is                                                                                                                                                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`design/identity.md`](design/identity.md) | The visual identity: palette, type, shape, motion and Kip, with the reasons behind each choice.                                                                                                                                       |
| [`design/exports/`](design/exports)        | PNG snapshots of the approved boards, for quick viewing without Pencil.                                                                                                                                                               |
| [`design/pencil/`](design/pencil)          | The images the Pencil (pen.dev) design references. The `.pen` source itself is not committed because it carries an account-linked token; keep a local copy at `design/pencil/royale-pocket.pen` (git-ignored) or open it from Pencil. |
| [`prototype/`](prototype)                  | The plain HTML, CSS and JS prototype the app was ported from. Kept as a behaviour reference for the landing page and Kip's animation; not built or served by the app.                                                                 |
| [`architecture.md`](architecture.md)       | How the frontend is organised: layers, feature boundaries, tokens and mobile-first rules.                                                                                                                                             |

## Approved boards

| Board                                        | File                                      |
| -------------------------------------------- | ----------------------------------------- |
| Landing, dark (default)                      | `design/exports/landing-dark.png`         |
| Landing, light                               | `design/exports/landing-light.png`        |
| Kip, flat vector style and swatches          | `design/exports/kip-flat-style.png`       |
| Palette combinations (Violet & Gold applied) | `design/exports/palette-combinations.png` |

When the design changes, update the Pencil file first, re-export the affected boards here, then change the tokens in code.
