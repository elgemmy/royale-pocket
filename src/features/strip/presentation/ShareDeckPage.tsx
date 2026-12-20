import { useParams } from 'react-router';

import { useStrip } from '@/features/strip/application/useStrip';
import { Delivery } from '@/features/strip/presentation/Delivery';
import { StripMessage } from '@/features/strip/presentation/StripMessage';

export function ShareDeckPage() {
  const { slug } = useParams();
  const strip = useStrip();
  const deck = strip.all.find((saved) => saved.slug === slug);
  if (!deck)
    return (
      <StripMessage title="That deck isn’t here">It may have been sent from another device.</StripMessage>
    );
  return <Delivery key={deck.slug} decks={[deck]} initial={deck} showPreview />;
}
