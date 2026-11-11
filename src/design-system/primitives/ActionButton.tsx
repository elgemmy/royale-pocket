import { useEffect, useRef, useState } from 'react';

import { useAnnounce } from '@/design-system/feedback/useAnnounce';
import { type IconName } from '@/design-system/icons/icons';
import { SwapIcon } from '@/design-system/icons/SwapIcon';
import { type ButtonSize, type ButtonVariant, buttonStyles } from '@/design-system/primitives/buttonStyles';
import { FEEDBACK_MS } from '@/design-system/tokens';

type Status = 'idle' | 'done' | 'failed';

export interface ActionButtonProps {
  label: string;
  icon: IconName;
  /** Runs on click. Resolve to true when it worked. A thrown error counts as failure. */
  onAction: () => boolean | Promise<boolean>;
  doneLabel: string;
  failedLabel?: string;
  /** Read to screen-reader users after the action. */
  doneMessage?: string;
  failedMessage?: string;
  onDone?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * A button that runs an action and shows the result in place for a moment: the label changes and the
 * icon turns into a check. The width is held, so the row around it does not jump.
 */
export function ActionButton({
  label,
  icon,
  onAction,
  doneLabel,
  failedLabel = 'Something went wrong',
  doneMessage,
  failedMessage,
  onDone,
  variant,
  size,
  className,
}: ActionButtonProps) {
  const announce = useAnnounce();
  const [status, setStatus] = useState<Status>('idle');
  const [heldWidth, setHeldWidth] = useState<number>();
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const run = async () => {
    let worked: boolean;
    try {
      worked = await onAction();
    } catch {
      worked = false;
    }
    setHeldWidth((width) => width ?? button.current?.getBoundingClientRect().width);
    setStatus(worked ? 'done' : 'failed');
    const message = worked ? doneMessage : failedMessage;
    if (message) announce(message);
    if (worked) onDone?.();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus('idle');
      setHeldWidth(undefined);
    }, FEEDBACK_MS);
  };

  return (
    <button
      ref={button}
      type="button"
      className={buttonStyles({ variant, size, className })}
      style={heldWidth ? { minWidth: heldWidth } : undefined}
      onClick={() => void run()}
    >
      <SwapIcon from={icon} to="check" swapped={status === 'done'} />
      <span>{status === 'done' ? doneLabel : status === 'failed' ? failedLabel : label}</span>
    </button>
  );
}
