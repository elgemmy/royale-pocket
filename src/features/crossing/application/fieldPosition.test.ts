import { afterEach, describe, expect, it, vi } from 'vitest';

import { keepFieldInView } from './fieldPosition';

function setup() {
  const surface = document.createElement('canvas');
  const landing = document.createElement('section');
  landing.dataset.mooring = '1';
  const field = document.createElement('input');
  landing.append(field);
  document.body.append(landing);
  landing.getBoundingClientRect = () => new DOMRect(0, -262, 393, 491);
  field.getBoundingClientRect = () => new DOMRect(22, -67, 349, 52);
  const formScroll = vi.fn();
  const fieldScroll = vi.fn();
  landing.scrollIntoView = formScroll;
  field.scrollIntoView = fieldScroll;
  let height = 851;
  Object.defineProperty(surface, 'clientHeight', { get: () => height });
  let notify: () => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(fn: () => void) {
        notify = fn;
      }
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  const dispose = keepFieldInView(surface);
  function resize(next: number) {
    height = next;
    notify();
  }
  return { resize, field, formScroll, fieldScroll, dispose, disconnect };
}

describe('editing a message on the river', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it('keeps the form in sight while the keyboard opens and closes', () => {
    const { resize, field, formScroll, fieldScroll, dispose, disconnect } = setup();
    field.focus();
    resize(491);
    resize(851);
    expect(formScroll).toHaveBeenCalledTimes(2);
    expect(formScroll).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
    expect(fieldScroll).not.toHaveBeenCalled();
    dispose();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('leaves normal scrolling, address bar changes and unfocused fields alone', () => {
    const { resize, field, formScroll, fieldScroll, dispose } = setup();
    field.focus();
    vi.stubGlobal('innerHeight', 916);
    resize(851);
    field.blur();
    resize(491);
    expect(formScroll).not.toHaveBeenCalled();
    expect(fieldScroll).not.toHaveBeenCalled();
    dispose();
  });

  it('prioritizes the caret when the form would not fit above the keyboard', () => {
    const { resize, field, formScroll, fieldScroll, dispose } = setup();
    field.focus();
    resize(214);
    expect(fieldScroll).toHaveBeenCalledWith({ block: 'center', behavior: 'instant' });
    expect(formScroll).not.toHaveBeenCalled();
    dispose();
  });
});
