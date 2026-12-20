import './river.css';

import { useEffect, useRef } from 'react';

import { useBreakpointUp, useMediaQuery, useReducedMotion, useTheme } from '@/design-system';
import { startVoyage } from '@/features/crossing/application/voyage';

interface RiverProps {
  defaultMile: number;
  paused: boolean;
  page: string;
}

export function River({ defaultMile, paused, page }: RiverProps) {
  const voyage = useRef<ReturnType<typeof startVoyage> | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const courier = useRef<HTMLImageElement>(null);
  const { theme } = useTheme();
  const small = !useBreakpointUp('lg');
  const horizontal = useMediaQuery('(min-width: 30rem) and (min-aspect-ratio: 4/3)');
  const compact = small && !horizontal;
  const still = useReducedMotion() || paused;
  useEffect(() => {
    const main = document.getElementById('main');
    const scene = canvas.current;
    const ship = courier.current;
    if (!main || !scene || !ship) return;
    const trip = startVoyage(scene, main, ship, { day: theme === 'light', compact, small });
    voyage.current = trip;
    return () => {
      trip.dispose();
      voyage.current = null;
    };
  }, [theme, compact, small]);

  // Set the current view after either a navigation or a change of artwork.
  useEffect(() => {
    voyage.current?.setView({ page, defaultMile, still });
  }, [page, defaultMile, still, theme, compact, small]);

  return (
    <div className="river" data-sailing={compact && !still ? true : undefined} aria-hidden="true">
      {/* The first painting doubles as the still view on a slow or broken connection. */}
      <img
        ref={courier}
        src={small ? '/river/small/courier.webp' : '/river/courier.webp'}
        alt=""
        decoding="async"
        fetchPriority="high"
      />
      <canvas ref={canvas} />
    </div>
  );
}
