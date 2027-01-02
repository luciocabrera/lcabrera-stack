// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.unmock('#ui/hooks/useTheme.hook');

import type {
  GlobalNavigationCollapsedPreference,
  GlobalNavigationSizePreference,
} from '#ui/types/globalSettings.types';

import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';
import { RootComponent } from '#ui/components/RootComponent/RootComponent.component';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';
import { setUpThemePickTests } from '#ui/utils/tests/setUpThemePickTests.util';

import { styles } from '../AppNavigation.stylex';

type RenderArgs = {
  readonly collapsed: GlobalNavigationCollapsedPreference;
  readonly isThemeFixed?: boolean;
  readonly size: GlobalNavigationSizePreference;
};

const renderApp = async ({ collapsed, isThemeFixed, size }: RenderArgs) => {
  const router = createMemoryRouter([
    {
      element: (
        <RootComponent
          defaultTheme='dark'
          getNavigationItems={() => []}
          isThemeFixed={isThemeFixed}
          themeOverrides={{ dark: NAMED_THEMES.options[1]?.styles }}
          themes={NAMED_THEMES}
          translations={{ navigation: { theme: 'Tema' } }}
        />
      ),
      hydrateFallbackElement: <p>Loading</p>,
      id: 'root',
      loader: () => ({
        globalSettings: {
          ...INITIAL_GLOBAL_SETTINGS,
          navigation: { collapsed, size },
        },
        language: 'es',
        theme: 'forest',
      }),
      path: '/',
    },
  ]);

  render(<RouterProvider router={router} />);

  return screen.findByRole<HTMLSelectElement>('combobox', { name: 'Tema' });
};

setUpThemePickTests();

describe('NavigationFooter with named themes', () => {
  it('shows the picker in place of the theme button, in the language of the reader', async () => {
    const picker = await renderApp({ collapsed: 'expanded', size: 'compact' });

    expect([...picker.options].map(({ text }) => text)).toEqual([
      'Papel',
      'Ink',
      'Bosque',
      'Dispositivo',
    ]);
    expect(picker.value).toBe('forest');
    expect(screen.queryByRole('button', { name: /Mode/u })).toBeNull();
    expect(picker.parentElement?.querySelector('svg')).toBeNull();
    expect(
      hasStylexStyle({ element: picker, style: controlSizeVariants.mini }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: picker, style: styles.footerThemeIcon }),
    ).toBe(false);
  });

  it('changes the theme of the app from the picker', async () => {
    const picker = await renderApp({ collapsed: 'expanded', size: 'medium' });

    fireEvent.change(picker, { target: { value: 'ink' } });

    await waitFor(() => {
      expect(picker.value).toBe('ink');
    });
  });

  it('folds to an icon with the menu, and keeps its name', async () => {
    const picker = await renderApp({ collapsed: 'collapsed', size: 'medium' });
    const frame = picker.parentElement;

    if (frame === null) throw new Error('The picker has no frame.');

    expect(frame.querySelector(':scope > [aria-hidden] svg')).toBeTruthy();
    expect(
      hasStylexStyle({
        element: frame,
        style: [
          controlSizeVariants.sm,
          getCompactControlStyle('sm'),
          styles.footerThemeIcon,
        ],
      }),
    ).toBe(true);
  });

  it('takes the place of a fixed theme', async () => {
    const picker = await renderApp({
      collapsed: 'expanded',
      isThemeFixed: true,
      size: 'medium',
    });

    expect(picker.value).toBe('forest');
  });
});
