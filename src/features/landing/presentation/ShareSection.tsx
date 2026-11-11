import { type RefObject } from 'react';

import { Container, Reveal, SectionTitle } from '@/design-system';
import { getShowcaseDeck } from '@/features/decks';
import { KipStage, type KipHandle } from '@/features/mascot';
import { getDeckShareUrl, ShareLinkField } from '@/features/sharing';

const shareUrl = getDeckShareUrl(getShowcaseDeck().slug);

interface ShareSectionProps {
  champion: RefObject<KipHandle | null>;
  onShared: () => void;
}

export function ShareSection({ champion, onShared }: ShareSectionProps) {
  return (
    <section id="share" aria-labelledby="share-title" className="pb-25 lg:pb-32.5">
      <Container className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,600px)_minmax(0,500px)] lg:items-center lg:justify-center lg:gap-18">
        <KipStage
          pose="champion"
          ref={champion}
          className="w-full max-w-130 justify-self-center lg:max-w-none"
        />

        <Reveal variant="group" className="flex w-full max-w-140 flex-col gap-6 justify-self-center">
          <SectionTitle id="share-title" align="start">
            Found a winner?
            <br />
            Pass it on.
          </SectionTitle>
          <p className="text-body-lg text-ink-soft">
            Every deck gets its own link. Send it to a friend or your whole clan, and they can open it in the
            game with one tap.
          </p>
          <ShareLinkField url={shareUrl} onCopied={onShared} className="mt-3" />
        </Reveal>
      </Container>
    </section>
  );
}
