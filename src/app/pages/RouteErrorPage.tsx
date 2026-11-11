import { isRouteErrorResponse, useRouteError } from 'react-router';

import { PageMessage } from '@/app/pages/PageMessage';

/** Shown when a page fails to render. The header and footer are part of the failed tree, so this stands alone. */
export function RouteErrorPage() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <PageMessage title="Page not found">
        There is nothing at this address. Maybe the link is old.
      </PageMessage>
    );
  }
  return <PageMessage title="Something went wrong">Reload the page to try again.</PageMessage>;
}
