import { type HTMLAttributes, type Ref, useRef } from 'react';

import { type RevealVariant, useReveal } from '@/design-system/motion/useReveal';

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'ul' | 'ol' | 'section' | 'article' | 'h2' | 'p';
  /** item: fades up. group: each child fades up in turn. deal: children are dealt like cards (set --i). */
  variant?: Exclude<RevealVariant, 'custom'>;
  onEnter?: () => void;
}

/**
 * Wraps content that should animate in the first time it scrolls into view.
 * For a custom entrance on your own element, call useReveal with the `custom` variant instead.
 */
export function Reveal({ as: Tag = 'div', variant = 'item', onEnter, ...props }: RevealProps) {
  const element = useRef<HTMLElement>(null);
  useReveal(element, { variant, ...(onEnter ? { onEnter } : {}) });
  // The tag varies, so the ref is typed as the common HTMLElement.
  return <Tag ref={element as Ref<never>} data-reveal={variant} {...props} />;
}
