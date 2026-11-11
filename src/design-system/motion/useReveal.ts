import { type RefObject, useLayoutEffect, useRef } from 'react';

import { prefersReducedMotion } from '@/design-system/responsive';

export type RevealVariant = 'item' | 'group' | 'deal' | 'custom';

/*
  Below this share of the screen height an element counts as "below the fold" on load. Anything above
  it is shown as is, so a reload halfway down the page does not replay the reveals.
*/
const FOLD = 0.92;

/**
 * Hides an element that starts below the fold and reveals it when it scrolls into view, by setting
 * data-revealed on it. The look of each variant is in styles/motion.css; `custom` leaves it to the caller.
 * Without IntersectionObserver or with reduced motion, nothing is hidden.
 */
export function useReveal<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { variant, onEnter }: { variant: RevealVariant; onEnter?: () => void },
) {
  const enter = useRef(onEnter);
  useLayoutEffect(() => {
    enter.current = onEnter;
  });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (variant === 'group') {
      Array.from(element.children).forEach((child, index) => {
        if (child instanceof HTMLElement) child.style.setProperty('--i', String(index));
      });
    }

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) return;
    if (element.getBoundingClientRect().top < window.innerHeight * FOLD) return;

    element.dataset.revealed = 'false';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.revealed = 'true';
        observer.disconnect();
        enter.current?.();
      },
      // The huge top margin counts everything above the screen as seen, so jumping to a later section
      // never leaves the ones above it hidden.
      { threshold: 0, rootMargin: '100000px 0px -12% 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.revealed;
    };
  }, [ref, variant]);
}
