import { gameDeckUrl, type LaunchCard } from '@/features/strip/domain/strip';
import { CopyLinkButton } from '@/features/sharing';

interface HandoffStatusProps {
  cards: readonly LaunchCard[];
  secondsAfterOpen: number;
}

/** What Play did, said honestly: the page cannot see whether the game took the deck. */
export function HandoffStatus({ cards, secondsAfterOpen }: HandoffStatusProps) {
  return (
    <div role="status" className="flex flex-col gap-2 text-small text-ink-soft">
      <p>
        Sent to Clash Royale {secondsAfterOpen.toFixed(1)} s after this page opened. We can’t see whether the
        game took it. Didn’t open? The game may not be installed here.
      </p>
      <CopyLinkButton url={gameDeckUrl(cards)} label="Copy game link" className="self-start" />
    </div>
  );
}
