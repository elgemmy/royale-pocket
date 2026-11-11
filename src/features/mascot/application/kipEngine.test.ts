import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ARTWORK } from '@/features/mascot/data/artwork';
import { type KipPose } from '@/features/mascot/domain/types';

import { createKipEngine } from './kipEngine';

function mount(pose: KipPose) {
  const section = document.createElement('section');
  section.innerHTML = `<div data-stage><div data-glow></div><div data-kip><div data-move><div data-hop><div>${ARTWORK[pose].markup}</div></div></div></div></div>`;
  document.body.append(section);
  const get = (name: string) => {
    const element = section.querySelector<HTMLElement>(`[data-${name}]`);
    if (!element) throw new Error(name);
    return element;
  };
  const elements = {
    stage: get('stage'),
    glow: get('glow'),
    kip: get('kip'),
    move: get('move'),
    hop: get('hop'),
  };
  const skin = Array.from(section.querySelectorAll('.kip__skin path'));
  const sources = skin.map((path) => path.getAttribute('d'));
  return { elements, skin, sources };
}

function stubReducedMotion(initially: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: initially,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => query),
  );
  return {
    listeners,
    set(matches: boolean) {
      query.matches = matches;
      for (const listener of listeners) listener();
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('createKipEngine', () => {
  it('plays only the gestures of its pose, one at a time', () => {
    const { elements } = mount('greeting');
    const engine = createKipEngine('greeting', elements, () => undefined);

    expect(engine.play('flourish')).toBe(false);
    expect(engine.play('tip')).toBe(true);
    expect(engine.play('glance')).toBe(false);

    vi.advanceTimersByTime(1600);
    expect(engine.play('glance')).toBe(true);
    engine.destroy();
    expect(engine.play('wiggle')).toBe(false);
  });

  it('bends the drawing during a gesture and puts it back on destroy', () => {
    const { elements, skin, sources } = mount('greeting');
    const onMotion = vi.fn();
    const engine = createKipEngine('greeting', elements, onMotion);

    engine.play('tip');
    vi.advanceTimersByTime(400);
    expect(skin.some((path, index) => path.getAttribute('d') !== sources[index])).toBe(true);
    expect(elements.kip.style.getPropertyValue('--open')).not.toBe('');
    expect(elements.move.style.transform).toMatch(/^translate3d/);
    expect(onMotion).toHaveBeenCalledWith({ x: 0, y: 0, progress: 0 });

    engine.destroy();
    expect(skin.map((path) => path.getAttribute('d'))).toEqual(sources);
    expect(elements.kip.style.getPropertyValue('--open')).toBe('');
    expect(elements.move.style.transform).toBe('');
    expect(elements.glow.style.transform).toBe('');
  });

  it('hops and plays the tap gesture when tapped', () => {
    const { elements } = mount('greeting');
    const engine = createKipEngine('greeting', elements, () => undefined);

    elements.kip.dispatchEvent(new Event('pointerdown'));
    expect(elements.hop.classList.contains('is-hopping')).toBe(true);
    // The tap started "tip", so he is busy.
    expect(engine.play('glance')).toBe(false);
    engine.destroy();
  });

  it('plays idle gestures on its own and blinks', () => {
    const { elements } = mount('champion');
    const engine = createKipEngine('champion', elements, () => undefined);

    vi.advanceTimersByTime(1800);
    expect(engine.play('glance')).toBe(false);
    vi.advanceTimersByTime(8000);
    expect(['is-blinking', 'is-blinking-twice'].some((name) => elements.kip.classList.contains(name))).toBe(
      true,
    );
    engine.destroy();
  });

  it('sparkles with the flourish and drops the crown in', () => {
    const { elements } = mount('champion');
    const engine = createKipEngine('champion', elements, () => undefined);
    const crown = elements.kip.querySelector<HTMLElement>('.kip__crown-move');

    expect(engine.play('flourish')).toBe(true);
    expect(elements.kip.classList.contains('is-sparkling')).toBe(true);
    vi.advanceTimersByTime(1800);
    expect(elements.kip.classList.contains('is-sparkling')).toBe(false);

    engine.dropCrown();
    vi.advanceTimersByTime(50);
    expect(crown?.style.transform).toMatch(/^translate3d\(-?[\d.]+px, -\d/);
    engine.destroy();
    expect(crown?.style.transform).toBe('');
  });

  it('removes every listener and timer it added', () => {
    const { elements } = mount('champion');
    const spies = [window, document, document.documentElement, elements.kip].map((target) => ({
      added: vi.spyOn(target, 'addEventListener'),
      removed: vi.spyOn(target, 'removeEventListener'),
    }));
    const reduced = stubReducedMotion(false);

    const engine = createKipEngine('champion', elements, () => undefined);
    engine.play('crown');
    vi.advanceTimersByTime(300);
    expect(reduced.listeners.size).toBe(1);
    engine.destroy();

    for (const { added, removed } of spies) {
      expect(added).toHaveBeenCalled();
      for (const [type, listener] of added.mock.calls) {
        expect(removed).toHaveBeenCalledWith(type, listener);
      }
    }
    expect(reduced.listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stands still with reduced motion and resets when it is turned on', () => {
    const reduced = stubReducedMotion(true);
    const { elements, skin, sources } = mount('greeting');
    const onMotion = vi.fn();
    const engine = createKipEngine('greeting', elements, onMotion);

    expect(engine.play('tip')).toBe(false);
    vi.advanceTimersByTime(100);
    expect(onMotion).not.toHaveBeenCalled();

    reduced.set(false);
    expect(engine.play('tip')).toBe(true);
    vi.advanceTimersByTime(400);
    reduced.set(true);
    expect(skin.map((path) => path.getAttribute('d'))).toEqual(sources);
    expect(elements.move.style.transform).toBe('');
    expect(onMotion).toHaveBeenLastCalledWith({ x: 0, y: 0, progress: 0 });
    engine.destroy();
  });
});
