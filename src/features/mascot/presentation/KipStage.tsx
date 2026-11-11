import './kip.css';

import { useImperativeHandle, useRef } from 'react';

import { useKip } from '@/features/mascot/application/useKip';
import { ARTWORK } from '@/features/mascot/data/artwork';
import { STAGE_LAYOUT } from '@/features/mascot/presentation/stageLayout';
import { type KipStageProps } from '@/features/mascot/presentation/types';
import { cn } from '@/shared/lib/cn';

/**
 * Kip on his stage: the glow behind him, his contact shadow and the animated drawing, which can be tapped.
 * The drawing's ids are fixed, so mount at most one stage per pose at a time.
 */
export function KipStage({ pose, ref, className, onMotion }: KipStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const kipRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<HTMLDivElement>(null);
  const hopRef = useRef<HTMLDivElement>(null);
  const play = useKip(pose, { stageRef, glowRef, kipRef, moveRef, hopRef }, onMotion);
  useImperativeHandle(ref, () => ({ play }), [play]);
  const layout = STAGE_LAYOUT[pose];

  return (
    // Keyed by pose, so a new pose gets fresh elements for its own engine.
    <div
      key={pose}
      ref={stageRef}
      className={cn('kip-stage relative', `kip-stage--${pose}`, layout.stage, className)}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className={cn(
          'kip-glow pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,var(--color-glow),transparent)]',
          layout.glow,
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'kip-shadow pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,var(--color-shadow),transparent)]',
          layout.shadow,
        )}
      />
      <div ref={kipRef} className={cn('kip absolute cursor-pointer', `kip--${pose}`, layout.kip)}>
        <div ref={moveRef} className="kip__move absolute inset-0 origin-[50%_90%]">
          <div ref={hopRef} className="kip__hop absolute inset-0 origin-[50%_92%]">
            {/* Bundled, trusted artwork. The engine bends its paths in place, outside React. */}
            <div
              className="kip__idle absolute inset-0"
              dangerouslySetInnerHTML={{ __html: ARTWORK[pose].markup }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
