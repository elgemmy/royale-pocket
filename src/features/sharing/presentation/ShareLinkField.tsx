import { Icon } from '@/design-system';
import { displayUrl } from '@/features/sharing/domain/shareLink';
import { CopyLinkButton } from '@/features/sharing/presentation/CopyLinkButton';
import { cn } from '@/shared/lib/cn';

export interface ShareLinkFieldProps {
  url: string;
  onCopied?: () => void;
  className?: string;
}

/** A deck link in a pill with a copy button. A long address is cut short with an ellipsis. */
export function ShareLinkField({ url, onCopied, className }: ShareLinkFieldProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-full border border-line bg-panel py-1.75 pr-1.75 pl-5.25',
        className,
      )}
    >
      <Icon name="link" className="text-ink-muted" />
      <span className="min-w-0 flex-1 truncate text-label font-medium">{displayUrl(url)}</span>
      <CopyLinkButton url={url} {...(onCopied ? { onCopied } : {})} className="flex-none" />
    </div>
  );
}
