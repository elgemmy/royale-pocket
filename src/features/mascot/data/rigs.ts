import { type GestureDefinition } from '@/features/mascot/domain/gesture';
import { type Bones } from '@/features/mascot/domain/rig';
import { type KipGesture, type KipPose } from '@/features/mascot/domain/types';

export interface RigConfig {
  /** How far his eyes follow the pointer, in drawing units. */
  look: number;
  /** Milliseconds after he first comes on stage before the first idle gesture. */
  firstGesture: number;
  /** Played when he is tapped. Without one, he blinks. */
  tapGesture?: KipGesture;
  bones: Bones;
  /** The idle gestures, in no particular order: they are shuffled. */
  gestures: Readonly<Partial<Record<KipGesture, GestureDefinition>>>;
}

/*
  Kip's rigs, one per pose. A gesture is a set of tracks, each a list of [seconds, value, ease] stops.
  Bones take r (degrees), x and y. `look` shifts the eyes, `lids.open` closes them, `crown` adds to the
  floating crown. Every track starts and ends at rest, so gestures layer on top of the scroll and pointer
  motion.
*/
export const RIGS: Readonly<Record<KipPose, RigConfig>> = {
  greeting: {
    look: 13,
    firstGesture: 2400,
    tapGesture: 'tip',
    bones: {
      sway: { pivot: [410, 962], ramp: [0, 930, 0, 260] },
      // The raised arm, held along the collar.
      arm: { pivot: [158, 360] },
      // The hand and the crown in it, turning about the middle of the hand.
      hand: { pivot: [93, 221] },
      face: { only: 'k-blush' },
    },
    gestures: {
      // He lifts the crown and tips it back, eyes closed for a moment.
      tip: {
        duration: 1.5,
        tracks: {
          'arm.y': [
            [0, 0],
            [0.28, -15, 'out'],
            [0.66, -14],
            [1, 3],
            [1.26, -1],
            [1.5, 0],
          ],
          'hand.r': [
            [0.04, 0],
            [0.32, -13, 'out'],
            [0.68, -12],
            [1.02, 2.4],
            [1.28, -0.8],
            [1.5, 0],
          ],
          'sway.r': [
            [0, 0],
            [0.3, 1.4],
            [0.7, 1.2],
            [1.1, -0.4],
            [1.5, 0],
          ],
          'lids.open': [
            [0.14, 1],
            [0.26, 0.1],
            [0.66, 0.1],
            [0.8, 1],
          ],
        },
      },
      // A look across at the headline.
      glance: {
        duration: 1.9,
        tracks: {
          'look.x': [
            [0, 0],
            [0.22, -15, 'out'],
            [1.25, -15],
            [1.6, 0],
          ],
          'look.y': [
            [0, 0],
            [0.22, 4, 'out'],
            [1.25, 4],
            [1.6, 0],
          ],
          'face.x': [
            [0, 0],
            [0.3, -7, 'out'],
            [1.25, -7],
            [1.7, 0],
          ],
          'sway.r': [
            [0, 0],
            [0.4, -1.6],
            [1.25, -1.6],
            [1.9, 0],
          ],
          'hand.r': [
            [0.1, 0],
            [0.5, -3],
            [1.3, -2.4],
            [1.9, 0],
          ],
          'lids.open': [
            [0.68, 1],
            [0.76, 0.1],
            [0.84, 1],
          ],
        },
      },
      // A side-to-side wiggle; the crown follows a beat late.
      wiggle: {
        duration: 1.5,
        tracks: {
          'sway.r': [
            [0, 0],
            [0.2, 3.2],
            [0.5, -3.2],
            [0.8, 2.2],
            [1.08, -1.2],
            [1.5, 0],
          ],
          'arm.r': [
            [0.08, 0],
            [0.3, -2.2],
            [0.6, 1.6],
            [0.9, -1.4],
            [1.2, 0.6],
            [1.5, 0],
          ],
          'hand.r': [
            [0.1, 0],
            [0.36, -7],
            [0.66, 2.4],
            [0.96, -4],
            [1.24, 1.2],
            [1.5, 0],
          ],
        },
      },
    },
  },
  champion: {
    look: 11,
    firstGesture: 1700,
    bones: {
      sway: { pivot: [520, 1140], ramp: [0, 1100, 0, 350] },
      // The raised arm, held along the collar.
      arm: { pivot: [735, 400] },
      // The hand and the card in it, turning about the middle of the hand.
      hand: { pivot: [846, 275] },
      face: { only: 'k-blush' },
    },
    gestures: {
      // He shows the winning card off.
      flourish: {
        duration: 1.6,
        sparkle: true,
        tracks: {
          'arm.r': [
            [0, 0],
            [0.22, 3],
            [0.5, -4.5],
            [0.8, 3],
            [1.08, -2],
            [1.35, 0.8],
            [1.6, 0],
          ],
          'arm.y': [
            [0, 0],
            [0.3, -10, 'out'],
            [1.1, -8],
            [1.6, 0],
          ],
          'hand.r': [
            [0.1, 0],
            [0.35, 8],
            [0.62, -11],
            [0.92, 6],
            [1.2, -3],
            [1.5, 0],
          ],
          'sway.r': [
            [0, 0],
            [0.5, -1.2],
            [1.1, 0.6],
            [1.6, 0],
          ],
        },
      },
      // The crown hops and turns once in the air.
      crown: {
        duration: 1.25,
        tracks: {
          'crown.y': [
            [0, 0],
            [0.12, 10],
            [0.5, -92, 'out'],
            [0.9, 0, 'in'],
            [1, 7],
            [1.15, 0],
          ],
          'crown.r': [
            [0.1, 0],
            [0.92, 360],
          ],
          'look.x': [
            [0, 0],
            [0.25, -9],
            [0.85, -9],
            [1.2, 0],
          ],
          'look.y': [
            [0, 0],
            [0.25, -5],
            [0.85, -5],
            [1.2, 0],
          ],
          'sway.r': [
            [0, 0],
            [0.12, 0.8],
            [0.5, -1],
            [1.25, 0],
          ],
        },
      },
      // A side-to-side wiggle; the card follows a beat late.
      wiggle: {
        duration: 1.5,
        tracks: {
          'sway.r': [
            [0, 0],
            [0.2, 2.6],
            [0.5, -2.6],
            [0.8, 1.8],
            [1.08, -1],
            [1.5, 0],
          ],
          'arm.r': [
            [0.08, 0],
            [0.3, 2],
            [0.6, -2],
            [0.9, 1.4],
            [1.2, -0.6],
            [1.5, 0],
          ],
          'hand.r': [
            [0.1, 0],
            [0.36, 6],
            [0.66, -6],
            [0.96, 4],
            [1.24, -1.6],
            [1.5, 0],
          ],
        },
      },
      // A look down at you, then back up to the card.
      glance: {
        duration: 1.8,
        tracks: {
          'look.x': [
            [0, 0],
            [0.22, 3, 'out'],
            [1.15, 3],
            [1.5, 0],
          ],
          'look.y': [
            [0, 0],
            [0.22, 13, 'out'],
            [1.15, 13],
            [1.5, 0],
          ],
          'hand.r': [
            [0.2, 0],
            [0.6, 4],
            [1.2, 3],
            [1.8, 0],
          ],
          'lids.open': [
            [0.62, 1],
            [0.7, 0.1],
            [0.78, 1],
          ],
        },
      },
    },
  },
};

/** The gesture names of a rig, in definition order. */
export const gestureNames = (config: RigConfig) => Object.keys(config.gestures) as KipGesture[];
