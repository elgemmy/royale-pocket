export type KipPose = 'greeting' | 'champion';

export type KipGesture = 'tip' | 'glance' | 'wiggle' | 'flourish' | 'crown';

/** One frame of the scene's follow motion: the smoothed pointer offset and the scroll progress. */
export interface KipMotion {
  /** Pointer offset from Kip, -1 (a half screen to the left) to 1 (a half screen to the right). */
  x: number;
  /** Pointer offset from Kip, -1 (a half screen above) to 1 (a half screen below). */
  y: number;
  /** Scroll progress of the scene. Greeting: 0 to 1. Champion: -1 to 1, 0 when he is mid-screen. */
  progress: number;
}
