import { Container, Reveal, SectionTitle } from '@/design-system';
import { DeckTicket, getShowcaseDeck } from '@/features/decks';
import { CopyLinkButton, getDeckShareUrl } from '@/features/sharing';
import { anchors } from '@/shared/config/routes';

const deck = getShowcaseDeck();
const shareUrl = getDeckShareUrl(deck.slug);

const steps = [
  {
    title: 'Pick your eight',
    text: 'Choose your cards and a tower troop, the same way you would in the game.',
  },
  {
    title: 'Say why it works',
    text: 'Add tags and a short note, so the lineup still makes sense next season.',
  },
  {
    title: 'Copy and play',
    text: 'One tap opens the deck in Clash Royale. Or share a link anyone can open.',
  },
];

export function DeckSection({ onShared }: { onShared: () => void }) {
  return (
    <section id={anchors.howItWorks} aria-labelledby="deck-title" className="pt-24 pb-25 lg:pt-30 lg:pb-35">
      <Container className="flex flex-col items-center gap-12 lg:gap-16">
        <Reveal>
          <SectionTitle id="deck-title">
            Everything a deck needs.
            <br />
            Nothing it doesn’t.
          </SectionTitle>
        </Reveal>

        <Reveal className="w-full max-w-content">
          <DeckTicket
            deck={deck}
            shareAction={
              <CopyLinkButton
                url={shareUrl}
                label="Share link"
                icon="link"
                variant="subtle"
                size="md"
                onCopied={onShared}
              />
            }
          />
        </Reveal>

        <Reveal
          as="ul"
          variant="group"
          className="grid w-full max-w-content grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-3"
        >
          {steps.map((step) => (
            <li key={step.title} className="flex flex-col gap-2 border-t border-line pt-5">
              <h3 className="text-subheading">{step.title}</h3>
              <p className="text-ink-muted">{step.text}</p>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
