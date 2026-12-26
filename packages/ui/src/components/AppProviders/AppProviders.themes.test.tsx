// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

vi.unmock('#ui/hooks/useTheme.hook');

import type { AppThemes } from '#ui/types/theme.types';

import { useTheme } from '#ui/hooks/useTheme.hook';
import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';

import { AppProviders } from './AppProviders.component';

const ThemeOnScreen = () => {
  const { namedThemes, preference } = useTheme();

  return <output>{[namedThemes?.chosenKey, preference].join(' ')}</output>;
};

type RenderArgs = {
  readonly theme: string;
  readonly themes?: AppThemes;
};

const renderTheme = async ({ theme, themes }: RenderArgs) => {
  const router = createMemoryRouter([
    {
      element: (
        <AppProviders
          defaultTheme='light'
          isThemeFixed={themes !== undefined}
          themes={themes}
        >
          <ThemeOnScreen />
        </AppProviders>
      ),
      hydrateFallbackElement: <p>Loading</p>,
      loader: () => ({ theme }),
      path: '/',
    },
  ]);

  render(<RouterProvider router={router} />);

  const { textContent } = await screen.findByRole('status');

  return textContent;
};

afterEach(cleanup);

describe('AppProviders with named themes', () => {
  it.each([
    { expected: 'forest dark', theme: 'forest' },
    { expected: 'paper light', theme: 'removed' },
  ])(
    'shows $expected for the saved $theme, over a fixed default theme',
    async ({ expected, theme }) => {
      expect(await renderTheme({ theme, themes: NAMED_THEMES })).toBe(expected);
    },
  );

  it('goes back to the default theme for a named one that was saved before', async () => {
    expect(await renderTheme({ theme: 'forest' })).toBe(' light');
  });
});
