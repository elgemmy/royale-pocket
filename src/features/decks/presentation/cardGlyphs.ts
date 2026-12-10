import { type IconName } from '@/design-system';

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
  archers: 'users',
  goblins: 'users',
  zap: 'zap',
  tesla: 'castle',
};

export function cardGlyph(cardId: string): IconName {
  return glyphs[cardId] ?? 'sparkles';
}
