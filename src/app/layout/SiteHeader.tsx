import { Link, useLocation } from 'react-router';

import { Button, Container, Crest, Icon, IconButton, ThemeToggle, useReducedMotion } from '@/design-system';
import { useEditDelivery } from '@/features/strip';
import { anchors, routes } from '@/shared/config/routes';

const navLink =
  'tap-target inline-flex items-center gap-2 text-label font-medium whitespace-nowrap text-ink-soft transition-colors hover:text-accent';

interface SiteHeaderProps {
  paused: boolean;
  onPause: () => void;
}

export function SiteHeader({ paused, onPause }: SiteHeaderProps) {
  const { pathname } = useLocation();
  const edit = useEditDelivery();
  const onHome = pathname === routes.home;
  const reduced = useReducedMotion();

  return (
    <header className="site-header absolute inset-x-0 top-0 z-10 pt-safe-top">
      <Container className="flex min-h-nav items-center justify-between gap-1">
        <Link
          to={routes.home}
          aria-label="Royale Pocket, your Ready deck"
          className="site-brand group inline-flex tap-target items-center gap-1.5 font-heading text-body font-medium whitespace-nowrap sm:gap-2 sm:text-body-lg md:gap-3 md:text-subheading"
        >
          <Crest className="size-7 text-accent transition-transform duration-300 ease-spring group-hover:motion-safe:-rotate-6 md:size-10" />
          <span>Royale Pocket</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-0 sm:gap-3 lg:gap-8">
          {onHome && (
            <a href={'#' + anchors.decks} className={navLink}>
              <span className="max-sm:hidden">My decks</span>
              <span className="sm:hidden">Decks</span>
            </a>
          )}
          {onHome && (
            <a href={'#' + anchors.send} className={navLink + ' max-lg:hidden'}>
              Send a deck
            </a>
          )}
          {edit ? (
            <Button
              variant="subtle"
              size="sm"
              className="min-h-11 gap-1 border-0 px-0 font-medium text-ink-soft hover:text-accent"
              onClick={edit}
              aria-label="Edit link"
            >
              Edit<span className="hidden sm:inline">link</span>
            </Button>
          ) : !onHome ? (
            <Link to={routes.home} className={navLink}>
              Ready
            </Link>
          ) : (
            <Link to={routes.welcome} className={navLink + ' max-sm:hidden'}>
              About
            </Link>
          )}
          <div className="flex items-center md:gap-2">
            {!reduced && (
              <IconButton
                aria-label={paused ? 'Resume river motion' : 'Pause river motion'}
                onClick={onPause}
              >
                <Icon name={paused ? 'play' : 'pause'} className="size-4" />
              </IconButton>
            )}
            <ThemeToggle />
          </div>
        </nav>
      </Container>
    </header>
  );
}
