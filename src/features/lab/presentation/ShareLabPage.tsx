import { Link, useSearchParams } from 'react-router';
import { Button, Container } from '@/design-system';
import { useLab } from '@/features/lab/application/useLab';
import { experimentFromQuery, experimentQuery } from '@/features/lab/domain/experiment';
import { resolveExperiment } from '@/features/lab/presentation/resolveExperiment';
import { catalogue, DeckLineup, StripMessage } from '@/features/strip';
import { ShareLinkField } from '@/features/sharing';
import { playPath } from '@/shared/config/routes';

export function ShareLabPage() {
  const lab = useLab();
  const [params] = useSearchParams();
  const x = params.size
    ? experimentFromQuery(
        params,
        catalogue.map((c) => c.id),
      )
    : lab.experiment;
  const resolved = x ? resolveExperiment(x) : null;
  if (!x || !resolved)
    return (
      <StripMessage title="This comparison link doesn’t work">
        Choose a valid one-card experiment.
      </StripMessage>
    );
  const path = playPath(experimentQuery(x));
  const url = `${window.location.origin}${path}`;
  return (
    <Container className="flex flex-col gap-6 pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] pb-20">
      <title>Send comparison · Royale Pocket</title>
      <h1 className="text-heading">Send a playable proposal</h1>
      <p className="text-body-lg">
        {resolved.added.name} instead of {resolved.removed.name}. “{x.reason}”
      </p>
      <p className="text-small text-ink-muted">
        Your friend gets both decks, the exact change, and your reason. They can send a one-card answer, with
        no reporting gate.
      </p>
      <ShareLinkField url={url} />
      {'share' in navigator && (
        <Button
          className="self-start"
          onClick={() => {
            navigator.share({ title: x.name, url }).catch(() => undefined);
          }}
        >
          Send…
        </Button>
      )}
      <Link to={path} className="tap-target self-start py-2 text-label underline">
        See what they’ll see
      </Link>
      <DeckLineup name="Original" cards={resolved.originalCards} />
      <DeckLineup name="Variant" cards={resolved.variantCards} />
      <p className="text-small text-ink-muted">
        Local prototype links only work while this computer runs it. No delivery or game import is verified.
      </p>
    </Container>
  );
}
