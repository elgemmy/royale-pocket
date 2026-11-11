import { createContext, useContext } from 'react';

export type Announce = (message: string) => void;

// Without a provider (in isolated tests, say) announcements are simply dropped.
export const AnnouncerContext = createContext<Announce>(() => undefined);

/** Returns a function that reads a short message to screen-reader users, for changes they cannot see. */
export function useAnnounce() {
  return useContext(AnnouncerContext);
}
