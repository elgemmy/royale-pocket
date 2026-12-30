import { copyText } from '@/features/sharing/data/clipboard';

/** Copies a deck link. Resolves to false when the browser would not let us. */
export function copyDeckLink(url: string): Promise<boolean> {
  return copyText(url);
}
