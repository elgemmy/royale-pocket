import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { cardGlyph, illustration } from './cardGlyphs';
import { CardPainting } from './CardPainting';

const paintings = import.meta.glob('/public/river/cards/*.webp', { query: '?url' });

describe('card paintings', () => {
  it('resolves every painting to its local card and never uses an arbitrary path', () => {
    const paths = Object.keys(paintings);
    expect(paths).toHaveLength(14);
    for (const path of paths) {
      const id = path.slice('/public/river/cards/'.length, -'.webp'.length);
      expect('/public' + (illustration(id) ?? '')).toEqual(path);
    }
    for (const id of ['constructor', '__proto__', 'toString', 'other', '/example']) {
      expect(illustration(id)).toBeUndefined();
      expect(cardGlyph(id)).toBe('sparkles');
    }
  });

  it('keeps a glyph and hides a failed illustration, including in a ribbon', () => {
    const { container, rerender } = render(<CardPainting id="hog-rider" />);
    const art = container.querySelector('img');
    if (!art) throw new Error('Expected the Hog Rider painting');
    fireEvent.error(art);
    expect(art).not.toBeVisible();
    expect(container.querySelector('svg')).toBeVisible();

    rerender(<CardPainting id="zap" small />);
    expect(container.querySelector('img')).toBeVisible();
    rerender(<CardPainting id="other" small />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).toBeVisible();
  });
});
