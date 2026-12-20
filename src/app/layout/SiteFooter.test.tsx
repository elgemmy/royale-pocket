import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { anchors, routes } from '@/shared/config/routes';

import { SiteFooter } from './SiteFooter';

describe('the route at the foot of the page', () => {
  it.each([routes.home, routes.welcome, routes.play])('reaches all three stops from %s', (entry) => {
    render(
      <MemoryRouter initialEntries={[entry]}>
        <SiteFooter />
      </MemoryRouter>,
    );
    const chart = within(screen.getByRole('navigation', { name: 'River stops' }));
    const prefix = entry === routes.home ? '#' : routes.home + '#';
    for (const [label, target] of [
      ['Ready', anchors.ready],
      ['My decks', anchors.decks],
      ['Send a deck', anchors.send],
    ] as const) {
      expect(chart.getByRole('link', { name: label })).toHaveAttribute('href', prefix + target);
    }
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('This material is unofficial and is not endorsed by Supercell.');
    expect(within(footer).getByRole('link', { name: /Fan Content Policy/ })).toHaveAttribute(
      'href',
      'https://www.supercell.com/fan-content-policy',
    );
    expect(within(footer).getByRole('link', { name: 'About Royale Pocket' })).toHaveAttribute(
      'href',
      routes.welcome,
    );
  });
});
