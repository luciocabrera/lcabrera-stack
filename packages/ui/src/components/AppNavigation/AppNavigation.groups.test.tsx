// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';
import type { GlobalNavigationPreferences } from '#ui/types/globalSettings.types';

import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import {
  getGlobalSettingsFromCookie,
  GLOBAL_SETTINGS_COOKIE_KEY,
} from '#ui/utils/globalSettings';

import { AppNavigation } from './AppNavigation.component';

const EMPTY_SETTINGS = {
  grouping: {},
  navigation: {},
  pinning: {},
  tableDisplay: {},
  tablePanel: {},
};

const ITEMS: readonly NavbarItemConfig[] = [
  { end: true, label: 'Home', to: '/', type: 'link' },
  {
    id: 'content',
    items: [
      { label: 'Pages', to: '/pages', type: 'link' },
      { label: 'Pictures', to: '/pictures', type: 'link' },
    ],
    label: 'Content',
    type: 'group',
  },
  {
    id: 'admin',
    isInitiallyOpen: false,
    items: [{ label: 'Users', to: '/users', type: 'link' }],
    label: 'Administration',
    type: 'group',
  },
  { id: 'none', items: [], label: 'Empty', type: 'group' },
  {
    id: 'help',
    isCollapsible: false,
    items: [{ label: 'Guide', to: '/guide', type: 'link' }],
    label: 'Help',
    type: 'group',
  },
];

type SetupArgs = {
  readonly items?: readonly NavbarItemConfig[];
  readonly navigation?: GlobalNavigationPreferences;
  readonly path?: string;
};

const setup = ({
  items = ITEMS,
  navigation = {},
  path = '/',
}: SetupArgs = {}) => {
  const persist = vi.fn<(entries: string) => void>();
  const router = createMemoryRouter(
    [
      {
        action: async ({ request }) => {
          const form = await request.formData();
          const entries = form.get('entries');
          persist(typeof entries === 'string' ? entries : '');

          return null;
        },
        path: '/_action/persist-cookie',
      },
      {
        element: (
          <AppConfigProvider getNavigationItems={() => items}>
            <GlobalSettingsProvider
              initialSettings={{ ...EMPTY_SETTINGS, navigation }}
            >
              <AppNavigation />
            </GlobalSettingsProvider>
          </AppConfigProvider>
        ),
        path: '*',
      },
    ],
    { initialEntries: [path] },
  );

  return { persist, router, ui: <RouterProvider router={router} /> };
};

const renderNavigation = (args?: SetupArgs) => {
  const { ui, ...rest } = setup(args);

  return { ...rest, ...render(ui) };
};

const getHeading = (name: string) => screen.getByRole('button', { name });

const getSidebar = () => within(screen.getByTestId('main-navigation'));

const readLinks = () =>
  getSidebar()
    .getAllByRole('link')
    .map((link) => link.getAttribute('aria-label') ?? link.textContent);

afterEach(cleanup);

describe('AppNavigation with groups', () => {
  it('draws links and groups in the given order and leaves an empty group out', () => {
    renderNavigation({ navigation: { groups: { admin: 'expanded' } } });

    expect(readLinks()).toEqual([
      'Home',
      'Pages',
      'Pictures',
      'Users',
      'Guide',
    ]);
    expect(screen.queryByText('Empty')).toBeNull();
    expect(
      within(getSidebar().getByRole('list', { name: 'Content' })).getAllByRole(
        'link',
      ),
    ).toHaveLength(2);
  });

  it('folds and unfolds the list its heading controls', () => {
    renderNavigation();
    const heading = getHeading('Content');
    const list = document.getElementById(
      heading.getAttribute('aria-controls') ?? '',
    );

    expect(heading.getAttribute('aria-expanded')).toBe('true');
    expect(list?.hidden).toBe(false);

    fireEvent.click(heading);

    expect(heading.getAttribute('aria-expanded')).toBe('false');
    expect(list?.hidden).toBe(true);
    expect(screen.queryByRole('link', { name: 'Pages' })).toBeNull();

    fireEvent.click(heading);

    expect(list?.hidden).toBe(false);
  });

  it('starts a group folded when the application asks, until the reader opens it', () => {
    renderNavigation();
    expect(screen.queryByRole('link', { name: 'Users' })).toBeNull();

    fireEvent.click(getHeading('Administration'));

    expect(screen.getByRole('link', { name: 'Users' })).toBeDefined();
  });

  it('draws a group that does not fold under a plain heading', () => {
    renderNavigation({ navigation: { groups: { help: 'collapsed' } } });

    expect(screen.queryByRole('button', { name: 'Help' })).toBeNull();
    expect(getSidebar().getByRole('list', { name: 'Help' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Guide' })).toBeDefined();
  });

  it('saves each fold by group id beside the other navigation choices', async () => {
    const { persist } = renderNavigation({
      navigation: { groups: { admin: 'expanded' }, size: 'small' },
    });

    fireEvent.click(getHeading('Content'));

    await vi.waitFor(() => {
      expect(persist).toHaveBeenCalledTimes(1);
    });

    const [entry] = JSON.parse(persist.mock.calls[0]?.[0] ?? '[]') as readonly {
      readonly key: string;
      readonly value: string;
    }[];

    expect(entry?.key).toBe(GLOBAL_SETTINGS_COOKIE_KEY);
    expect(
      getGlobalSettingsFromCookie({
        cookieString: `${entry?.key}=${encodeURIComponent(entry?.value ?? '')}`,
        fallback: EMPTY_SETTINGS,
      }).navigation,
    ).toEqual({
      groups: { admin: 'expanded', content: 'collapsed' },
      size: 'small',
    });
  });

  it('applies the saved folds in the server HTML', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(
      setup({ navigation: { groups: { content: 'collapsed' } } }).ui,
    );

    expect(
      within(host)
        .getByRole('button', { name: 'Content' })
        .getAttribute('aria-expanded'),
    ).toBe('false');
    expect(within(host).queryByRole('link', { name: 'Pages' })).toBeNull();
  });

  it('marks the heading of a folded group that holds the page, and keeps it folded', async () => {
    const { router } = renderNavigation();
    const heading = getHeading('Administration');

    expect(heading.hasAttribute('aria-current')).toBe(false);

    await act(async () => {
      await router.navigate('/users/12');
    });

    expect(heading.getAttribute('aria-current')).toBe('true');
    expect(heading.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(heading);

    expect(heading.hasAttribute('aria-current')).toBe(false);
    expect(
      screen.getByRole('link', { name: 'Users' }).getAttribute('aria-current'),
    ).toBe('page');
  });

  it('shows every link in the compact sidebar whatever is folded', () => {
    renderNavigation({
      navigation: { collapsed: 'collapsed', groups: { content: 'collapsed' } },
    });

    expect(readLinks()).toEqual([
      'Home',
      'Pages',
      'Pictures',
      'Users',
      'Guide',
    ]);
    expect(screen.queryByRole('button', { name: 'Content' })).toBeNull();
    expect(getSidebar().getByRole('list', { name: 'Content' })).toBeDefined();
  });

  it('folds the same groups in the phone menu', () => {
    renderNavigation({ navigation: { groups: { content: 'collapsed' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Main navigation' }));

    const headings = screen.getAllByRole('button', { name: 'Content' });

    expect(headings).toHaveLength(2);
    fireEvent.click(headings[0] as HTMLElement);
    expect(
      headings.map((heading) => heading.getAttribute('aria-expanded')),
    ).toEqual(['true', 'true']);
  });
});
