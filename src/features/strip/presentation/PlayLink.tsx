import { ButtonLink, Icon } from '@/design-system';
import { gameDeckUrl, type LaunchCard } from '@/features/strip/domain/strip';

interface PlayLinkProps {
  cards: readonly LaunchCard[];
  label: string;
  onPlay?: () => void;
  className?: string;
}

/**
 * Hands the deck to Clash Royale through Supercell's copy-deck link. It opens in a new tab so this page,
 * and its fallback, stay put when the game does not take over.
 */
export function PlayLink({ cards, label, onPlay, className }: PlayLinkProps) {
  return (
    <ButtonLink
      href={gameDeckUrl(cards)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onPlay}
      variant="primary"
      size="lg"
      className={className}
    >
      <Icon name="play" />
      <span>{label}</span>
    </ButtonLink>
  );
}
