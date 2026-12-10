export interface Experiment {
  name: string;
  original: string[];
  removed: string;
  added: string;
  reason: string;
}

export function variantOf(experiment: Experiment): string[] {
  return experiment.original.map((id) => (id === experiment.removed ? experiment.added : id));
}

export function readExperiment(value: unknown, known: readonly string[]): Experiment | null {
  if (typeof value !== 'object' || value === null) return null;
  const x = value as Partial<Experiment>;
  if (
    !Array.isArray(x.original) ||
    x.original.length !== 8 ||
    new Set(x.original).size !== 8 ||
    !x.original.every((id) => typeof id === 'string' && known.includes(id)) ||
    typeof x.removed !== 'string' ||
    !x.original.includes(x.removed) ||
    typeof x.added !== 'string' ||
    !known.includes(x.added) ||
    x.original.includes(x.added) ||
    typeof x.name !== 'string' ||
    typeof x.reason !== 'string'
  )
    return null;
  return {
    name: x.name.trim().slice(0, 40) || 'One-card experiment',
    original: [...x.original],
    removed: x.removed,
    added: x.added,
    reason: x.reason.replace(/\s+/g, ' ').trim().slice(0, 120),
  };
}

export function experimentQuery(x: Experiment): string {
  return new URLSearchParams({
    name: x.name,
    original: x.original.join(','),
    removed: x.removed,
    added: x.added,
    reason: x.reason,
  }).toString();
}

export function experimentFromQuery(params: URLSearchParams, known: readonly string[]): Experiment | null {
  return readExperiment(
    {
      name: params.get('name') ?? '',
      original: (params.get('original') ?? '').split(','),
      removed: params.get('removed'),
      added: params.get('added'),
      reason: params.get('reason') ?? '',
    },
    known,
  );
}

export function elixirDelta(x: Experiment, cost: (id: string) => number): number {
  return (cost(x.added) - cost(x.removed)) / 8;
}
