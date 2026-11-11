import { render, screen } from '@testing-library/react';
import { createRef, StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type KipHandle, KipStage } from '@/features/mascot';

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('KipStage', () => {
  it('shows the greeting with its accessible name and plays gestures through the handle', () => {
    const ref = createRef<KipHandle>();
    const onMotion = vi.fn();
    const { container, unmount } = render(
      <StrictMode>
        <KipStage pose="greeting" ref={ref} className="w-80" onMotion={onMotion} />
      </StrictMode>,
    );

    expect(screen.getByRole('img', { name: /lifting his crown to greet you/ })).toBeInTheDocument();
    expect(container.querySelectorAll('.kip__art')).toHaveLength(1);
    expect(container.firstElementChild).toHaveClass('w-80', 'aspect-[783.5/980]');

    expect(ref.current?.play('flourish')).toBe(false);
    expect(ref.current?.play('tip')).toBe(true);
    expect(ref.current?.play('tip')).toBe(false);
    vi.advanceTimersByTime(100);
    expect(onMotion).toHaveBeenCalled();

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows the champion with his floating crown', () => {
    const ref = createRef<KipHandle>();
    const { container } = render(<KipStage pose="champion" ref={ref} />);

    expect(screen.getByRole('img', { name: /holding one card up high/ })).toBeInTheDocument();
    expect(container.querySelector('.kip__crown-move .kip__crown')).not.toBeNull();
    expect(container.firstElementChild).toHaveClass('aspect-square');
    expect(ref.current?.play('flourish')).toBe(true);
  });

  it('bends on a tap and settles back to the drawing as authored, also under StrictMode', () => {
    const { container } = render(
      <StrictMode>
        <KipStage pose="greeting" />
      </StrictMode>,
    );
    const outline = container.querySelector('.kip__skin .k-line');
    const source = outline?.getAttribute('d');
    container.querySelector('.kip')?.dispatchEvent(new Event('pointerdown'));
    expect(container.querySelector('.kip__hop')).toHaveClass('is-hopping');
    vi.advanceTimersByTime(500);
    expect(outline?.getAttribute('d')).not.toBe(source);
    vi.advanceTimersByTime(1500);
    expect(outline?.getAttribute('d')).toBe(source);
  });
});
