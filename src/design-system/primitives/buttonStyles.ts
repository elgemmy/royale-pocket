import { cn } from '@/shared/lib/cn';

export type ButtonVariant = 'primary' | 'outline' | 'subtle';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'tap-target inline-flex items-center justify-center gap-2 rounded-full border border-transparent font-semibold whitespace-nowrap select-none transition-[translate,scale,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 active:scale-97 active:duration-75 disabled:pointer-events-none disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-cta text-on-cta hover:shadow-[0_12px_24px_-12px_color-mix(in_srgb,var(--color-cta)_60%,transparent)]',
  outline: 'border-outline hover:border-ink hover:bg-ink/7',
  subtle: 'border-line hover:border-ink hover:bg-ink/7',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-4.25 py-2.25 text-label',
  md: 'px-5.25 py-3 text-label',
  lg: 'px-7.25 py-4 text-action',
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string | undefined;
}

/**
 * The button look, for any element: a <button>, an <a>, or a router Link.
 * The Button and ButtonLink primitives use it; call it directly for anything else.
 */
export function buttonStyles({ variant = 'primary', size = 'md', className }: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
