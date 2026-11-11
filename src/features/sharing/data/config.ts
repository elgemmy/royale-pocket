export const DEFAULT_SHARE_ORIGIN = 'https://royalepocket.app';

/** The origin share links point at. Set VITE_SHARE_ORIGIN to point them at a preview or local build. */
export function resolveShareOrigin(configured: unknown): string {
  return typeof configured === 'string' && configured.trim() !== ''
    ? configured.trim()
    : DEFAULT_SHARE_ORIGIN;
}

export function getShareOrigin(): string {
  return resolveShareOrigin(import.meta.env.VITE_SHARE_ORIGIN);
}
