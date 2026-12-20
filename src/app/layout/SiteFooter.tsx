import { Link } from 'react-router';

import { routes } from '@/shared/config/routes';
import { Container } from '@/design-system';

/*
  The fan-content notice is required by Supercell's Fan Content Policy on every page that uses their
  game's names or imagery, which is why it lives in the shared footer rather than in a page.
*/
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-page pt-8 pb-[calc(3rem+var(--spacing-safe-bottom))] text-small text-ink-muted">
      <Container className="flex flex-wrap justify-between gap-x-12 gap-y-4">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <p>© {new Date().getFullYear()} Royale Pocket</p>
          <Link
            className="inline-flex tap-target items-center text-ink-soft hover:text-accent"
            to={routes.welcome}
          >
            About
          </Link>
        </div>
        <p className="max-w-copy md:text-right">
          This material is unofficial and is not endorsed by Supercell. For more information see Supercell’s
          Fan Content Policy:{' '}
          <a
            href="https://www.supercell.com/fan-content-policy"
            className="inline-flex tap-target max-w-full items-center wrap-anywhere underline underline-offset-2 transition-colors hover:text-ink"
          >
            www.supercell.com/fan-content-policy
          </a>
          .
        </p>
      </Container>
    </footer>
  );
}
