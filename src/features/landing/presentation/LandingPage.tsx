import { Link } from 'react-router';

import { buttonStyles, Icon } from '@/design-system';
import { Landing, NextStop } from '@/features/crossing';
import { anchors, routes } from '@/shared/config/routes';

/** Follow the courier from a first play to a friend's link. Every example opens the working app. */
export function LandingPage() {
  const primary = buttonStyles({ variant: 'primary', size: 'lg', className: 'self-start' });
  return (
    <>
      <title>About Royale Pocket · Clash Royale decks</title>
      <Landing
        mile={0}
        label="welcome-title"
        next={<NextStop target={anchors.howItWorks}>How it works</NextStop>}
      >
        <h1 id="welcome-title" className="text-display">
          Eight cards.
          <br />
          One crossing.
        </h1>
        <p className="max-w-lead text-lead text-ink-soft">
          Keep your favourite Clash Royale deck ready to play. Send a friend all eight cards in a single link.
        </p>
        <Link to={routes.home} className={primary}>
          Open Royale Pocket <Icon name="arrow-right" />
        </Link>
      </Landing>
      <Landing
        mile={0.5}
        label="choose-title"
        id={anchors.howItWorks}
        next={<NextStop target={anchors.howToSend}>Sharing a deck</NextStop>}
      >
        <h2 id="choose-title" className="text-title">
          Pick your Ready deck.
        </h2>
        <p className="max-w-lead text-lead text-ink-soft">
          Open a saved deck and choose <strong>Make ready</strong>. It’s the first thing you’ll see when you
          come back. Tap <strong>Play this deck</strong> to open it in Clash Royale.
        </p>
        <p className="text-ink-muted">Your decks stay in this browser on this device.</p>
        <Link to={routes.home + '#' + anchors.decks} className={primary}>
          Browse my decks <Icon name="arrow-right" />
        </Link>
      </Landing>
      <Landing mile={1} label="pass-title" id={anchors.howToSend}>
        <h2 id="pass-title" className="text-title">
          Pass it on.
        </h2>
        <p className="max-w-lead text-lead text-ink-soft">
          Choose a deck and add a challenge if you like. Copy the link and send it to a friend. They can play
          straight away or keep it for later.
        </p>
        <Link to={routes.home + '#' + anchors.send} className={primary}>
          <Icon name="send" /> Send a deck
        </Link>
      </Landing>
    </>
  );
}
