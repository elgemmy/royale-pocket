/** The public address of a deck, for example https://royalepocket.app/d/2-6-hog-cycle. */
export function buildDeckShareUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, '')}/d/${encodeURIComponent(slug)}`;
}

/** A URL as people read it: no protocol and no trailing slash, for example royalepocket.app/d/2-6-hog-cycle. */
export function displayUrl(url: string): string {
  return url.replace(/^[a-z][a-z\d+.-]*:\/\//i, '').replace(/\/+$/, '');
}
