import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonStyles, Container } from '@/design-system';
import { routes } from '@/shared/config/routes';

interface PageMessageProps {
  title: string;
  children: ReactNode;
}

/** A centered, single-message page: not found, errors, sections that are not built yet. */
export function PageMessage({ title, children }: PageMessageProps) {
  return (
    <Container className="flex min-h-[80svh] flex-col items-center justify-center gap-6 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-20 text-center">
      <title>{`${title} · Royale Pocket`}</title>
      <img
        src="/kip-icon.webp"
        width={84}
        height={84}
        alt=""
        className="size-21 rounded-badge ring-1 ring-line"
      />
      <h1 className="max-w-title text-title">{title}</h1>
      <p className="max-w-lead text-lead text-ink-soft">{children}</p>
      <Link to={routes.home} className={buttonStyles({ variant: 'primary', size: 'lg' })}>
        Back to the home page
      </Link>
    </Container>
  );
}
