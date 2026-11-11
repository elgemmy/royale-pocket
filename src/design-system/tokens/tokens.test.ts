import { describe, expect, it } from 'vitest';

import { breakpoints, easing, pageColor } from '@/design-system/tokens';
import css from '@/design-system/tokens/tokens.css?raw';

const declared = (name: string, scope: string = css) => {
  const match = new RegExp(`${name}:\\s*([^;]+);`).exec(scope);
  return match?.[1]?.trim();
};

const lightScope = css.slice(css.indexOf("[data-theme='light']"));

describe('design tokens', () => {
  it('mirrors the breakpoints of tokens.css', () => {
    for (const [name, px] of Object.entries(breakpoints)) {
      expect(declared(`--breakpoint-${name}`)).toBe(`${px / 16}rem`);
    }
  });

  it('mirrors the page color of both themes', () => {
    expect(declared('--color-page')).toBe(pageColor.dark);
    expect(declared('--color-page', lightScope)).toBe(pageColor.light);
  });

  it('mirrors the easings', () => {
    expect(declared('--ease-out')).toBe(easing.out);
    expect(declared('--ease-spring')).toBe(easing.spring);
  });

  it('gives the light theme a value for every themed color', () => {
    const themed = [...lightScope.matchAll(/(--color-[\w-]+):/g)].map((match) => match[1]);
    expect(themed.length).toBeGreaterThan(20);
    for (const name of themed) expect(declared(name ?? '')).toBeDefined();
  });
});
