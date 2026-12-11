import { type LoadProblem } from '@/features/strip/data/storage';

const messages: Record<LoadProblem, string | null> = {
  none: null,
  unavailable: 'This browser blocks local storage, so changes here last only until you leave.',
  reset: 'Your saved decks could not be read, so the sample decks are back.',
};

/** Says plainly when decks are not being kept on this device. */
export function StorageNotice({ problem, saveFailed }: { problem: LoadProblem; saveFailed: boolean }) {
  const message = saveFailed ? 'That change could not be saved in this browser.' : messages[problem];
  if (!message) return null;
  return (
    <p role="status" className="rounded-card border border-line px-4 py-3 text-small text-ink-soft">
      {message}
    </p>
  );
}
