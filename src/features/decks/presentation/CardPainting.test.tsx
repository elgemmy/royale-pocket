import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { cardGlyph, cardInitials, illustration } from './cardGlyphs';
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
      expect(cardGlyph(id)).toBeUndefined();
    }
  });

  it('keeps a glyph and hides a failed illustration, including in a ribbon', () => {
    const { container, rerender } = render(<CardPainting card={{ id: 'hog-rider', name: 'Hog Rider' }} />);
    const art = container.querySelector('img');
    if (!art) throw new Error('Expected the Hog Rider painting');
    fireEvent.error(art);
    expect(art).not.toBeVisible();
    expect(container.querySelector('svg')).toBeVisible();

    rerender(<CardPainting card={{ id: 'zap', name: 'Zap' }} small />);
    expect(container.querySelector('img')).toBeVisible();
    rerender(<CardPainting card={{ id: 'mega-knight', name: 'Mega Knight' }} small />);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('MK');
  });

  it.each([
    ['Giant', 'Gi'],
    ['P.E.K.K.A', 'Pe'],
    ['Mini P.E.K.K.A', 'MP'],
    ['X-Bow', 'XB'],
  ])('shortens %s to %s', (name, initials) => {
    expect(cardInitials(name)).toBe(initials);
  });
});
