import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ActionButton, AnnouncerProvider } from '@/design-system';

describe('ActionButton', () => {
  it('shows the result in place, announces it and calls onDone', async () => {
    const onDone = vi.fn();
    render(
      <AnnouncerProvider>
        <ActionButton
          label="Copy link"
          icon="copy"
          doneLabel="Copied"
          doneMessage="Deck link copied."
          onAction={() => true}
          onDone={onDone}
        />
      </AnnouncerProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(await screen.findByText('Deck link copied.')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('treats a thrown error as a failure', async () => {
    render(
      <ActionButton
        label="Copy link"
        icon="copy"
        doneLabel="Copied"
        failedLabel="Copy failed"
        onAction={() => {
          throw new Error('denied');
        }}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(screen.getByRole('button', { name: 'Copy failed' })).toBeInTheDocument();
  });
});
