import { type KipPose } from '@/features/mascot/domain/types';

/** Where the glow, the contact shadow and Kip sit on each stage, in percentages of the stage. */
export const STAGE_LAYOUT: Readonly<
  Record<KipPose, { stage: string; glow: string; shadow: string; kip: string }>
> = {
  greeting: {
    stage: 'aspect-[783.5/980]',
    glow: 'top-[52.6%] left-[51.9%] -mt-[79.5%] -ml-[79.5%] aspect-square w-[159%]',
    shadow: 'top-[91.5%] left-[2%] h-[11%] w-full',
    kip: 'inset-0',
  },
  champion: {
    stage: 'aspect-square',
    glow: 'inset-0',
    shadow: 'top-[88.5%] left-[7%] h-[10%] w-[86%]',
    kip: 'top-[4.5%] left-[8%] aspect-[1052/1155] w-[84%]',
  },
};
