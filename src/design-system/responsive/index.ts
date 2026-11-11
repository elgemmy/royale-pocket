import { type Breakpoint, breakpoints } from '@/design-system/tokens';

import { useMediaQuery } from './useMediaQuery';

export { useMediaQuery };

/** Media queries matching the CSS breakpoints, for code that has to branch on the layout. */
export const media = {
  up: (breakpoint: Breakpoint) => `(min-width: ${breakpoints[breakpoint] / 16}rem)`,
  reducedMotion: '(prefers-reduced-motion: reduce)',
  canHover: '(hover: hover) and (pointer: fine)',
  coarsePointer: '(pointer: coarse)',
} as const;

/** True from the given breakpoint up. Below `md` is the phone layout. */
export function useBreakpointUp(breakpoint: Breakpoint) {
  return useMediaQuery(media.up(breakpoint));
}

export function useReducedMotion() {
  return useMediaQuery(media.reducedMotion);
}

/** True on devices with a real hover (a mouse or trackpad), false on touch screens. */
export function useCanHover() {
  return useMediaQuery(media.canHover);
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(media.reducedMotion).matches;
}
