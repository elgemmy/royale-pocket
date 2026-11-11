import { describe, expect, it } from 'vitest';

import { DEFAULT_SHARE_ORIGIN, resolveShareOrigin } from './config';

describe('resolveShareOrigin', () => {
  it('uses a configured origin', () => {
    expect(resolveShareOrigin('http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('falls back to the public site when nothing usable is set', () => {
    expect(DEFAULT_SHARE_ORIGIN).toBe('https://royalepocket.app');
    expect(resolveShareOrigin(undefined)).toBe(DEFAULT_SHARE_ORIGIN);
    expect(resolveShareOrigin('')).toBe(DEFAULT_SHARE_ORIGIN);
    expect(resolveShareOrigin('  ')).toBe(DEFAULT_SHARE_ORIGIN);
    expect(resolveShareOrigin(true)).toBe(DEFAULT_SHARE_ORIGIN);
  });
});
