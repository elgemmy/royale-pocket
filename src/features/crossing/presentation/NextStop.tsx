import type { ReactNode } from 'react';

import { Icon } from '@/design-system';

/** A normal anchor keeps the next stretch reachable without a pointer or a wheel. */
export function NextStop({ target, children }: { target: string; children: ReactNode }) {
  return (
    <a
      href={'#' + target}
      className="group inline-flex tap-target min-h-11 items-center gap-3 text-label font-medium text-ink-soft hover:text-accent"
    >
      <span className="relative grid size-8 place-items-center rounded-full border border-outline text-accent">
        <Icon
          name="arrow-down"
          className="size-4 transition-transform group-hover:motion-safe:translate-y-0.5"
        />
      </span>
      {children}
    </a>
  );
}
