import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ShareLinkField } from './ShareLinkField';

describe('ShareLinkField', () => {
  it('shows the readable address next to a copy button', () => {
    render(<ShareLinkField url="https://royalepocket.app/d/2-6-hog-cycle" />);

    expect(screen.getByText('royalepocket.app/d/2-6-hog-cycle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
  });
});
