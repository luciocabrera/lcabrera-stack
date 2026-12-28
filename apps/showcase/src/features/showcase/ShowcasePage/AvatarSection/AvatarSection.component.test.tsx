// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { AvatarSection } from './AvatarSection.component';

afterEach(cleanup);

const renderSection = () => {
  const Stub = createRoutesStub([{ Component: AvatarSection, path: '/' }]);

  render(<Stub />);
};

describe('AvatarSection', () => {
  it('shows each person with their initials', () => {
    renderSection();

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

  it('offers the people in a select with their avatars, and one choice without', () => {
    renderSection();

    const trigger = screen.getByRole('button', { name: 'Person' });

    expect(trigger.querySelector('img')?.getAttribute('src')).toBe(
      '/avatar-example.svg',
    );

    fireEvent.click(trigger);

    expect(
      ['Alex Stone', 'Sam de Wit', 'Kim', 'Anyone'].map(
        (name) => screen.getByRole('option', { name }).textContent,
      ),
    ).toEqual(['ASAlex Stone', 'SWSam de Wit', 'KKim', 'Anyone']);
  });
});
