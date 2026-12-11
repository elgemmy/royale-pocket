import { type StripState } from '@/features/strip/domain/strip';

const hogCore = ['hog-rider', 'ice-spirit', 'skeletons', 'fireball'];

/** What a first visit starts with: four sample decks, the Hog Cycle Ready. */
export function initialStrip(): StripState {
  return {
    decks: [
      {
        slug: '2-6-hog-cycle',
        name: '2.6 Hog Cycle',
        cardIds: [
          'hog-rider',
          'musketeer',
          'ice-golem',
          'ice-spirit',
          'skeletons',
          'cannon',
          'fireball',
          'the-log',
        ],
      },
      {
        slug: 'hog-knight',
        name: 'Hog Knight',
        cardIds: [...hogCore, 'musketeer', 'knight', 'cannon', 'the-log'],
      },
      { slug: 'tesla-hog', name: 'Tesla Hog', cardIds: [...hogCore, 'valkyrie', 'tesla', 'zap', 'the-log'] },
      {
        slug: 'archer-cycle',
        name: 'Archer Cycle',
        cardIds: ['hog-rider', 'archers', 'ice-golem', 'ice-spirit', 'goblins', 'cannon', 'fireball', 'zap'],
      },
    ],
    readySlug: '2-6-hog-cycle',
    chosenAt: { 'hog-knight': 3, 'tesla-hog': 2, 'archer-cycle': 1 },
  };
}
