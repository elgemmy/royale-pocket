import { Link } from 'react-router';

import { buttonStyles, Container, Reveal, SectionTitle } from '@/design-system';
import { routes } from '@/shared/config/routes';

export function ClosingSection() {
  return (
    <section
      id="closing"
      aria-labelledby="closing-title"
      className="border-t border-line pt-20 pb-24 md:pt-25 md:pb-30"
    >
      <Container>
        <Reveal variant="group" className="flex flex-col items-center gap-7">
          <div>
            <img
              src="/kip-icon.webp"
              width={84}
              height={84}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-21 rounded-badge ring-1 ring-line transition-transform duration-400 ease-spring hover:scale-106 hover:-rotate-6"
            />
          </div>
          <SectionTitle id="closing-title" className="max-w-headline">
            Make room for your next favorite deck.
          </SectionTitle>
          <div>
            <Link to={routes.signUp} className={buttonStyles({ variant: 'primary', size: 'lg' })}>
              Get started free
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
