import { describe, expect, it } from 'vitest';

/*
  Guards the visual identity: colors are defined once, in the token sheet, and used by name everywhere
  else. Kip's SVG art is exempt because his palette is part of the drawing.
*/
const sources = import.meta.glob<string>(['/src/**/*.{ts,tsx,css}', '!/src/**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const allowed = new Set(['/src/design-system/tokens/tokens.css', '/src/design-system/tokens/index.ts']);
const rawColor = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i;

describe('visual identity', () => {
  it('reads the sources it guards', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(20);
  });

  it('defines colors only in the design tokens', () => {
    const offenders = Object.entries(sources)
      .filter(([path]) => !allowed.has(path))
      .flatMap(([path, source]) =>
        source
          .split('\n')
          .map((line, index) => ({ line, number: index + 1 }))
          .filter(({ line }) => rawColor.test(line))
          .map(({ number }) => `${path}:${String(number)}`),
      );
    expect(offenders, 'Use a token (bg-panel, var(--color-line), …) instead of a raw color').toEqual([]);
  });
});
