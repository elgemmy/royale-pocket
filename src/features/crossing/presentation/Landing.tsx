import type { ReactNode } from 'react';
import { Container } from '@/design-system';
import { cn } from '@/shared/lib/cn';

interface LandingProps {
  children: ReactNode;
  id?: string;
  label?: string;
  mile?: number;
  dock?: ReactNode;
  next?: ReactNode;
  className?: string;
}

/** One stretch of shore, with real content in normal document flow. */
export function Landing({ children, id, label, mile, dock, next, className }: LandingProps) {
  return (
    <Container
      as={label ? 'section' : 'div'}
      aria-labelledby={label}
      id={id}
      data-mooring={mile}
      className={cn('landing', className)}
    >
      <div className="landing-track">
        <div className="landing-stage">
          <div className="landing-column">
            <div className="landing-content">{children}</div>
            {dock && <div className="landing-dock">{dock}</div>}
          </div>
          {next && <div className="landing-next">{next}</div>}
        </div>
      </div>
    </Container>
  );
}
