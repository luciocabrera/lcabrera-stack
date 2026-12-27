// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { AvatarSection } from './AvatarSection.component';

afterEach(cleanup);

describe('AvatarSection', () => {
  it('shows each person with their initials', () => {
    render(<AvatarSection />);

    expect(screen.getByRole('heading', { name: 'Avatar' })).toBeTruthy();
    expect(
      screen
        .getAllByRole('img')
        .map((avatar) => [
          avatar.getAttribute('aria-label'),
          avatar.textContent,
        ]),
    ).toEqual([
      ['Robin Vos', 'RV'],
      ['Sam de Wit', 'SW'],
      ['Kim', 'K'],
      ['Alex Stone', 'AS'],
    ]);
  });
});
