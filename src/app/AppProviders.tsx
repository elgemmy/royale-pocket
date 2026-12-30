import { type ReactNode } from 'react';

import { AnnouncerProvider, ThemeProvider } from '@/design-system';
import { DeliveryDraftProvider } from '@/features/strip';

/** App-wide context. Anything every page needs is provided here, once. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AnnouncerProvider>
        <DeliveryDraftProvider>{children}</DeliveryDraftProvider>
      </AnnouncerProvider>
    </ThemeProvider>
  );
}
