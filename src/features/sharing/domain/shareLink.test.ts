import { describe, expect, it } from 'vitest';

import { buildDeckShareUrl, displayUrl } from './shareLink';

describe('buildDeckShareUrl', () => {
  it('puts the slug under /d/', () => {
    expect(buildDeckShareUrl('https://royalepocket.app', '2-6-hog-cycle')).toBe(
      'https://royalepocket.app/d/2-6-hog-cycle',
    );
  });

  it('ignores a trailing slash on the origin', () => {
    expect(buildDeckShareUrl('https://royalepocket.app/', '2-6-hog-cycle')).toBe(
      'https://royalepocket.app/d/2-6-hog-cycle',
    );
  });

  it('encodes the slug', () => {
    expect(buildDeckShareUrl('https://royalepocket.app', 'hog cycle/2?')).toBe(
      'https://royalepocket.app/d/hog%20cycle%2F2%3F',
    );
  });
});

describe('displayUrl', () => {
  it('drops the protocol', () => {
    expect(displayUrl('https://royalepocket.app/d/2-6-hog-cycle')).toBe('royalepocket.app/d/2-6-hog-cycle');
    expect(displayUrl('http://localhost:5173/d/x')).toBe('localhost:5173/d/x');
  });

  it('drops a trailing slash', () => {
    expect(displayUrl('https://royalepocket.app/')).toBe('royalepocket.app');
  });

  it('leaves a bare address alone', () => {
    expect(displayUrl('royalepocket.app/d/2-6-hog-cycle')).toBe('royalepocket.app/d/2-6-hog-cycle');
  });
});
