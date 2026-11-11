import { type HTMLAttributes } from 'react';

import { cn } from '@/shared/lib/cn';

export interface SectionTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3';
  align?: 'center' | 'start';
}

/** The large heading that opens a page section. */
export function SectionTitle({ as: Tag = 'h2', align = 'center', className, ...props }: SectionTitleProps) {
  return (
    <Tag
      className={cn('max-w-title text-title', align === 'center' ? 'text-center' : 'text-left', className)}
      {...props}
    />
  );
}
