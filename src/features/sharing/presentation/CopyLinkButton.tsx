import { useState } from 'react';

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
  const [manual, setManual] = useState(false);
  return (
    <>
      <ActionButton
        label={label}
        icon={icon}
        onAction={async () => {
          const copied = await copyDeckLink(url);
          setManual(!copied);
          return copied;
        }}
        doneLabel="Copied"
        failedLabel="Copy failed"
        doneMessage="Deck link copied."
        failedMessage="The link could not be copied. Select it and copy it by hand."
        {...(onCopied ? { onDone: onCopied } : {})}
        variant={variant}
        size={size}
        {...(className ? { className } : {})}
      />
      {manual && (
        <label className="flex w-full flex-col gap-2 text-label text-ink-soft">
          Copy this link by hand
          <input
            className="h-12 w-full rounded-tile border border-outline bg-panel px-4 text-body"
            readOnly
            onFocus={(event) => {
              event.currentTarget.select();
            }}
            value={url}
          />
        </label>
      )}
    </>
  );
}
