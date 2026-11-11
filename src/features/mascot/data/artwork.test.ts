import { describe, expect, it } from 'vitest';

import { REST_POSE } from '@/features/mascot/domain/gesture';
import { parsePath, pointCount } from '@/features/mascot/domain/path';
import { createRig, decodeWeights } from '@/features/mascot/domain/rig';
import { type KipPose } from '@/features/mascot/domain/types';

import { ARTWORK } from './artwork';
import { RIGS } from './rigs';

const parse = (markup: string) => {
  const host = document.createElement('div');
  host.innerHTML = markup;
  return host;
};

const poses: KipPose[] = ['greeting', 'champion'];

describe.each(poses)('the %s artwork', (pose) => {
  const host = parse(ARTWORK[pose].markup);
  const art = host.querySelector('.kip__art');
  const skin = Array.from(host.querySelectorAll('.kip__skin path'));
  const bones = RIGS[pose].bones;
  const inputs = skin.map((element) => ({
    d: element.getAttribute('d') ?? '',
    classes: Array.from(element.classList),
    skins: Object.fromEntries(
      Object.keys(bones).map((name) => [name, element.getAttribute(`data-w-${name}`)]),
    ),
  }));

  it('is one accessible drawing whose viewBox matches the artwork size', () => {
    expect(host.querySelectorAll('.kip__art')).toHaveLength(1);
    expect(art?.getAttribute('role')).toBe('img');
    expect(art?.querySelector('title')?.textContent).toMatch(/^Kip/);
    expect(art?.getAttribute('viewBox')).toBe(`0 0 ${ARTWORK[pose].width} ${ARTWORK[pose].height}`);
    expect(host.querySelector(`clipPath#kip-head-${pose}`)).not.toBeNull();
  });

  it('has skin paths drawn with absolute M, C and Z commands only', () => {
    expect(skin.length).toBeGreaterThan(5);
    for (const { d } of inputs) {
      expect(d).toMatch(/^M[-\d.\sMCZ]*$/);
    }
  });

  it('has one weight per point in every data-w attribute, all for bones of the rig', () => {
    let weighted = 0;
    for (const element of skin) {
      const count = pointCount(parsePath(element.getAttribute('d') ?? ''));
      for (const { name, value } of Array.from(element.attributes)) {
        if (!name.startsWith('data-w-')) continue;
        expect(Object.keys(bones)).toContain(name.slice('data-w-'.length));
        expect(value).toHaveLength(count);
        expect(decodeWeights(value, count)).not.toBeNull();
        weighted += 1;
      }
    }
    expect(weighted).toBeGreaterThan(0);
  });

  it('gives every skinned bone some of the drawing', () => {
    const skinned = Object.entries(bones).filter(([, bone]) => !bone.ramp && !bone.only);
    for (const [name] of skinned) {
      expect(inputs.some((input) => input.skins[name])).toBe(true);
    }
  });

  it('bends back to the exact source path', () => {
    const rig = createRig(inputs, bones);
    expect(rig.bend(REST_POSE).every((d) => d === null)).toBe(true);
    // A move too small to round to anything rewrites every swaying path with the very same points.
    const bent = rig.bend({ sway: { r: 1e-9 } });
    expect(bent.filter((d) => d !== null).length).toBeGreaterThan(0);
    bent.forEach((d, index) => {
      expect(parsePath(d ?? rig.source(index))).toEqual(parsePath(inputs[index]?.d ?? ''));
    });
  });

  it('has two eyes with their anchor points', () => {
    const eyes = Array.from(host.querySelectorAll<SVGGElement>('.eye'));
    expect(eyes).toHaveLength(2);
    for (const eye of eyes) {
      expect(Number.isFinite(Number(eye.dataset.x))).toBe(true);
      expect(Number.isFinite(Number(eye.dataset.y))).toBe(true);
      expect(eye.querySelector('.eye__lid')).not.toBeNull();
    }
  });
});

describe('the champion artwork', () => {
  it('has a floating crown with an outline, and sparkles', () => {
    const host = parse(ARTWORK.champion.markup);
    expect(host.querySelector('.kip__crown-move > .kip__crown .k-line')).not.toBeNull();
    expect(host.querySelectorAll('.sparkle')).toHaveLength(3);
  });

  it('has an outline on the greeting', () => {
    expect(parse(ARTWORK.greeting.markup).querySelector('.kip__skin .k-line')).not.toBeNull();
  });
});
