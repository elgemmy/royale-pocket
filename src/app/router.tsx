import { createBrowserRouter, Navigate } from 'react-router';

import { RootLayout } from '@/app/layout/RootLayout';
import { NotFoundPage } from '@/app/pages/NotFoundPage';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { LandingPage } from '@/features/landing';
import { LabPage, ShareLabPage } from '@/features/lab';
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
      { path: routes.home, Component: LabPage },
      { path: routes.play, Component: LabPage },
      { path: routes.share, Component: ShareLabPage },
      { path: routes.welcome, Component: LandingPage },
      {
        path: routes.signIn,
        element: <Navigate to={routes.home} replace />,
      },
      {
        path: routes.signUp,
        element: <Navigate to={routes.home} replace />,
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
