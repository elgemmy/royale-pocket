/**
 * When a keyboard reduces the viewport height, every landing above
 * the form gets shorter and the caret can move offscreen. Observe
 * the stable 100svh box so scrolling and a moving address bar are left alone.
 */
export function keepFieldInView(surface: HTMLElement) {
  let height = surface.clientHeight;
  const observer = new ResizeObserver(() => {
    const next = surface.clientHeight;
    if (!next || next === height) return;
    height = next;
    const field = document.activeElement;
    if (!(field instanceof HTMLInputElement)) return;
    const landing = field.closest('[data-mooring]');
    if (!landing) return;

    // Keep the heading, picker and label together. In a very short window
    // or when copying by hand, give the field itself priority.
    const rect = field.getBoundingClientRect();
    if (rect.bottom - landing.getBoundingClientRect().top + rect.height / 2 <= height) {
      landing.scrollIntoView({ block: 'start', behavior: 'instant' });
    } else {
      field.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  observer.observe(surface);
  return () => {
    observer.disconnect();
  };
}
