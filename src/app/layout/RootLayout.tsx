import { useState } from 'react';
import { matchPath, Outlet, ScrollRestoration, useLocation } from 'react-router';

import { SiteFooter } from '@/app/layout/SiteFooter';
import { SiteHeader } from '@/app/layout/SiteHeader';
import { SkipLink } from '@/design-system';
import { River } from '@/features/crossing';
import { routes } from '@/shared/config/routes';

/** The same river continues behind the strip, shared decks and the guide. */
export function RootLayout() {
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  const pier =
    pathname === routes.play || matchPath(routes.share, pathname)
      ? 1
      : matchPath(routes.deck, pathname)
        ? 0.5
        : 0;
  return (
    <>
      <SkipLink />
      {/* The river stays behind the page until the last landing scrolls out with it. */}
      <div className="relative grid flex-1 grid-cols-1">
        <River page={pathname} defaultMile={pier} paused={paused} />
        <SiteHeader
          paused={paused}
          onPause={() => {
            setPaused(!paused);
          }}
        />
        <main id="main" className="col-start-1 row-start-1 min-w-0">
          <Outlet />
        </main>
      </div>
      <SiteFooter />
      {/* Direct loads in a tab share a default history key. Keep each page's
          initial position separate without storing the contents of a shared link. */}
      <ScrollRestoration
        getKey={(location) => (location.key === 'default' ? location.pathname + location.hash : location.key)}
      />
    </>
  );
}
