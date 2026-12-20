# Docs

Reference material for Royale Pocket. Code is the source of truth for values; these docs explain the intent behind them.

| Path                                       | What it is                                                                                                                                                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`design/identity.md`](design/identity.md) | The courier, moonlit and morning palettes, typography, shapes and motion.                                                                                                                                                             |
| [`art/river/`](../art/river/README.md)     | Drawings, coordinate system and rendering instructions for the Royal Crossing.                                                                                                                                                        |
| [`design/exports/`](design/exports)        | PNG snapshots of the approved boards, for quick viewing without Pencil.                                                                                                                                                               |
| [`design/pencil/`](design/pencil)          | The images the Pencil (pen.dev) design references. The `.pen` source itself is not committed because it carries an account-linked token; keep a local copy at `design/pencil/royale-pocket.pen` (git-ignored) or open it from Pencil. |
| [`prototype/`](prototype)                  | The plain HTML, CSS and JS prototype the app was ported from. Kept as a behaviour reference for the landing page and Kip's animation; not built or served by the app.                                                                 |
| [`architecture.md`](architecture.md)       | How the frontend is organised: layers, feature boundaries, tokens and mobile-first rules.                                                                                                                                             |

## Original Kip boards

| Board                                        | File                                      |
| -------------------------------------------- | ----------------------------------------- |
| Landing, dark (default)                      | `design/exports/landing-dark.png`         |
| Landing, light                               | `design/exports/landing-light.png`        |
| Kip, flat vector style and swatches          | `design/exports/kip-flat-style.png`       |
| Palette combinations (Violet & Gold applied) | `design/exports/palette-combinations.png` |

These boards document the original identity. For that design, update the local Pencil file first and re-export the affected boards here. The Royal Crossing uses the separate art sources linked above.
