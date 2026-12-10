import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Button, buttonStyles, Container, Icon } from '@/design-system';
import { useLab } from '@/features/lab/application/useLab';
import {
  experimentFromQuery,
  experimentQuery,
  type Experiment,
  variantOf,
} from '@/features/lab/domain/experiment';
import { resolveExperiment } from '@/features/lab/presentation/resolveExperiment';
import { SwapEditor } from '@/features/lab/presentation/SwapEditor';
import { catalogue, DeckLineup, PlayLink, StripMessage, ThumbBar, useStrip } from '@/features/strip';
import { routes, sharePath } from '@/shared/config/routes';

export function LabPage() {
  const lab = useLab();
  const strip = useStrip();
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const recipient = pathname === routes.play;
  const incoming = experimentFromQuery(
    params,
    catalogue.map((c) => c.id),
  );
  const experiment = recipient ? incoming : lab.experiment;
  const [showOriginal, setShowOriginal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [editing, setEditing] = useState<{ name: string; original: string[]; answer: boolean } | null>(null);
  const [handoff, setHandoff] = useState(false);
  const [kept, setKept] = useState(false);
  if (!experiment)
    return (
      <StripMessage title="This comparison link doesn’t work">
        It must contain eight known cards and exactly one different card.
      </StripMessage>
    );
  const resolved = resolveExperiment(experiment);
  if (!resolved)
    return (
      <StripMessage title="This comparison link doesn’t work">
        It has a card this prototype does not know.
      </StripMessage>
    );
  const variant = variantOf(experiment);
  const { originalCards, variantCards, removed, added, delta } = resolved;
  const sharing = `${sharePath('experiment')}?${experimentQuery(experiment)}`;
  const activate = (next: Experiment) => {
    strip.keepMany([
      { name: `${next.name} · Original`, cardIds: next.original },
      { name: `${next.name} · Variant`, cardIds: variantOf(next) },
    ]);
    lab.activate(next);
  };
  const save = (next: Experiment) => {
    if (editing?.answer) {
      void navigate(`${sharePath('experiment')}?${experimentQuery(next)}`);
    } else {
      activate(next);
      setShowOriginal(false);
      if (recipient) void navigate(routes.home);
    }
    setEditing(null);
  };
  return (
    <Container className="flex flex-col gap-5 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-60 md:gap-8 md:pb-20">
      <title>One-card Lab · Royale Pocket</title>
      <section className="flex flex-col gap-3" aria-labelledby="lab-title">
        <p className="text-label text-ink-muted">
          {recipient ? 'A one-card proposal for you' : 'One active experiment'}
        </p>
        <h1 id="lab-title" className="text-heading">
          {added.name} instead of {removed.name}
        </h1>
        <div className="flex items-center gap-3 rounded-card border border-line bg-panel p-4">
          <div className="flex-1">
            <p className="text-small text-ink-muted">Original</p>
            <p className="font-heading text-subheading">{removed.name}</p>
            <p className="text-small text-elixir">{removed.elixir} elixir</p>
          </div>
          <Icon name="arrow-down" className="-rotate-90" />
          <div className="flex-1">
            <p className="text-small text-ink-muted">Variant</p>
            <p className="font-heading text-subheading">{added.name}</p>
            <p className="text-small text-elixir">{added.elixir} elixir</p>
          </div>
        </div>
        <p className="text-label text-elixir">
          {delta > 0 ? '+' : ''}
          {delta.toFixed(3)} average elixir
        </p>
        <p className="text-body-lg text-ink-soft">
          “{experiment.reason || 'What would this change feel like?'}”
        </p>
        <p className="text-small text-ink-muted">
          A hypothesis, not a recommendation. No match results are tracked.
        </p>
      </section>
      {lab.problem && (
        <p role="status" className="text-small text-ink-muted">
          Local storage is unavailable or invalid. Changes may not survive a reload.
        </p>
      )}
      {/* While composing a swap the pinned play bar would cover the form on phones. */}
      {!editing && (
        <ThumbBar>
          {handoff && (
            <p role="status" className="text-small text-ink-soft">
              Game link opened. We can’t verify an import. If the game isn’t installed, keep inspecting both
              decks here.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <PlayLink
              cards={variantCards}
              label="Play variant"
              onPlay={() => {
                setHandoff(true);
              }}
              className="flex-1 md:flex-none"
            />
            <PlayLink
              cards={originalCards}
              label="Play original"
              variant="subtle"
              onPlay={() => {
                setHandoff(true);
              }}
              className="flex-1 md:flex-none"
            />
          </div>
        </ThumbBar>
      )}
      <section
        aria-label="Paired lineups"
        className="flex flex-col gap-4 rounded-card border border-line bg-panel p-4 md:p-7"
      >
        <div className="flex gap-2">
          <Button
            variant="subtle"
            className="aria-pressed:border-ink aria-pressed:bg-ink/7"
            aria-pressed={!showOriginal}
            onClick={() => {
              setShowOriginal(false);
            }}
          >
            Variant
          </Button>
          <Button
            variant="subtle"
            className="aria-pressed:border-ink aria-pressed:bg-ink/7"
            aria-pressed={showOriginal}
            onClick={() => {
              setShowOriginal(true);
            }}
          >
            Original
          </Button>
        </div>
        <DeckLineup
          name={`${experiment.name} · ${showOriginal ? 'Original' : 'Variant'}`}
          cards={showOriginal ? originalCards : variantCards}
        />
      </section>
      <div className="flex flex-wrap gap-3">
        <Link to={sharing} className={buttonStyles({ variant: 'subtle' })}>
          Send comparison
        </Link>
        {recipient ? (
          <>
            <Button
              variant="subtle"
              onClick={() => {
                setEditing({ name: 'One-card answer', original: variant, answer: true });
              }}
            >
              Send a one-card answer
            </Button>
            <Button
              variant="subtle"
              disabled={kept}
              onClick={() => {
                activate(experiment);
                setKept(true);
              }}
            >
              {kept ? 'Kept as active' : 'Keep comparison'}
            </Button>
          </>
        ) : (
          <Button
            variant="subtle"
            onClick={() => {
              setEditing({ name: experiment.name, original: experiment.original, answer: false });
            }}
          >
            Start another experiment
          </Button>
        )}
      </div>
      {editing && (
        <SwapEditor
          key={editing.original.join(',')}
          {...editing}
          onSave={save}
          onCancel={() => {
            setEditing(null);
          }}
        />
      )}
      <section className="border-t border-line pt-3">
        <Button
          variant="subtle"
          aria-expanded={drawer}
          aria-controls="all-lab-decks"
          onClick={() => {
            setDrawer(!drawer);
          }}
        >
          All decks ({strip.all.length})
        </Button>
        <ul id="all-lab-decks" hidden={!drawer} className="mt-4 grid gap-3 md:grid-cols-2">
          {strip.all.map((deck) => (
            <li
              key={deck.slug}
              className="flex items-center justify-between gap-3 rounded-card border border-line bg-panel p-4"
            >
              <span>{deck.name}</span>
              <Button
                variant="subtle"
                onClick={() => {
                  setEditing({ name: deck.name, original: deck.cards.map((c) => c.id), answer: false });
                }}
              >
                Test one swap
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
