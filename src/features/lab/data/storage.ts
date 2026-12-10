import { type Experiment, readExperiment } from '@/features/lab/domain/experiment';

const key = 'royale-pocket.one-card-lab.v1';
export const sample: Experiment = {
  name: 'Hog defense test',
  original: [
    'hog-rider',
    'musketeer',
    'ice-golem',
    'ice-spirit',
    'skeletons',
    'cannon',
    'fireball',
    'the-log',
  ],
  removed: 'ice-golem',
  added: 'knight',
  reason: 'Can I defend more comfortably with Knight instead of Ice Golem?',
};

export function loadExperiment(): { experiment: Experiment; problem: boolean } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { experiment: sample, problem: false };
    const known = [
      'hog-rider',
      'musketeer',
      'ice-golem',
      'ice-spirit',
      'skeletons',
      'cannon',
      'fireball',
      'the-log',
      'knight',
      'archers',
      'goblins',
      'zap',
      'valkyrie',
      'tesla',
    ];
    const experiment = readExperiment(JSON.parse(raw) as unknown, known);
    return { experiment: experiment ?? sample, problem: !experiment };
  } catch {
    return { experiment: sample, problem: true };
  }
}

export function saveExperiment(experiment: Experiment): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(experiment));
    return true;
  } catch {
    return false;
  }
}
