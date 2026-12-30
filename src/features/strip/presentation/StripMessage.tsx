import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonStyles } from '@/design-system';
import { Landing } from '@/features/crossing';
import { routes } from '@/shared/config/routes';

/** A dead end explained, with the way back to the strip. */
export function StripMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Landing>
      <title>{`${title} · Royale Pocket`}</title>
      <h1 className="max-w-title text-title">{title}</h1>
      <p className="max-w-lead text-lead text-ink-soft">{children}</p>
      <Link
        to={routes.home}
        className={buttonStyles({ variant: 'primary', size: 'lg', className: 'self-start' })}
      >
        Go to your Ready deck
      </Link>
    </Landing>
  );
}
