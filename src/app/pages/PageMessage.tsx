import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonStyles, Crest } from '@/design-system';
import { Landing } from '@/features/crossing';
import { routes } from '@/shared/config/routes';

interface PageMessageProps {
  title: string;
  children: ReactNode;
}

/** A single-message page: not found, errors, sections that are not built yet. */
export function PageMessage({ title, children }: PageMessageProps) {
  return (
    <Landing>
      <title>{`${title} · Royale Pocket`}</title>
      <Crest className="size-16 text-accent" />
      <h1 className="max-w-title text-title">{title}</h1>
      <p className="max-w-lead text-lead text-ink-soft">{children}</p>
      <Link
        to={routes.home}
        className={buttonStyles({ variant: 'primary', size: 'lg', className: 'self-start' })}
      >
        Back to the home page
      </Link>
    </Landing>
  );
}
