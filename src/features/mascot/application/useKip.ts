import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { useReveal } from '@/design-system';
import { createKipEngine, type KipEngine } from '@/features/mascot/application/kipEngine';
import { type KipGesture, type KipMotion, type KipPose } from '@/features/mascot/domain/types';

export interface KipElementRefs {
  stageRef: RefObject<HTMLDivElement | null>;
  glowRef: RefObject<HTMLDivElement | null>;
  kipRef: RefObject<HTMLDivElement | null>;
  moveRef: RefObject<HTMLDivElement | null>;
  hopRef: RefObject<HTMLDivElement | null>;
}

/**
 * Runs Kip's engine on the elements the component renders and returns a stable `play`.
 * The champion also gets the scroll-reveal entrance, with the crown dropping in as he arrives.
 */
export function useKip(pose: KipPose, refs: KipElementRefs, onMotion?: (motion: KipMotion) => void) {
  const { stageRef, glowRef, kipRef, moveRef, hopRef } = refs;
  const noRevealRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<KipEngine>(null);

  const motionRef = useRef(onMotion);
  useLayoutEffect(() => {
    motionRef.current = onMotion;
  });

  useEffect(() => {
    const stage = stageRef.current;
    const glow = glowRef.current;
    const kip = kipRef.current;
    const move = moveRef.current;
    const hop = hopRef.current;
    if (!stage || !glow || !kip || !move || !hop) return;
    const engine = createKipEngine(pose, { stage, glow, kip, move, hop }, (motion) =>
      motionRef.current?.(motion),
    );
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [pose, stageRef, glowRef, kipRef, moveRef, hopRef]);

  useReveal(pose === 'champion' ? stageRef : noRevealRef, {
    variant: 'custom',
    onEnter: () => engineRef.current?.dropCrown(),
  });

  return useCallback((gesture: KipGesture) => engineRef.current?.play(gesture) ?? false, []);
}
