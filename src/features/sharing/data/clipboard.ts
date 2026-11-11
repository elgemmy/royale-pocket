/**
 * Copies text to the clipboard. Uses the async Clipboard API, and falls back to selecting a hidden
 * field and running the copy command where that API is missing or blocked (older browsers, insecure
 * origins). Resolves to false when neither works.
 */
export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Fall through to the selection-based copy.
  }
  return copyWithSelection(value);
}

function copyWithSelection(value: string): boolean {
  const field = document.createElement('textarea');
  field.value = value;
  // Readonly keeps the on-screen keyboard from opening on phones.
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(field);
  try {
    field.select();
    // Deprecated, but still the only copy path where the Clipboard API is unavailable.
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
  }
}
