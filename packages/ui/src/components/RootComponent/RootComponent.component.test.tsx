// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';
import type { ThemeMode, ThemePreference } from '#ui/types/theme.types';

type MockAppConfigProviderProps = {
  readonly afterContent?: ReactNode;
  readonly beforeContent?: ReactNode;
  readonly children: ReactNode;
  readonly getNavigationItems: (iconSize: number) => readonly unknown[];
  readonly isAuthEnabled?: boolean;
  readonly logoutRoute?: string;
  readonly navigationFooter?: ReactNode;
};

type MockAppProvidersProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeMode;
  readonly isThemeFixed?: boolean;
  readonly locale?: string;
  readonly onThemeChange?: (preference: ThemePreference) => void;
};

vi.mock('#ui/contexts/AppConfigContext', () => ({
  AppConfigProvider: ({
    afterContent,
    beforeContent,
    children,
    getNavigationItems,
    isAuthEnabled,
    logoutRoute = 'none',
    navigationFooter,
  }: MockAppConfigProviderProps) => (
    <div
      data-auth={String(isAuthEnabled)}
      data-items={String(getNavigationItems(24).length)}
      data-logout={logoutRoute}
      data-testid='app-config'
    >
      <div data-testid='after-content'>{afterContent}</div>
      <div data-testid='before-content'>{beforeContent}</div>
      <div data-testid='navigation-footer'>{navigationFooter}</div>
      {children}
    </div>
  ),
}));

vi.mock('#ui/components/AppProviders', () => ({
  AppProviders: ({
    appId = 'none',
    children,
    defaultTheme,
    isThemeFixed,
    locale,
    onThemeChange,
  }: MockAppProvidersProps) => {
    const handleSaveDark = () => onThemeChange?.('dark');

    return (
      <div
        data-app-id={appId}
        data-default-theme={defaultTheme}
        data-locale={locale}
        data-testid='app-providers'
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

vi.mock('#ui/components/AppShell', () => ({
  AppShell: () => <div data-testid='app-shell'>AppShell</div>,
}));

import { RootComponent } from './RootComponent.component';

const getFixtureNavigationItems = (): readonly NavbarItemConfig[] => [
  { end: true, label: 'Home', to: '/', type: 'link' },
];

afterEach(() => {
  cleanup();
});

describe('RootComponent', () => {
  it('forwards the app id and default theme to the app-wide providers', () => {
    render(
      <RootComponent
        appId='showcase'
        defaultTheme='dark'
        getNavigationItems={getFixtureNavigationItems}
      />,
    );

    const appProviders = screen.getByTestId('app-providers');

    expect(appProviders.dataset.appId).toBe('showcase');
    expect(appProviders.dataset.defaultTheme).toBe('dark');
  });

  it('forwards a fixed theme to the app-wide providers', () => {
    render(
      <RootComponent
        getNavigationItems={getFixtureNavigationItems}
        isThemeFixed
      />,
    );

    expect(screen.getByTestId('app-providers').dataset.themeFixed).toBe('true');
  });

  it('forwards onThemeChange to the app-wide providers', () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();

    render(
      <RootComponent
        getNavigationItems={getFixtureNavigationItems}
        onThemeChange={onThemeChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'save-dark' }));

    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('dark');
  });

  it('forwards the locale to the app-wide providers', () => {
    render(
      <RootComponent
        getNavigationItems={getFixtureNavigationItems}
        locale='en-GB'
      />,
    );

    expect(screen.getByTestId('app-providers').dataset.locale).toBe('en-GB');
  });

  it('renders the shell inside both providers', () => {
    render(<RootComponent getNavigationItems={getFixtureNavigationItems} />);

    const appConfig = screen.getByTestId('app-config');
    const appProviders = screen.getByTestId('app-providers');

    expect(appConfig.contains(appProviders)).toBe(true);
    expect(appProviders.contains(screen.getByTestId('app-shell'))).toBe(true);
  });

  it('publishes the app navigation items and defaults to a session-less app', () => {
    render(<RootComponent getNavigationItems={getFixtureNavigationItems} />);

    const appConfig = screen.getByTestId('app-config');

    expect(appConfig.dataset.items).toBe('1');
    expect(appConfig.dataset.auth).toBe('false');
    expect(appConfig.dataset.logout).toBe('none');
  });

  it('forwards the session configuration when the app declares one', () => {
    render(
      <RootComponent
        getNavigationItems={getFixtureNavigationItems}
        isAuthEnabled
        logoutRoute='/auth/sign-out'
      />,
    );

    const appConfig = screen.getByTestId('app-config');

    expect(appConfig.dataset.auth).toBe('true');
    expect(appConfig.dataset.logout).toBe('/auth/sign-out');
  });

  it('defaults the theme to light', () => {
    render(<RootComponent getNavigationItems={getFixtureNavigationItems} />);

    expect(screen.getByTestId('app-providers').dataset.defaultTheme).toBe(
      'light',
    );
  });

  it('hands the content slots to the shell configuration', () => {
    render(
      <RootComponent
        afterContent='After'
        beforeContent='Before'
        getNavigationItems={getFixtureNavigationItems}
        navigationFooter='Footer'
      />,
    );

    expect(screen.getByTestId('after-content').textContent).toBe('After');
    expect(screen.getByTestId('before-content').textContent).toBe('Before');
    expect(screen.getByTestId('navigation-footer').textContent).toBe('Footer');
  });
});
