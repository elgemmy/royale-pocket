import { ActionButton, type ButtonSize, type ButtonVariant, type IconName } from '@/design-system';
import { copyDeckLink } from '@/features/sharing/application/shareDeck';

export interface CopyLinkButtonProps {
  url: string;
  label?: string;
  icon?: IconName;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Called after the link is on the clipboard. */
  onCopied?: () => void;
  className?: string;
}

/** Copies a deck link and confirms it in place, or says so when the browser refuses. */
export function CopyLinkButton({
  url,
  label = 'Copy link',
  icon = 'copy',
  variant = 'outline',
  size = 'sm',
  onCopied,
  className,
}: CopyLinkButtonProps) {
  return (
    <ActionButton
      label={label}
      icon={icon}
      onAction={() => copyDeckLink(url)}
      doneLabel="Copied"
      failedLabel="Copy failed"
      doneMessage="Deck link copied."
      failedMessage="The link could not be copied. Select it and copy it by hand."
      {...(onCopied ? { onDone: onCopied } : {})}
      variant={variant}
      size={size}
      {...(className ? { className } : {})}
    />
  );
}
