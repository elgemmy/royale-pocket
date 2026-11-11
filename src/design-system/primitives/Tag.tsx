import { type LiHTMLAttributes } from 'react';

import { cn } from '@/shared/lib/cn';

/** A small outlined label, as a list item. Wrap tags in a <ul>. */
export function Tag({ className, ...props }: LiHTMLAttributes<HTMLLIElement>) {
  return (
    <li
      className={cn(
        'rounded-full border border-line px-2.75 py-1 text-small/tight font-medium text-ink-muted',
        className,
      )}
      {...props}
    />
  );
}
