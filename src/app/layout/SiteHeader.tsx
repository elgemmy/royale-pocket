import { Link, useLocation } from 'react-router';

import { Container, ThemeToggle } from '@/design-system';
import { anchors, routes } from '@/shared/config/routes';

const navLink =
  "tap-target relative inline-flex items-center py-2 text-label font-medium whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0.75 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-out after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100";

/*
  The header floats over the top of each page, so heroes can run their scenery behind it. Pages leave
  room for it with pt-nav. Inside the app the wordmark stands alone: cards and type carry the identity,
  and Kip's icon appears only on the marketing page.
*/
export function SiteHeader() {
  const { pathname } = useLocation();
  const onHome = pathname === routes.home;
  const onWelcome = pathname === routes.welcome;

  return (
    <header className="absolute inset-x-0 top-0 z-10 pt-safe-top">
      <Container className="flex min-h-nav items-center justify-between gap-4">
        <Link
          to={routes.home}
          aria-label="Royale Pocket, your Ready deck"
          className="group inline-flex items-center gap-3 font-heading text-subheading font-medium whitespace-nowrap"
          onClick={() => {
            if (onHome) window.scrollTo({ top: 0 });
          }}
        >
          {onWelcome && (
            <img
              src="/kip-icon.webp"
              width={36}
              height={36}
              alt=""
              className="size-9 rounded-icon ring-1 ring-line transition-transform duration-400 ease-spring group-hover:scale-108 group-hover:-rotate-8"
            />
          )}
          <span>Royale Pocket</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-3 md:gap-6 xl:gap-9">
          {onWelcome ? (
            <a href={`#${anchors.howItWorks}`} className={`${navLink} max-md:hidden`}>
              How it works
            </a>
          ) : (
            <Link to={routes.welcome} className={navLink}>
              About
            </Link>
          )}
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  );
}
