import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonStyles, Container } from '@/design-system';
import { routes } from '@/shared/config/routes';

/** A dead end explained, with the way back to the strip. */
export function StripMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container className="flex min-h-[70svh] flex-col items-start justify-center gap-5 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-20">
      <title>{`${title} · Royale Pocket`}</title>
      <h1 className="max-w-title text-title">{title}</h1>
      <p className="max-w-lead text-lead text-ink-soft">{children}</p>
      <Link to={routes.home} className={buttonStyles({ variant: 'primary', size: 'lg' })}>
        Go to your Ready deck
      </Link>
    </Container>
  );
}
