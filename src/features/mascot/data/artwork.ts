import { type KipPose } from '@/features/mascot/domain/types';

import champion from './art/kip-champion.svg?raw';
import championCrown from './art/kip-champion-crown.svg?raw';
import greeting from './art/kip-greeting.svg?raw';

/*
  Kip's drawings, inlined so the engine can bend their paths. The ids inside (title and clip path) are
  fixed, so only one drawing of each pose may be in the document at a time.
*/
export interface KipArtwork {
  /** Width and height of the drawing's viewBox, in drawing units. */
  width: number;
  height: number;
  /** Markup for the idle wrapper: the drawing, and for the champion the floating crown in its own wrapper. */
  markup: string;
}

export const ARTWORK: Readonly<Record<KipPose, KipArtwork>> = {
  greeting: { width: 783.5, height: 980, markup: greeting },
  champion: {
    width: 1052,
    height: 1155,
    markup: `${champion}<div class="kip__crown-move">${championCrown}</div>`,
  },
};
