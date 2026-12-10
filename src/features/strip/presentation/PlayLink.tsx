import { type ButtonSize, type ButtonVariant, buttonStyles, Icon } from '@/design-system';
import { gameDeckUrl, type LaunchCard } from '@/features/strip/domain/strip';

interface PlayLinkProps {
  cards: readonly LaunchCard[];
  label: string;
  /** Needed when the visible label alone does not say which deck, as in a list. */
  accessibleName?: string;
  onPlay?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Hands the deck to Clash Royale through Supercell's copy-deck link. It opens in a new tab so this page,
 * and its fallback, stay put when the game does not take over.
 */
export function PlayLink({
  cards,
  label,
  accessibleName,
  onPlay,
  variant = 'primary',
  size = 'lg',
  className,
}: PlayLinkProps) {
  return (
    <a
      href={gameDeckUrl(cards)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={accessibleName}
      onClick={onPlay}
      className={buttonStyles({ variant, size, className })}
    >
      <Icon name="play" />
      <span>{label}</span>
    </a>
  );
}
