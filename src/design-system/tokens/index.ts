/*
  The few token values JavaScript needs. tokens.css is the source of truth; tokens.test.ts fails if
  these drift from it.
*/

export const themes = ['dark', 'light'] as const;
export type Theme = (typeof themes)[number];

/** Page background per theme, for the browser chrome (meta theme-color). */
export const pageColor: Record<Theme, string> = {
  dark: '#141416',
  light: '#f6f5f2',
};

/** Minimum widths in px. Mobile first: below `md` is the phone layout. */
export const breakpoints = {
  sm: 480,
  md: 700,
  lg: 900,
  xl: 1100,
  '2xl': 1440,
} as const;
export type Breakpoint = keyof typeof breakpoints;

export const easing = {
  out: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

/** How long transient feedback (a "Copied" label, for example) stays before resetting. */
export const FEEDBACK_MS = 1800;
