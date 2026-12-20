# Royale Pocket visual identity

Royale Pocket lets Clash Royale players save and share their decks, and open any of them in the game with one tap. The same boat follows the player from choosing a deck to sharing it.

The values below are mirrored in code at `src/design-system/tokens/`. If they disagree, the code wins and this file is out of date.

## The Royal Crossing

The new courier is a little crown-sailed boat with eight cards lashed to its deck.
It travels between the castle harbour, the clock bridge and the beacon island. The
wordmark carries the same crown and keel. The journey is also navigation. The
harbour holds the Ready deck, the bridge holds the collection and the lighthouse
is where a friend can receive the link. Play stays within a thumb's reach.

- Keep one clear action at each landing. Use the existing controls and spacing.
- End on the same river. The footer chart shows the three landmarks in order,
  each with a text link to its stop. Keep the notice and About link together.
- Build the silhouette from moonlight, paper and lamplight. Keep labels and
  controls over quiet ink or daylit paper. Both themes support the same journey.
- Use the artwork for geography. Do not rely on it for the meaning of a link.
- Navigation height is 5.25rem, dropping to 4rem below 40rem of height and 3.5rem below 26rem.

## Palette

| Token             | Moonrise    | Morning     |
| ----------------- | ----------- | ----------- |
| `page`            | `#070E17`   | `#F6F5F2`   |
| `panel`           | `#101E2D`   | `#FFFCF6`   |
| `line`            | `#304256`   | `#CED7DB`   |
| `ink`             | `#F6F5F0`   | `#102438`   |
| `ink-soft`        | `#D4DFE8`   | `#203E52`   |
| `ink-muted`       | `#ABBCCE`   | `#42596D`   |
| `cta`             | `#FFDA9D`   | `#183449`   |
| `on-cta`          | `#111A25`   | `#FFF9EE`   |
| `accent`          | `#FFCF84`   | `#875309`   |
| `outline`         | `#B2CADE5E` | `#1B364464` |
| `elixir`          | `#D6BCFF`   | `#7542A3`   |
| `tile-common`     | `#1B3044`   | `#EFEEEC`   |
| `tile-rare`       | `#3C2B21`   | `#FCEDDE`   |
| `tile-legendary`  | `#153B3E`   | `#DFF6ED`   |
| `glyph-common`    | `#C9E6FF`   | `#5E5E68`   |
| `glyph-rare`      | `#FFCF87`   | `#9A5A16`   |
| `glyph-legendary` | `#94EBD0`   | `#1F7A58`   |
| `moon-halo`       | `#CBE6FF`   | `#FFE0A2`   |
| `mist`            | `#728FAA`   | `#F6E5CB`   |
| `water`           | `#081B31`   | `#345974`   |
| `sheen`           | `#89BEDD`   | `#F8EACA`   |
| `wake`            | `#A6D9FD`   | `#FFE7BF`   |
| `fire`            | `#FFB950`   | `#FFE290`   |
| `rigging`         | `#0C1622`   | `#172F42`   |
| `brass`           | `#BB8548`   | `#926436`   |
| `ensign`          | `#A13424`   | `#B83E28`   |
| `card-veil`       | `#08121C`   | `#F9F8EF`   |

The scenery uses separate painted plates for the bright and dark skies, mountains
and towns. Water, the lantern, glints, edge fades and the moon halo sample the
active tokens. The canvas contains no text, targets or required instructions.

## Previous mascot

Kip's rig, artwork and original palette stay in the repository as a separate
feature. The new crossing has no dependency on the rig. The archived design
boards show the earlier landing page.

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

Poses: **greeting** (hero, lifting his crown) and **champion** (share section, holding a card up, crown floating). The former app icon was his head on a graphite tile. The current icon carries the crown and two waves.

## Typography

| Role                 | Family | Weight     | Notes                                                                        |
| -------------------- | ------ | ---------- | ---------------------------------------------------------------------------- |
| Display and headings | Lexend | 500        | Tight tracking (-0.03em display, -0.024em section titles), balanced wrapping |
| Body and UI          | Inter  | 400 to 700 | 16px base, 1.5 line height                                                   |

Both fonts are self-hosted variable WOFF2 files (OFL), in `public/fonts/`. Type sizes are tokens too: `text-display`, `text-title`, `text-heading`, `text-subheading`, `text-lead`, `text-body-lg`, `text-action`, `text-body`, `text-label`, `text-small`, `text-micro`, each with its line height and tracking built in.

## Shape

- Buttons and tags use fully rounded pills. Fields use tile corners.
- Large panels: 32px radius on wide screens, 24px on phones.
- Card tiles: 14px radius.
- Radius tokens: `rounded-icon` 10px, `rounded-tile` 14px, `rounded-badge` 21px, `rounded-card` 24px, `rounded-panel` 32px, `rounded-full` for pills.
- Borders are 1px hairlines in `line`; shadows are rare and soft.

## Motion

The camera settles beside the courier at each stop and turns behind it on
the bends. Native scrolling in either direction retraces the same route.
The deck folds into the hold as the ship leaves the castle. The bridge
clocks pick out the recent decks in order. At the lighthouse, the lantern
finds the mast and the cards open into the sender. A tall collection holds
the ship beside the bridge while the player reads.

Set sail and Sail on take one leg at a time. Tapping the boat again stops it.
Keep Play and Share immediately available on arrival. Keyboard focus uncovers
its own group immediately. Check Tab and Shift+Tab through an expanded collection
and the sender with a phone viewport. Focus rings should clear the bottom actions.
Back and Edit go directly to the point where the player left.

The courier is visible even while the scenery loads. A
successful copy or share sends a spark to the lighthouse. Reduced motion uses a
still view of each place without idle bobbing or parallax. Keep content readable
even if the scenery cannot load. Use ease-out for controls and ease-spring for
the hand of cards.

## Legal

Every page footer carries the fan content notice. “This material is unofficial
and is not endorsed by Supercell. For more information see
[Supercell’s Fan Content Policy](https://www.supercell.com/fan-content-policy).”
Keep the policy name linked directly to Supercell.
