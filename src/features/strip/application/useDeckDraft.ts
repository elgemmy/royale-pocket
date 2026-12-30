import { useState } from 'react';

import { catalogue } from '@/features/strip/data/catalogue';
import { type LinkProblem, readDeckLink } from '@/features/strip/domain/deckLink';
import { type LaunchCard } from '@/features/strip/domain/strip';
import { DECK_SIZE } from '@/shared/lib/cards';

/** The deck being built. Nothing is stored until it is saved. */
export function useDeckDraft(initial: { name: string; cards: readonly LaunchCard[] }) {
  const [name, setName] = useState(initial.name);
  const [cards, setCards] = useState(initial.cards);
  const [link, setLink] = useState('');
  const [linkResult, setLinkResult] = useState<LinkProblem | 'filled' | null>(null);

  return {
    name,
    setName,
    cards,
    link,
    linkResult,
    /** A readable link replaces the cards. Its name is used only when none was typed. */
    readLink: (text: string) => {
      setLink(text);
      if (!text.trim()) {
        setLinkResult(null);
        return;
      }
      const reading = readDeckLink(text, catalogue);
      if (!reading.ok) {
        setLinkResult(reading.problem);
        return;
      }
      setCards(reading.cards);
      setLinkResult('filled');
      if (reading.name && !name.trim()) setName(reading.name);
    },
    toggle: (card: LaunchCard) => {
      if (cards.some((picked) => picked.id === card.id)) {
        setCards(cards.filter((picked) => picked.id !== card.id));
      } else if (cards.length < DECK_SIZE) {
        setCards([...cards, card]);
      }
    },
  };
}
