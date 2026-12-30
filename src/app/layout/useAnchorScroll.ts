import { useEffect } from 'react';

/** Opt into smooth scrolling for the native fragment navigation only.
 * The browser still owns the URL, focus, history and motion preference. */
export function useAnchorScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    function clear() {
      delete root.dataset.followAnchor;
    }
    function follow(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      if (!event.target.closest('a[href^="#"]')) return;
      root.dataset.followAnchor = 'true';
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(clear);
    }
    document.addEventListener('click', follow);
    return () => {
      document.removeEventListener('click', follow);
      cancelAnimationFrame(frame);
      clear();
    };
  }, []);
}
