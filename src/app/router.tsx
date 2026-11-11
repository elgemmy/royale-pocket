import { createBrowserRouter } from 'react-router';

import { RootLayout } from '@/app/layout/RootLayout';
import { ComingSoonPage } from '@/app/pages/ComingSoonPage';
import { NotFoundPage } from '@/app/pages/NotFoundPage';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { LandingPage } from '@/features/landing';
import { routes } from '@/shared/config/routes';

/*
  The landing page is bundled eagerly because it is the first thing most visitors see; lazy-load
  (route.lazy) the pages that come later, such as the signed-in app.
*/
export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { path: routes.home, Component: LandingPage },
      {
        path: routes.signIn,
        element: <ComingSoonPage title="Sign in" />,
      },
      {
        path: routes.signUp,
        element: <ComingSoonPage title="Get started" />,
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
