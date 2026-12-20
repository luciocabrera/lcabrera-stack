// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type { ThemeMode } from '#ui/types/theme.types';

const { useLoaderDataMock } = vi.hoisted(() => ({
  useLoaderDataMock: vi.fn(),
}));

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
};

vi.mock('react-router', async () => {
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    useLoaderData: useLoaderDataMock,
  };
});

vi.mock('#ui/contexts/ThemeContext', () => ({
  ThemeProvider: ({
    appId = 'none',
    children,
    defaultTheme,
    initialTheme = 'none',
    isThemeFixed,
  }: MockThemeProviderProps) => (
    <div
      data-app-id={appId}
      data-default-theme={defaultTheme}
      data-initial-theme={initialTheme}
      data-testid='theme-provider'
      data-theme-fixed={String(isThemeFixed)}
    >
      {children}
    </div>
  ),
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

import { useLocale } from '#ui/hooks/useLocale.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { AppProviders } from './AppProviders.component';

const AcceptLabel = () => <p>{useTranslations().common.accept}</p>;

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

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  useLoaderDataMock.mockReset();
  useLoaderDataMock.mockReturnValue({ globalSettings, theme: 'dark' });
});

describe('AppProviders', () => {
  it('forwards a fixed theme to the ThemeProvider', () => {
    render(
      <AppProviders isThemeFixed>
        <div>Child</div>
      </AppProviders>,
    );

    expect(screen.getByTestId('theme-provider').dataset.themeFixed).toBe(
      'true',
    );
  });

  it('nests ThemeProvider > GlobalSettingsProvider > NotificationProvider > children', () => {
    render(
      <AppProviders>
        <div data-testid='child'>Child</div>
      </AppProviders>,
    );

    const themeProvider = screen.getByTestId('theme-provider');
    const globalSettingsProvider = screen.getByTestId(
      'global-settings-provider',
    );
    const notificationProvider = screen.getByTestId('notification-provider');

    expect(themeProvider.contains(globalSettingsProvider)).toBe(true);
    expect(globalSettingsProvider.contains(notificationProvider)).toBe(true);
    expect(screen.getByTestId('child').textContent).toBe('Child');
  });

  it('seeds the providers from the root loader rather than from props', () => {
    render(
      <AppProviders>
        <div />
      </AppProviders>,
    );

    expect(screen.getByTestId('theme-provider').dataset.initialTheme).toBe(
      'dark',
    );
    expect(
      screen.getByTestId('global-settings-provider').dataset.initialSettings,
    ).toBe(JSON.stringify(globalSettings));
  });

  it('forwards appId to both cookie-scoped providers and defaults the theme to light', () => {
    render(
      <AppProviders appId='showcase'>
        <div />
      </AppProviders>,
    );

    const themeProvider = screen.getByTestId('theme-provider');

    expect(themeProvider.dataset.defaultTheme).toBe('light');
    expect(themeProvider.dataset.appId).toBe('showcase');
    expect(screen.getByTestId('global-settings-provider').dataset.appId).toBe(
      'showcase',
    );
  });

  it('hands its translations to the tree below', () => {
    render(
      <AppProviders translations={{ common: { accept: 'Aceptar' } }}>
        <AcceptLabel />
      </AppProviders>,
    );

    expect(screen.getByText('Aceptar')).toBeDefined();
  });

  it.each([
    { expected: 'nl', language: 'nl', locale: undefined },
    { expected: 'nl-BE', language: 'nl', locale: 'nl-BE' },
    { expected: 'en-GB', language: 'en', locale: 'en-GB' },
    { expected: 'en-US', language: 'en', locale: undefined },
    { expected: 'en-US', language: undefined, locale: undefined },
  ])(
    'writes in $expected for language $language and locale $locale',
    ({ expected, language, locale }) => {
      useLoaderDataMock.mockReturnValue({ language });

      render(
        <AppProviders locale={locale}>
          <LocaleName />
        </AppProviders>,
      );

      expect(screen.getByText(expected)).toBeDefined();
    },
  );

  it('falls back to defaultTheme on a root route with no loader data', () => {
    useLoaderDataMock.mockReturnValue(undefined);

    render(
      <AppProviders defaultTheme='dark'>
        <div />
      </AppProviders>,
    );

    const themeProvider = screen.getByTestId('theme-provider');

    expect(themeProvider.dataset.defaultTheme).toBe('dark');
    expect(themeProvider.dataset.initialTheme).toBe('none');
    expect(
      screen.getByTestId('global-settings-provider').dataset.initialSettings,
    ).toBeUndefined();
  });
});
