// @vitest-environment jsdom

import type { ReactNode } from 'react';
import type { RouteObject } from 'react-router';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { use } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { ThemeMode, ThemePreference } from '#ui/types/theme.types';

import type { AppProvidersLoaderData } from './AppProviders.types';

type MockGlobalSettingsProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly initialSettings?: GlobalSettingsState;
};

type MockNotificationProviderProps = {
  readonly children: ReactNode;
};

type MockThemeProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeMode;
  readonly initialTheme?: 'none' | ThemeMode;
  readonly isThemeFixed?: boolean;
  readonly onThemeChange?: (preference: ThemePreference) => void;
};

vi.mock('#ui/contexts/ThemeContext', () => ({
  ThemeProvider: ({
    appId = 'none',
    children,
    defaultTheme,
    initialTheme = 'none',
    isThemeFixed,
    onThemeChange,
  }: MockThemeProviderProps) => {
    const handleSaveDark = () => onThemeChange?.('dark');

    return (
      <div
        data-app-id={appId}
        data-default-theme={defaultTheme}
        data-initial-theme={initialTheme}
        data-testid='theme-provider'
        data-theme-fixed={String(isThemeFixed)}
      >
        <button onClick={handleSaveDark} type='button'>
          save-dark
        </button>
        {children}
      </div>
    );
  },
}));

vi.mock('#ui/contexts/GlobalSettingsContext', () => ({
  GlobalSettingsProvider: ({
    appId = 'none',
    children,
    initialSettings,
  }: MockGlobalSettingsProviderProps) => (
    <div
      data-app-id={appId}
      data-initial-settings={JSON.stringify(initialSettings)}
      data-testid='global-settings-provider'
    >
      {children}
    </div>
  ),
}));

vi.mock('#ui/contexts/NotificationContext', () => ({
  NotificationProvider: ({ children }: MockNotificationProviderProps) => (
    <div data-testid='notification-provider'>{children}</div>
  ),
}));

import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';
import { useLocale } from '#ui/hooks/useLocale.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { AppProviders } from './AppProviders.component';

const AcceptLabel = () => <p>{useTranslations().common.accept}</p>;

const TableDefaultsText = () => (
  <p>{JSON.stringify(use(TableDefaultsContext))}</p>
);

const LocaleName = () => <p>{useLocale()}</p>;

const globalSettings: GlobalSettingsState = {
  grouping: {},
  navigation: {
    collapsed: 'expanded',
    size: 'medium',
  },
  pinning: {},
  tableDisplay: {},
  tablePanel: {},
};

type RenderInRouteArgs = {
  readonly element: ReactNode;
  readonly nested?: RouteArgs;
  readonly root?: RouteArgs;
};

type RouteArgs = {
  readonly data?: AppProvidersLoaderData;
  readonly id: string;
};

const toRoute = ({ data, id }: RouteArgs) =>
  data === undefined ? { id } : { id, loader: () => data };

const renderInRoute = ({
  element,
  nested,
  root = { data: { globalSettings, theme: 'dark' }, id: 'root' },
}: RenderInRouteArgs) => {
  const routes: RouteObject[] = [
    {
      ...toRoute(root),
      path: '/',
      ...(nested === undefined
        ? { element }
        : { children: [{ ...toRoute(nested), element, path: 'admin' }] }),
    },
  ];

  render(
    <RouterProvider
      router={createMemoryRouter(routes, {
        initialEntries: [nested === undefined ? '/' : '/admin'],
      })}
    />,
  );
};

afterEach(() => {
  cleanup();
});

describe('AppProviders', () => {
  it.each([
    {
      expected: '{"quickActions":["view"]}',
      tableDefaults: { quickActions: ['view'] },
    },
    { expected: '{}', tableDefaults: undefined },
  ] as const)(
    'gives every table $expected to start from',
    async ({ expected, tableDefaults }) => {
      renderInRoute({
        element: (
          <AppProviders tableDefaults={tableDefaults}>
            <TableDefaultsText />
          </AppProviders>
        ),
      });

      expect(await screen.findByText(expected)).toBeTruthy();
    },
  );

  it('forwards a fixed theme to the ThemeProvider', async () => {
    renderInRoute({
      element: (
        <AppProviders isThemeFixed>
          <div>Child</div>
        </AppProviders>
      ),
    });

    const themeProvider = await screen.findByTestId('theme-provider');

    expect(themeProvider.dataset.themeFixed).toBe('true');
  });

  it('forwards onThemeChange to the ThemeProvider', async () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();

    renderInRoute({
      element: (
        <AppProviders onThemeChange={onThemeChange}>
          <div>Child</div>
        </AppProviders>
      ),
    });

    fireEvent.click(await screen.findByRole('button', { name: 'save-dark' }));

    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('dark');
  });

  it('nests ThemeProvider > GlobalSettingsProvider > NotificationProvider > children', async () => {
    renderInRoute({
      element: (
        <AppProviders>
          <div data-testid='child'>Child</div>
        </AppProviders>
      ),
    });

    const themeProvider = await screen.findByTestId('theme-provider');
    const globalSettingsProvider = screen.getByTestId(
      'global-settings-provider',
    );
    const notificationProvider = screen.getByTestId('notification-provider');

    expect(themeProvider.contains(globalSettingsProvider)).toBe(true);
    expect(globalSettingsProvider.contains(notificationProvider)).toBe(true);
    expect(screen.getByTestId('child').textContent).toBe('Child');
  });

  it.each([
    {
      nested: undefined,
      root: { globalSettings, language: 'nl', theme: 'dark' },
      where: 'in the root route',
    },
    {
      nested: { id: 'routes/admin' },
      root: { globalSettings, language: 'nl', theme: 'dark' },
      where: 'in a nested route with no loader',
    },
    {
      nested: { data: {}, id: 'routes/admin' },
      root: { globalSettings, language: 'nl', theme: 'dark' },
      where: 'in a nested route whose loader returns none of them',
    },
    {
      nested: {
        data: { globalSettings, language: 'nl', theme: 'dark' },
        id: 'routes/admin',
      },
      root: {},
      where: 'in a nested route, under a root loader that returns none of them',
    },
    {
      nested: {
        data: { globalSettings, language: 'nl', theme: 'light' },
        id: 'routes/admin',
      },
      root: { theme: 'dark' },
      where:
        'in a nested route, under a root loader that returns only the theme',
    },
  ] satisfies readonly {
    readonly nested: RouteArgs | undefined;
    readonly root: AppProvidersLoaderData;
    readonly where: string;
  }[])(
    'takes each value from the root loader first, and from its own route otherwise, when rendered $where',
    async ({ nested, root }) => {
      renderInRoute({
        element: (
          <AppProviders>
            <LocaleName />
          </AppProviders>
        ),
        nested,
        root: { data: root, id: 'root' },
      });

      const themeProvider = await screen.findByTestId('theme-provider');

      expect(themeProvider.dataset.initialTheme).toBe('dark');
      expect(
        screen.getByTestId('global-settings-provider').dataset.initialSettings,
      ).toBe(JSON.stringify(globalSettings));
      expect(screen.getByText('nl')).toBeDefined();
    },
  );

  it('reads the loader of the route it is rendered in when no route has the id root', async () => {
    renderInRoute({
      element: (
        <AppProviders>
          <LocaleName />
        </AppProviders>
      ),
      root: { data: { language: 'nl', theme: 'dark' }, id: 'app' },
    });

    const themeProvider = await screen.findByTestId('theme-provider');

    expect(themeProvider.dataset.initialTheme).toBe('dark');
    expect(screen.getByText('nl')).toBeDefined();
  });

  it('forwards appId to both cookie-scoped providers and defaults the theme to light', async () => {
    renderInRoute({
      element: (
        <AppProviders appId='showcase'>
          <div />
        </AppProviders>
      ),
    });

    const themeProvider = await screen.findByTestId('theme-provider');

    expect(themeProvider.dataset.defaultTheme).toBe('light');
    expect(themeProvider.dataset.appId).toBe('showcase');
    expect(screen.getByTestId('global-settings-provider').dataset.appId).toBe(
      'showcase',
    );
  });

  it('hands its translations to the tree below', async () => {
    renderInRoute({
      element: (
        <AppProviders translations={{ common: { accept: 'Aceptar' } }}>
          <AcceptLabel />
        </AppProviders>
      ),
    });

    expect(await screen.findByText('Aceptar')).toBeDefined();
  });

  it.each([
    { expected: 'nl', language: 'nl', locale: undefined },
    { expected: 'nl-BE', language: 'nl', locale: 'nl-BE' },
    { expected: 'en-GB', language: 'en', locale: 'en-GB' },
    { expected: 'en-US', language: 'en', locale: undefined },
    { expected: 'en-US', language: undefined, locale: undefined },
  ])(
    'writes in $expected for language $language and locale $locale',
    async ({ expected, language, locale }) => {
      renderInRoute({
        element: (
          <AppProviders locale={locale}>
            <LocaleName />
          </AppProviders>
        ),
        root: { data: { language }, id: 'root' },
      });

      expect(await screen.findByText(expected)).toBeDefined();
    },
  );

  it('falls back to defaultTheme on a root route with no loader', async () => {
    renderInRoute({
      element: (
        <AppProviders defaultTheme='dark'>
          <div />
        </AppProviders>
      ),
      root: { id: 'root' },
    });

    const themeProvider = await screen.findByTestId('theme-provider');

    expect(themeProvider.dataset.defaultTheme).toBe('dark');
    expect(themeProvider.dataset.initialTheme).toBe('none');
    expect(
      screen.getByTestId('global-settings-provider').dataset.initialSettings,
    ).toBeUndefined();
  });
});
