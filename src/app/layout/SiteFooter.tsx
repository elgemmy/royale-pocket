import { Link, useLocation } from 'react-router';

import { Landmark, Passage } from '@/app/layout/Passage';
import { Container, Crest, Icon } from '@/design-system';
import { anchors, routes } from '@/shared/config/routes';

const stopStyle =
  'group flex tap-target flex-col items-center gap-1 rounded-tile pb-2 text-small font-medium text-ink-soft transition-colors hover:text-accent focus-visible:text-accent active:text-accent';

const stops = [
  { id: anchors.ready, label: 'Ready', place: 'castle' },
  { id: anchors.decks, label: 'My decks', place: 'bridge' },
  { id: anchors.send, label: 'Send a deck', place: 'light' },
] as const;

/** Keep the return journey available from a friend's deck as well as the lighthouse. */
export function SiteFooter() {
  const { pathname } = useLocation();

  return (
    <footer className="site-footer relative bg-page pt-5 pb-[calc(1.75rem+var(--spacing-safe-bottom))] lg:pt-8">
      <Container className="flex flex-col items-center justify-between gap-4 lg:flex-row-reverse lg:gap-10">
        <nav aria-label="River stops" className="relative grid w-full max-w-[27rem] grid-cols-3">
          <Passage />
          {stops.map(({ id, label, place }) => {
            const stop = (
              <>
                <Landmark place={place} />
                {label}
              </>
            );
            return pathname === routes.home ? (
              <a key={id} href={'#' + id} className={stopStyle}>
                {stop}
              </a>
            ) : (
              <Link key={id} to={routes.home + '#' + id} className={stopStyle}>
                {stop}
              </Link>
            );
          })}
        </nav>

        <div className="max-w-lead text-center lg:text-left">
          <Link
            className="group inline-flex tap-target items-center gap-2 font-heading text-label font-medium text-ink-soft hover:text-accent"
            to={routes.welcome}
          >
            <Crest className="size-5 text-accent" />
            About Royale Pocket
            <Icon
              name="arrow-right"
              className="size-4 transition-transform group-hover:motion-safe:translate-x-1"
            />
          </Link>
          {/* Supercell's fan content notice belongs on every page, including direct links. */}
          <p className="mt-1 text-micro leading-relaxed text-balance text-ink-muted lg:mt-3 lg:text-small lg:text-wrap">
            This material is unofficial and is not endorsed by Supercell. For more information see{' '}
            <a
              href="https://www.supercell.com/fan-content-policy"
              className="relative whitespace-nowrap underline decoration-outline underline-offset-4 transition-colors after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 hover:text-accent"
            >
              Supercell’s Fan Content Policy
            </a>
            .
          </p>
        </div>
      </Container>
    </footer>
  );
}
