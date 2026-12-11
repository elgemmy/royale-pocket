import { type ReactNode } from 'react';

/**
 * On phones the deck's actions sit pinned at the bottom of the screen, where a thumb rests, so the main
 * action never needs a scroll. From md up they flow with the page.
 */
export function ThumbBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-page pb-safe-bottom md:static md:border-0 md:bg-transparent md:pb-0">
      <div className="flex flex-col gap-3 px-gutter py-4 md:px-0 md:py-0">{children}</div>
    </div>
  );
}
