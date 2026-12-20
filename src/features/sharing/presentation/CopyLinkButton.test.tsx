import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AnnouncerProvider } from '@/design-system';

import { CopyLinkButton } from './CopyLinkButton';

const url = 'https://royalepocket.app/d/2-6-hog-cycle';

const stubClipboard = (writeText: (value: string) => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
};

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard');
  Reflect.deleteProperty(document, 'execCommand');
});

describe('CopyLinkButton', () => {
  it('copies the link, confirms it and calls onCopied', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    // After setup, which installs its own clipboard stub.
    stubClipboard(writeText);
    const onCopied = vi.fn();
    render(
      <AnnouncerProvider>
        <CopyLinkButton url={url} onCopied={onCopied} />
      </AnnouncerProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(writeText).toHaveBeenCalledWith(url);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(onCopied).toHaveBeenCalledOnce();
    expect(await screen.findByText('Deck link copied.')).toBeInTheDocument();
  });

  it('says so when the clipboard and the fallback both fail', async () => {
    const user = userEvent.setup();
    stubClipboard(() => Promise.reject(new Error('denied')));
    Object.defineProperty(document, 'execCommand', { value: () => false, configurable: true });
    const onCopied = vi.fn();
    render(
      <AnnouncerProvider>
        <CopyLinkButton url={url} label="Share link" icon="link" onCopied={onCopied} />
      </AnnouncerProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Share link' }));

    expect(screen.getByRole('button', { name: 'Copy failed' })).toBeInTheDocument();
    expect(onCopied).not.toHaveBeenCalled();
    expect(
      await screen.findByText('The link could not be copied. Select it and copy it by hand.'),
    ).toBeInTheDocument();
    const fallback = screen.getByRole('textbox', { name: 'Copy this link by hand' });
    expect(fallback).toHaveValue(url);
    expect(fallback).toHaveAttribute('readonly');
    stubClipboard(() => Promise.resolve());
    await user.click(screen.getByRole('button', { name: 'Copy failed' }));
    expect(onCopied).toHaveBeenCalledOnce();
    expect(fallback).not.toBeInTheDocument();
  });
});
