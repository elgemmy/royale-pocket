import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { media, useBreakpointUp } from '@/design-system/responsive';

type Listener = () => void;

function mockMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      addEventListener: (_: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
    })),
  );
  return (next: boolean) => {
    matches = next;
    listeners.forEach((listener) => {
      listener();
    });
  };
}

describe('responsive layer', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds min-width queries from the breakpoint tokens', () => {
    expect(media.up('md')).toBe('(min-width: 43.75rem)');
  });

  it('follows the media query as the viewport changes', () => {
    const resize = mockMatchMedia(false);
    const { result } = renderHook(() => useBreakpointUp('lg'));
    expect(result.current).toBe(false);
    act(() => {
      resize(true);
    });
    expect(result.current).toBe(true);
  });
});
