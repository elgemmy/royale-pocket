import { type HTMLAttributes } from 'react';

import { cn } from '@/shared/lib/cn';

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'header' | 'footer' | 'nav' | 'section';
}

/** Centers content at page width with the responsive, safe-area-aware gutter. */
export function Container({ as: Tag = 'div', className, ...props }: ContainerProps) {
  return <Tag className={cn('page-container', className)} {...props} />;
}
