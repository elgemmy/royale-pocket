import { copyText } from '@/features/sharing/data/clipboard';
import { getShareOrigin } from '@/features/sharing/data/config';
import { buildDeckShareUrl } from '@/features/sharing/domain/shareLink';

/** The public link to a deck on the configured share origin. */
export function getDeckShareUrl(slug: string): string {
  return buildDeckShareUrl(getShareOrigin(), slug);
}

/** Copies a deck link. Resolves to false when the browser would not let us. */
export function copyDeckLink(url: string): Promise<boolean> {
  return copyText(url);
}
