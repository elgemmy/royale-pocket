import { type ReactNode, useCallback, useState } from 'react';

import { AnnouncerContext } from '@/design-system/feedback/useAnnounce';

/** One polite live region for the whole app. Mount it once, near the root. */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');

  const announce = useCallback((next: string) => {
    // Clearing first makes screen readers repeat a message that is the same as the last one.
    setMessage('');
    requestAnimationFrame(() => {
      setMessage(next);
    });
  }, []);

  return (
    <AnnouncerContext value={announce}>
      {children}
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
    </AnnouncerContext>
  );
}
