// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';

import { HomeIcon } from '#ui/components/Icons';
import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';

import { AppNavigation } from './AppNavigation.component';

const { setPreferenceMock, useThemeMock } = vi.hoisted(() => ({
  setPreferenceMock: vi.fn(),
  useThemeMock: vi.fn(),
}));

vi.mock('#ui/hooks/useTheme.hook', () => ({
  useTheme: () => useThemeMock(),
}));

const getFixtureNavigationItems = (
  iconSize: number,
): readonly NavbarItemConfig[] => [
  {
    end: true,
    icon: <HomeIcon size={iconSize} />,
    label: 'Home',
    to: '/',
    type: 'link',
  },
  { label: 'Enterprise Orders', to: '/enterprise-orders', type: 'link' },
];

const getIconWidth = (control: HTMLElement) =>
  control.querySelector('svg')?.getAttribute('width');

type RenderWithGlobalSettingsArgs = {
  readonly initialSettings: GlobalSettingsState;
};

const renderWithGlobalSettings = ({
  initialSettings,
}: RenderWithGlobalSettingsArgs) => {
  const router = createMemoryRouter(
    [
      {
        element: (
          <AppConfigProvider getNavigationItems={getFixtureNavigationItems}>
            <GlobalSettingsProvider initialSettings={initialSettings}>
              <AppNavigation />
            </GlobalSettingsProvider>
          </AppConfigProvider>
        ),
        path: '/',
      },
      {
        action: async () => {
          return;
        },
        path: '/_action/persist-cookie',
      },
    ],
    {
      initialEntries: ['/'],
    },
  );

  return render(<RouterProvider router={router} />);
};

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  setPreferenceMock.mockReset();
  useThemeMock.mockReset();
  useThemeMock.mockReturnValue({
    isDarkMode: false,
    preference: 'light',
    setPreference: setPreferenceMock,
  });
});

describe('AppNavigation', () => {
  it('renders the configured route links and theme toggle', () => {
    renderWithGlobalSettings({
      initialSettings: {
        grouping: {},
        navigation: {
          size: 'medium',
        },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /Dark Mode/i }));

    expect(screen.getByTestId('main-navigation')).toBeDefined();
    expect(screen.getByRole('link', { name: /Home/i })).toBeDefined();
    expect(
      screen.getByRole('link', { name: /Enterprise Orders/i }),
    ).toBeDefined();
    expect(setPreferenceMock).toHaveBeenCalledExactlyOnceWith('dark');
  });

  it('renders as a permanent aside with no dismiss control', () => {
    renderWithGlobalSettings({
      initialSettings: {
        grouping: {},
        navigation: {
          size: 'medium',
        },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      },
    });

    expect(screen.getByTestId('side-panel').tagName).toBe('ASIDE');
    expect(
      screen.queryByRole('button', { name: /Close navigation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /pin navigation/i }),
    ).toBeNull();
  });

  it('uses compact density from global settings preference', () => {
    renderWithGlobalSettings({
      initialSettings: {
        grouping: {},
        navigation: {
          size: 'compact',
        },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      },
    });

    expect(screen.getByRole('button', { name: /Dark Mode/i })).toBeDefined();
    expect(screen.getByRole('link', { name: /Home/i })).toBeDefined();
  });

  it.each([
    { collapsed: 'expanded', iconWidth: '14', size: 'compact' },
    { collapsed: 'collapsed', iconWidth: '14', size: 'compact' },
    { collapsed: 'expanded', iconWidth: '16', size: 'small' },
    { collapsed: 'collapsed', iconWidth: '16', size: 'small' },
    { collapsed: 'expanded', iconWidth: '20', size: 'medium' },
    { collapsed: 'collapsed', iconWidth: '20', size: 'medium' },
    { collapsed: 'expanded', iconWidth: '20', size: 'large' },
    { collapsed: 'collapsed', iconWidth: '20', size: 'large' },
  ] as const)(
    'draws the $collapsed toggle icon at the link icon size when $size',
    ({ collapsed, iconWidth, size }) => {
      renderWithGlobalSettings({
        initialSettings: {
          grouping: {},
          navigation: { collapsed, size },
          pinning: {},
          tableDisplay: {},
          tablePanel: {},
        },
      });

      const toggle = screen.getByRole('button', {
        name: /(Collapse|Expand) navigation/i,
      });

      expect(getIconWidth(toggle)).toBe(iconWidth);
      expect(getIconWidth(screen.getByRole('link', { name: /Home/i }))).toBe(
        iconWidth,
      );
    },
  );

  it('starts collapsed when global collapsed preference is selected', () => {
    renderWithGlobalSettings({
      initialSettings: {
        grouping: {},
        navigation: {
          collapsed: 'collapsed',
          size: 'medium',
        },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      },
    });

    expect(
      screen.getByRole('button', { name: /Expand navigation/i }),
    ).toBeDefined();
  });

  it('collapses and expands the navigation panel', () => {
    renderWithGlobalSettings({
      initialSettings: {
        grouping: {},
        navigation: { size: 'medium' },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      },
    });

    expect(screen.getByRole('link', { name: /Home/i })).toBeDefined();

    fireEvent.click(
      screen.getByRole('button', { name: /Collapse navigation/i }),
    );

    expect(
      screen.getByRole('button', { name: /Expand navigation/i }),
    ).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Expand navigation/i }));

    expect(
      screen.getByRole('button', { name: /Collapse navigation/i }),
    ).toBeDefined();
  });
});
