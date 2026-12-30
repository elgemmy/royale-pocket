import { type IconName } from '@/design-system';
import { type Rarity } from '@/shared/lib/cards';

/* The icon on each card tile. Art is a presentation choice, so it lives here rather than on the Card. */
const glyphs: Partial<Record<string, IconName>> = {
  'hog-rider': 'hammer',
  musketeer: 'crosshair',
  'ice-golem': 'snowflake',
  'ice-spirit': 'sparkles',
  skeletons: 'skull',
  cannon: 'castle',
  fireball: 'flame',
  'the-log': 'trees',
  knight: 'shield',
  valkyrie: 'hammer',
  archers: 'users',
  goblins: 'users',
  zap: 'zap',
  tesla: 'castle',
};

/** The icon behind a painting while it loads or if it fails. Cards without a painting have none. */
export function cardGlyph(cardId: string): IconName | undefined {
  return Object.hasOwn(glyphs, cardId) ? glyphs[cardId] : undefined;
}

/** Only cards with a matching painting get a local image URL. */
export function illustration(id: string): string | undefined {
  return Object.hasOwn(glyphs, id) ? '/river/cards/' + id + '.webp' : undefined;
}

/** Two letters that tell cards without a painting apart: 'MK' for Mega Knight, 'Gi' for Giant. */
export function cardInitials(name: string): string {
  const [first = '', second] = name.replaceAll('.', '').split(/[\s-]+/);
  return second ? first.charAt(0) + second.charAt(0) : first.charAt(0) + first.charAt(1).toLowerCase();
}

export const rarityStyles: Record<Rarity, string> = {
  common: 'bg-tile-common text-glyph-common',
  rare: 'bg-tile-rare text-glyph-rare',
  epic: 'bg-tile-epic text-glyph-epic',
  legendary: 'bg-tile-legendary text-glyph-legendary',
  champion: 'bg-tile-champion text-glyph-champion',
};
