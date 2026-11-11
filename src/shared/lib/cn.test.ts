import { describe, expect, it } from 'vitest';

import { cn } from '@/shared/lib/cn';

describe('cn', () => {
  it('keeps a custom text size next to a text color', () => {
    expect(cn('text-label', 'text-ink-muted')).toBe('text-label text-ink-muted');
  });

  it('lets a later size override an earlier one', () => {
    expect(cn('text-label', 'text-heading')).toBe('text-heading');
  });

  it('drops falsy values', () => {
    expect(cn('px-4', false, undefined, 'py-2')).toBe('px-4 py-2');
  });
});
