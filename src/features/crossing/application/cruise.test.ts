import { afterEach, describe, expect, it, vi } from 'vitest';

import { riverView } from '@/features/crossing/domain/course';
import { cruise } from './cruise';

const marks = [
  { top: 0, mile: 0 },
  { top: 740, mile: 0.5 },
  { top: 1290, mile: 0.5 },
  { top: 2030, mile: 1 },
];

function rig() {
  const control = document.createElement('button');
  const main = document.createElement('main');
  const bridge = document.createElement('section');
  bridge.dataset.mooring = '0.5';
  const heading = document.createElement('h2');
  bridge.append(heading);
  main.append(bridge);
  document.body.append(control, main);
  Object.defineProperty(control, 'clientHeight', { value: 740 });
  vi.stubGlobal('scrollY', 0);
  const scroll = vi.fn(({ top }: { top: number }) => {
    vi.stubGlobal('scrollY', Math.round(top));
  });
  vi.stubGlobal('scrollTo', scroll);
  const pilot = cruise(control, main);
  const present = (mile: number, still = false) => {
    pilot.show(riverView(360, 740, true, mile), mile, marks, still, true);
  };
  return { control, heading, scroll, pilot, present };
}

describe('an optional trip on the courier', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });
  it('sails by explicit request, stops at the start of a long drawer and continues to the lighthouse', () => {
    const { pilot, scroll, control, present, heading } = rig();
    try {
      present(0);
      expect(control.dataset.course).toBe('bridge');
      pilot.step(100);
      expect(scroll).not.toHaveBeenCalled();
      control.click();
      pilot.step(120);
      pilot.step(1730);
      expect(window.scrollY).toBeGreaterThan(200);
      expect(window.scrollY).toBeLessThan(540);
      pilot.step(3500);
      expect(window.scrollY).toBe(740);
      expect(document.activeElement).toBe(heading);
      present(0.5);
      expect(control.dataset.course).toBe('island');
      control.click();
      pilot.step(3900);
      pilot.step(8000);
      expect(window.scrollY).toBe(2030);
      present(1);
      expect(control.dataset.course).toBeUndefined();
    } finally {
      pilot.dispose();
    }
  });
  it.each(['wheel', 'keydown', 'pointerdown', 'touchmove'])('hands control straight back on %s', (type) => {
    const { pilot, scroll, control, present } = rig();
    try {
      present(0);
      control.click();
      pilot.step(100);
      pilot.step(800);
      const position = window.scrollY;
      scroll.mockClear();
      const event = new Event(type, { cancelable: true });
      if (type === 'touchmove') control.dispatchEvent(event);
      else window.dispatchEvent(event);
      pilot.step(5000);
      expect(event.defaultPrevented).toBe(false);
      expect(window.scrollY).toBe(position);
      expect(scroll).not.toHaveBeenCalled();
      expect(control.dataset.sailing).toBeUndefined();
    } finally {
      pilot.dispose();
    }
  });
  it('pauses under the finger and ignores the delayed click on release', () => {
    const { pilot, control, present } = rig();
    const label = document.createElement('span');
    control.append(label);
    try {
      present(0);
      control.click();
      pilot.step(100);
      pilot.step(1200);
      const position = window.scrollY;
      label.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      pilot.step(1900);
      expect(window.scrollY).toBe(position);
      expect(control.dataset.sailing).toBeUndefined();
      label.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      expect(control.dataset.sailing).toBeUndefined();
      label.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      label.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      expect(control.dataset.sailing).toBe('true');
    } finally {
      pilot.dispose();
    }
  });
  it('keeps keyboard activation available after a cancelled touch', () => {
    const { pilot, control, present } = rig();
    try {
      present(0);
      control.click();
      control.dispatchEvent(new Event('pointerdown'));
      control.dispatchEvent(new Event('pointercancel'));
      expect(control.dataset.sailing).toBeUndefined();
      control.click();
      expect(control.dataset.sailing).toBe('true');
    } finally {
      pilot.dispose();
    }
  });
  it('cancels the trip and removes the control for still views and teardown', () => {
    const { pilot, present, control, scroll } = rig();
    present(0);
    control.click();
    present(0, true);
    pilot.step(1000);
    expect(control.dataset.course).toBeUndefined();
    expect(scroll).not.toHaveBeenCalled();
    present(0);
    control.click();
    pilot.dispose();
    pilot.step(3100);
    expect(scroll).not.toHaveBeenCalled();
  });
});
