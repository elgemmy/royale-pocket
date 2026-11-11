import { type SVGProps } from 'react';

import { type IconName, iconPaths } from '@/design-system/icons/icons';
import { cn } from '@/shared/lib/cn';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  name: IconName;
  /** Only for icons that carry meaning on their own. Decorative icons (the default) are hidden from screen readers. */
  label?: string;
}

/** A Lucide icon. 16px by default; size it with size-* utilities. It takes the current text color. */
export function Icon({ name, label, className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      className={cn('size-4 flex-none', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {iconPaths[name]}
    </svg>
  );
}
