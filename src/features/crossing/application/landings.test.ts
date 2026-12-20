import { describe, expect, it, vi } from 'vitest';

import { riverView } from '@/features/crossing/domain/course';

import { landings } from './landings';

function setup() {
  const river = document.createElement('div');
  const canvas = document.createElement('canvas');
  river.append(canvas);
  const main = document.createElement('main');
  function add(mile: number) {
    const section = document.createElement('section');
    section.dataset.mooring = String(mile);
    const stage = document.createElement('div');
    stage.className = 'landing-stage';
    section.append(stage);
    main.append(section);
    return { section, stage };
  }
  const harbour = add(0);
  const grid = document.createElement('ol');
  grid.className = 'deck-lineup';
  const hand = Array.from({ length: 8 }, () => document.createElement('li'));
  grid.append(...hand);
  harbour.stage.append(grid);
  const sender = add(1);
  const picker = document.createElement('label');
  picker.className = 'deck-choice';
  const ribbon = document.createElement('span');
  ribbon.className = 'card-ribbon';
  picker.append(ribbon);
  sender.stage.append(picker);
  const stops = landings(main, canvas);
  const show = (mile: number) => {
    stops.show(riverView(390, 844, true, mile), mile);
  };
  return { river, canvas, main, harbour: harbour.section, sender: sender.section, hand, ribbon, stops, show };
}

describe('the handover at a landing', () => {
  it.each([826, 1379])(
    'aligns the last link before the camera moves, starting at scroll offset %i',
    (scrollY) => {
      const { main, canvas, harbour, stops } = setup();
      const row = document.createElement('button');
      const next = document.createElement('div');
      const link = document.createElement('a');
      next.className = 'landing-next';
      link.tabIndex = 0;
      next.append(link);
      harbour.append(row, next);
      document.body.append(main);
      Object.defineProperty(canvas, 'clientHeight', { value: 640 });
      harbour.getBoundingClientRect = () => new DOMRect(0, 640 - scrollY, 360, 1096.5);
      const scroll = vi.fn();
      vi.stubGlobal('scrollTo', scroll);
      vi.stubGlobal('scrollY', scrollY);
      try {
        stops.measure(false, 640);
        link.focus();
        expect(scroll).not.toHaveBeenCalled();
        stops.alignFocus();
        expect(scroll).toHaveBeenCalledWith({ top: 1096.5, behavior: 'instant' });
        stops.alignFocus();
        expect(scroll).toHaveBeenCalledOnce();
        if (scrollY === 826) {
          row.focus();
          stops.alignFocus();
          expect(scroll).toHaveBeenCalledOnce();
        }
      } finally {
        stops.dispose();
        main.remove();
        vi.unstubAllGlobals();
      }
    },
  );

  it('moves each existing card on a reversible path and releases the page when paused', () => {
    const { river, main, harbour, sender, hand, stops, show } = setup();
    try {
      stops.measure(false, 844);
      show(0);
      expect(harbour.dataset.away).toBeUndefined();
      expect(sender.dataset.away).toBe('far');
      const path = () => hand.map((item) => item.style.getPropertyValue('--flight'));
      show(0.06);
      const leaving = path();
      expect(new Set(leaving).size).toBe(8);
      expect(harbour.style.getPropertyValue('--available')).toBe('none');
      show(0.25);
      expect(harbour.dataset.away).toBe('far');
      expect(river.style.getPropertyValue('--docked')).toBe('0.000');
      show(0.06);
      expect(path()).toEqual(leaving);
      expect(harbour.querySelectorAll('li')).toHaveLength(8);
      stops.measure(true, 844);
      expect(main.dataset.crossing).toBeUndefined();
      expect(sender.dataset.away).toBeUndefined();
      expect(harbour.dataset.away).toBeUndefined();
      expect(river.style.getPropertyValue('--docked')).toBe('');
    } finally {
      stops.dispose();
    }
  });
  it('measures a changed selection and leaves the accessible deck description alone', () => {
    const { ribbon, sender, stops, show } = setup();
    const card = document.createElement('span');
    const names = document.createElement('span');
    names.className = 'sr-only';
    ribbon.append(card, names);
    try {
      stops.measure(false, 844);
      show(1);
      expect(sender.dataset.away).toBeUndefined();
      const replacement = document.createElement('span');
      card.replaceWith(replacement);
      stops.measure(false, 844);
      show(0.95);
      expect(replacement.style.getPropertyValue('--flight')).toContain('translate');
      expect(card.style.getPropertyValue('--flight')).toBe('');
      expect(names.style.getPropertyValue('--flight')).toBe('');
      show(1);
      expect(sender.dataset.away).toBeUndefined();
    } finally {
      stops.dispose();
    }
  });
});
