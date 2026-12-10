import { isCardId } from '@/features/strip/data/catalogue';
import { initialStrip } from '@/features/strip/data/fixtures';
import { parseState, type StripState } from '@/features/strip/domain/strip';

const STORAGE_KEY = 'royale-pocket.launch-strip.v1';

/** none: loaded or first visit. unavailable: the browser refuses storage. reset: stored data was unreadable. */
export type LoadProblem = 'none' | 'unavailable' | 'reset';

export function loadStrip(): { state: StripState; problem: LoadProblem } {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: initialStrip(), problem: 'unavailable' };
  }
  if (raw === null) return { state: initialStrip(), problem: 'none' };
  try {
    const state = parseState(JSON.parse(raw) as unknown, isCardId);
    if (state) return { state, problem: 'none' };
  } catch {
    // Unparseable JSON is treated like any other untrusted value below.
  }
  return { state: initialStrip(), problem: 'reset' };
}

/** Saves the strip on this device. Returns false when the browser refuses. */
export function saveStrip(state: StripState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
