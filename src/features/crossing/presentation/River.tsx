import './river.css';

import { useEffect, useLayoutEffect, useRef } from 'react';

import { Button, Icon, useBreakpointUp, useMediaQuery, useReducedMotion, useTheme } from '@/design-system';
import { keepFieldInView } from '@/features/crossing/application/fieldPosition';
import { startVoyage } from '@/features/crossing/application/voyage';

interface RiverProps {
  defaultMile: number;
  paused: boolean;
  page: string;
  forward: boolean;
}

export function River({ defaultMile, paused, page, forward }: RiverProps) {
  const voyage = useRef<ReturnType<typeof startVoyage> | null>(null);
  const helm = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const courier = useRef<HTMLImageElement>(null);
  const { theme } = useTheme();
  const small = !useBreakpointUp('lg');
  const horizontal = useMediaQuery('(min-width: 30rem) and (min-aspect-ratio: 4/3)');
  const compact = small && !horizontal;
  const still = useReducedMotion() || paused;
  // Focus support works even when an image fails to load or motion is off.
  useEffect(() => {
    if (canvas.current && typeof ResizeObserver !== 'undefined') return keepFieldInView(canvas.current);
  }, []);

  useLayoutEffect(() => {
    const main = document.getElementById('main');
    const scene = canvas.current;
    const ship = courier.current;
    if (!main || !scene || !ship) return;
    const trip = startVoyage(
      scene,
      main,
      ship,
      { day: theme === 'light', compact, small },
      helm.current ?? undefined,
    );
    voyage.current = trip;
    return () => {
      trip.dispose();
      voyage.current = null;
    };
  }, [theme, compact, small]);

  // Switch charts before the next paint. Otherwise a reset scroll position
  // can be interpreted against the previous page for a single frame.
  useLayoutEffect(() => {
    voyage.current?.setView({ page, defaultMile, still, forward });
  }, [page, defaultMile, still, forward, theme, compact, small]);

  return (
    <>
      <div className="river" aria-hidden="true">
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
      <div ref={helm} className="helm">
        <Button
          variant="subtle"
          size="sm"
          className="courier-control group border-0 hover:translate-y-0 hover:bg-transparent active:scale-100"
        >
          <span className="course-label">
            <span className="course-start">
              <span className="bridge-course">
                Set sail<span className="sr-only"> for Clock Bridge</span>
              </span>
              <span className="island-course">
                Sail on<span className="sr-only"> to the lighthouse</span>
              </span>
              <Icon
                name="arrow-right"
                className="size-4 text-accent transition-transform group-hover:motion-safe:translate-x-1"
              />
            </span>
            <span className="course-travel" aria-hidden="true">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="play" className="course-resume size-3.5 text-accent" />
                <Icon name="pause" className="course-pause size-3.5 text-accent" />
                <span className="bridge-course">Clock Bridge</span>
                <span className="island-course">Beacon Island</span>
              </span>
              <span className="course-line" />
            </span>
            <span className="course-stop sr-only">Stop sailing</span>
          </span>
        </Button>
      </div>
    </>
  );
}
