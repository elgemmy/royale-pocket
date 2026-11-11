import { useRef } from 'react';
import { Link } from 'react-router';

import { buttonStyles, Container, Icon } from '@/design-system';
import { heroStars } from '@/features/landing/data/heroStars';
import { KipStage, type KipMotion } from '@/features/mascot';
import { anchors, routes } from '@/shared/config/routes';

const px = (value: number) => `${value.toFixed(2)}px`;

export function HeroSection() {
  const stars = useRef<HTMLDivElement>(null);

  // The sky drifts against Kip's lean and sinks as the page scrolls away.
  const moveSky = ({ x, y, progress }: KipMotion) => {
    if (stars.current) {
      stars.current.style.transform = `translate3d(${px(x * -8)}, ${px(y * -5 + progress * 90)}, 0)`;
    }
  };

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      // clip, not hidden: a hidden box can still be scrolled by focus or scrollIntoView, shifting the scene.
      className="relative flex flex-col overflow-clip pt-[calc(var(--spacing-nav)+var(--spacing-safe-top))] lg:min-h-200"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div ref={stars} className="absolute inset-0">
          {heroStars.map((star) => (
            <span
              key={`${star.x}-${String(star.y)}`}
              className="absolute rounded-full bg-star motion-safe:animate-twinkle"
              style={{
                left: star.x,
                top: star.y,
                width: star.size,
                height: star.size,
                animationDuration: star.duration,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
        <div className="absolute -bottom-98.75 left-1/2 h-130 w-[max(1900px,132vw)] -translate-x-1/2 rounded-[50%] bg-linear-to-b from-hill to-page to-28% lg:-bottom-92.5" />
      </div>

      <Container className="relative grid flex-1 grid-cols-1 items-center pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-0 lg:pb-16">
        <div className="flex flex-col items-start gap-7">
          <h1
            id="hero-title"
            className="max-w-headline text-display motion-safe:animate-rise"
            style={{ animationDelay: '60ms' }}
          >
            Your decks,
            <br />
            safe and sound.
          </h1>
          <p
            className="max-w-lead text-lead text-ink-soft motion-safe:animate-rise"
            style={{ animationDelay: '130ms' }}
          >
            Save, tag and share your Clash Royale decks. Open any of them in the game with one tap.
          </p>
          <div
            className="flex flex-wrap items-center gap-x-7 gap-y-4 pt-2 motion-safe:animate-rise"
            style={{ animationDelay: '200ms' }}
          >
            <Link to={routes.signUp} className={buttonStyles({ variant: 'primary', size: 'lg' })}>
              Get started free
            </Link>
            <a
              href={`#${anchors.howItWorks}`}
              className="group inline-flex tap-target items-center gap-2 py-2 text-action font-medium"
            >
              <span>See how it works</span>
              <Icon name="arrow-down" className="group-hover:motion-safe:animate-nudge" />
            </a>
          </div>
        </div>

        <KipStage
          pose="greeting"
          onMotion={moveSky}
          className="my-6 mb-8 w-[min(78vw,400px)] justify-self-center lg:my-0 lg:mr-10 lg:mb-4 lg:w-[clamp(280px,32vw,460px)] lg:self-end lg:justify-self-auto"
        />
      </Container>
    </section>
  );
}
