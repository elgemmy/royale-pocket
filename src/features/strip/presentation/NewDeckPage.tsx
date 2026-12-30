import { useNavigate } from 'react-router';

import { useStrip } from '@/features/strip/application/useStrip';
import { DeckBuilder } from '@/features/strip/presentation/DeckBuilder';
import { deckPath } from '@/shared/config/routes';

export function NewDeckPage() {
  const strip = useStrip();
  const navigate = useNavigate();
  return (
    <DeckBuilder
      title="Add a deck"
      initial={{ name: '', cards: [] }}
      others={strip.all}
      storage={strip}
      onSave={(name, cardIds) => {
        const slug = strip.add(name, cardIds);
        if (slug) void navigate(deckPath(slug), { replace: true });
      }}
    />
  );
}
