import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnnouncerProvider, Button } from '@/design-system';
import { useEditDelivery } from '@/features/strip/application/deliveryDraft';
import { initialStrip } from '@/features/strip/data/fixtures';
import { loadStrip, saveStrip } from '@/features/strip/data/storage';
import { DeliveryDraftProvider } from '@/features/strip/presentation/DeliveryDraftProvider';
import { IncomingDeckPage } from '@/features/strip/presentation/IncomingDeckPage';
import { StripHomePage } from '@/features/strip/presentation/StripHomePage';
import { anchors, routes } from '@/shared/config/routes';

function DraftNavigation() {
  const edit = useEditDelivery();
  return edit ? (
    <>
      <Button onClick={edit}>Edit link</Button>
      <Link to={routes.home}>New link</Link>
    </>
  ) : null;
}

function openRiver() {
  render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[routes.home]}>
        <DeliveryDraftProvider>
          <DraftNavigation />
          <Routes>
            <Route path={routes.home} element={<StripHomePage />} />
            <Route path={routes.play} element={<IncomingDeckPage />} />
          </Routes>
        </DeliveryDraftProvider>
      </MemoryRouter>
    </AnnouncerProvider>,
  );
}

const preview = () => screen.getByRole('link', { name: 'See what they’ll see' });
const previewPath = () => new URL(preview().getAttribute('href') ?? '', location.origin);

function shareUsing(share: (data: ShareData) => Promise<void>) {
  Object.defineProperty(navigator, 'share', { value: share, configurable: true });
}

describe('sending a deck at the lighthouse', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'clipboard');
    Reflect.deleteProperty(document, 'execCommand');
    vi.restoreAllMocks();
  });

  it('keeps the deck, the collection and the sender in order in the same document', () => {
    openRiver();
    const stops = Array.from(document.querySelectorAll('[data-mooring]'), (el) => el.id);
    expect(stops).toEqual([anchors.ready, anchors.decks, anchors.send]);
    for (const id of stops) expect(document.querySelector('a[href="#' + id + '"]')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('2-6-hog-cycle');
    expect(previewPath().searchParams.has('line')).toBe(false);
  });

  it('sends the selected eight cards, keeps Ready unchanged and opens the same recipient view', async () => {
    const user = userEvent.setup();
    const copied = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: copied }, configurable: true });
    openRiver();
    await user.selectOptions(screen.getByRole('combobox'), 'tesla-hog');
    await user.type(screen.getByRole('textbox'), '  No Zap   & no Log? ');
    const url = previewPath();
    expect(url.pathname).toBe(routes.play);
    expect(url.searchParams.get('line')).toBe('No Zap & no Log?');
    expect(url.searchParams.get('name')).toBe('Tesla Hog');
    expect(url.searchParams.get('cards')?.split(',')).toEqual(initialStrip().decks[2]?.cardIds);

    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(copied).toHaveBeenCalledWith(url.href);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();

    await user.click(preview());
    expect(screen.getByRole('heading', { name: 'Tesla Hog' })).toBeVisible();
    expect(screen.getByText('“No Zap & no Log?”')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(loadStrip().state.readySlug).toBe('2-6-hog-cycle');
  });

  it('keeps the deck and unfinished note for Edit and clears them for a fresh sender', async () => {
    const user = userEvent.setup();
    openRiver();
    await user.selectOptions(screen.getByRole('combobox'), 'archer-cycle');
    await user.type(screen.getByRole('textbox'), '  Win  in overtime?');
    const before = previewPath();
    await user.click(preview());
    await user.click(screen.getByRole('button', { name: 'Edit link' }));
    expect(screen.getByRole('combobox')).toHaveValue('archer-cycle');
    expect(screen.getByRole('textbox')).toHaveValue('  Win  in overtime?');
    expect(previewPath().href).toBe(before.href);
    await user.click(preview());
    await user.click(screen.getByRole('link', { name: 'New link' }));
    expect(screen.getByRole('combobox')).toHaveValue('2-6-hog-cycle');
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(JSON.stringify(localStorage)).not.toContain('overtime');
  });

  it('uses the same URL for the system share sheet and resets feedback after a changed selection', async () => {
    const user = userEvent.setup();
    const share = vi.fn(() => Promise.resolve());
    shareUsing(share);
    openRiver();
    await user.click(screen.getByRole('button', { name: 'Send…' }));
    const link = screen.getByRole('link', { name: 'Preview' });
    const target = new URL(link.getAttribute('href') ?? '', location.origin);
    expect(target.searchParams.get('name')).toBe('2.6 Hog Cycle');
    expect(share).toHaveBeenCalledWith({ title: '2.6 Hog Cycle', url: target.href });
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();
    await user.selectOptions(screen.getByRole('combobox'), 'archer-cycle');
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeEnabled();
  });

  it('keeps cancellation quiet and provides a fallback when a device refuses sharing', async () => {
    const user = userEvent.setup();
    const share = vi
      .fn()
      .mockRejectedValueOnce(new DOMException('Cancel', 'AbortError'))
      .mockRejectedValueOnce(new Error('Unavailable'));
    shareUsing(share);
    openRiver();
    const send = screen.getByRole('button', { name: 'Send…' });
    await user.click(send);
    expect(screen.queryByText(/Sharing is unavailable/)).not.toBeInTheDocument();
    await user.click(send);
    expect(await screen.findByText(/Sharing is unavailable/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeEnabled();
  });

  it('offers the first saved deck even before one has been set as Ready', () => {
    saveStrip({ ...initialStrip(), readySlug: null });
    openRiver();
    const sender = within(screen.getByRole('region', { name: 'Send a deck' }));
    expect(sender.getByRole('combobox')).toHaveValue('2-6-hog-cycle');
    expect(loadStrip().state.readySlug).toBeNull();
  });
});
