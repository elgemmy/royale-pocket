import { Icon } from '@/design-system/icons/Icon';
import { type IconName } from '@/design-system/icons/icons';
import { cn } from '@/shared/lib/cn';

interface SwapIconProps {
  from: IconName;
  to: IconName;
  /** Shows `to` instead of `from`, with a small spin. */
  swapped: boolean;
  className?: string;
}

/** Two icons in one slot. Used for state changes such as copy → check or sun → moon. */
export function SwapIcon({ from, to, swapped, className }: SwapIconProps) {
  const layer =
    'absolute inset-0 size-full transition-[opacity,scale,rotate] duration-[200ms,400ms,400ms] ease-spring';
  return (
    <span aria-hidden="true" className={cn('relative size-4 flex-none', className)}>
      <Icon name={from} className={cn(layer, swapped && 'scale-40 -rotate-45 opacity-0')} />
      <Icon name={to} className={cn(layer, !swapped && 'scale-40 -rotate-45 opacity-0')} />
    </span>
  );
}
