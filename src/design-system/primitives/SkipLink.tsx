import { cn } from '@/shared/lib/cn';

/** The first focusable element on every page: jumps keyboard users past the navigation. */
export function SkipLink({ target = 'main', className }: { target?: string; className?: string }) {
  return (
    <a
      href={`#${target}`}
      className={cn(
        'fixed top-[calc(var(--spacing-safe-top)+1rem)] left-4 z-50 -translate-y-[200%] rounded-full bg-cta px-4 py-2.5 font-semibold text-on-cta focus:translate-y-0',
        className,
      )}
    >
      Skip to content
    </a>
  );
}
