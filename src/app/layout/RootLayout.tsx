import { Outlet, ScrollRestoration } from 'react-router';

import { SiteFooter } from '@/app/layout/SiteFooter';
import { SiteHeader } from '@/app/layout/SiteHeader';
import { SkipLink } from '@/design-system';

/** The frame around every page: skip link, header, the page itself, footer. */
export function RootLayout() {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </>
  );
}
