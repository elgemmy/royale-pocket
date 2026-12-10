import { type Experiment, elixirDelta, variantOf } from '@/features/lab/domain/experiment';
import { findCard, type LaunchCard } from '@/features/strip';

export interface ResolvedExperiment {
  originalCards: LaunchCard[];
  variantCards: LaunchCard[];
  removed: LaunchCard;
  added: LaunchCard;
  delta: number;
}

function cardsOf(ids: readonly string[]): LaunchCard[] | null {
  const cards = ids.map((id) => findCard(id));
  return cards.every((card): card is LaunchCard => card !== undefined) ? cards : null;
}

/** Looks up every card of a comparison. Null when any card is unknown, so nothing is guessed. */
export function resolveExperiment(experiment: Experiment): ResolvedExperiment | null {
  const originalCards = cardsOf(experiment.original);
  const variantCards = cardsOf(variantOf(experiment));
  const removed = findCard(experiment.removed);
  const added = findCard(experiment.added);
  if (!originalCards || !variantCards || !removed || !added) return null;
  return {
    originalCards,
    variantCards,
    removed,
    added,
    delta: elixirDelta(experiment, (id) => findCard(id)?.elixir ?? 0),
  };
}
