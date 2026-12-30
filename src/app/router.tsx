import { createBrowserRouter, Navigate } from 'react-router';

import { RootLayout } from '@/app/layout/RootLayout';
import { NotFoundPage } from '@/app/pages/NotFoundPage';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { LandingPage } from '@/features/landing';
import {
  EditDeckPage,
  IncomingDeckPage,
  NewDeckPage,
  SavedDeckPage,
  ShareDeckPage,
  StripHomePage,
} from '@/features/strip';
import { routes } from '@/shared/config/routes';

/*
  Open straight on the Ready deck. The guide is at /welcome. Keep any older account links
  pointing at the launcher.
*/
export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { path: routes.home, Component: StripHomePage },
      { path: routes.play, Component: IncomingDeckPage },
      { path: routes.deck, Component: SavedDeckPage },
      { path: routes.newDeck, Component: NewDeckPage },
      { path: routes.editDeck, Component: EditDeckPage },
      { path: routes.share, Component: ShareDeckPage },
      { path: routes.welcome, Component: LandingPage },
      { path: routes.signIn, element: <Navigate to={routes.home} replace /> },
      { path: routes.signUp, element: <Navigate to={routes.home} replace /> },
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
