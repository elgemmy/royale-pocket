import { type ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/lib/cn';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: an icon-only button needs a name for screen readers. */
  'aria-label': string;
}

/** A round, borderless button holding a single icon. */
export function IconButton({ className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'grid size-10 tap-target place-items-center rounded-full transition-[background-color,scale] duration-200 ease-out hover:bg-ink/9 active:scale-92',
        className,
      )}
      {...props}
    />
  );
}
