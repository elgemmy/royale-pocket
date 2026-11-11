import { type Ref } from 'react';

import { type KipGesture, type KipMotion, type KipPose } from '@/features/mascot/domain/types';

export type { KipGesture, KipMotion, KipPose };

export interface KipHandle {
  /** Plays a gesture. False when this pose has no such gesture, he is busy, off screen or motion is reduced. */
  play(gesture: KipGesture): boolean;
}

export interface KipStageProps {
  pose: KipPose;
  ref?: Ref<KipHandle>;
  /** Sizes and positions the stage (width, margins). The stage keeps its own aspect ratio. */
  className?: string;
  /** Called every animation frame while the scene is active, for parallax on things around the stage. */
  onMotion?: (motion: KipMotion) => void;
}
