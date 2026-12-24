// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';

import { AppConfigProvider } from './AppConfigContext.provider';
import { useGetAppAfterContent } from './selectors/useGetAppAfterContent.hook';
import { useGetAppBeforeContent } from './selectors/useGetAppBeforeContent.hook';
import { useGetAppLogoutRoute } from './selectors/useGetAppLogoutRoute.hook';
import { useGetAppNavigationFooter } from './selectors/useGetAppNavigationFooter.hook';
import { useGetAppNavigationItems } from './selectors/useGetAppNavigationItems.hook';
import { useGetIsAuthEnabled } from './selectors/useGetIsAuthEnabled.hook';

const getFixtureNavigationItems = (
  iconSize: number,
): readonly NavbarItemConfig[] => [
  { end: true, label: `Home ${iconSize}`, to: '/', type: 'link' },
];

const ConfigProbe = () => {
  const getNavigationItems = useGetAppNavigationItems();
  const isAuthEnabled = useGetIsAuthEnabled();
  const logoutRoute = useGetAppLogoutRoute();

  return (
    <div>
      <output data-testid='items'>
        {getNavigationItems(24)
          .map((item) => item.label)
          .join('|')}
      </output>
      <output data-testid='auth'>{String(isAuthEnabled)}</output>
      <output data-testid='logout'>{logoutRoute}</output>
    </div>
  );
};

const SlotProbe = () => (
  <div>
    <output data-testid='after'>{useGetAppAfterContent()}</output>
    <output data-testid='before'>{useGetAppBeforeContent()}</output>
    <output data-testid='footer'>{useGetAppNavigationFooter()}</output>
  </div>
);

afterEach(() => {
  cleanup();
});

describe('AppConfigProvider', () => {
  it('publishes the app-supplied navigation items to its descendants', () => {
    render(
      <AppConfigProvider getNavigationItems={getFixtureNavigationItems}>
        <ConfigProbe />
      </AppConfigProvider>,
    );

    expect(screen.getByTestId('items').textContent).toBe('Home 24');
  });

  it('treats an app as session-less and defaults the logout route', () => {
    render(
      <AppConfigProvider getNavigationItems={getFixtureNavigationItems}>
        <ConfigProbe />
      </AppConfigProvider>,
    );

    expect(screen.getByTestId('auth').textContent).toBe('false');
    expect(screen.getByTestId('logout').textContent).toBe('/logout');
  });

  it('carries the app overrides when they are supplied', () => {
    render(
      <AppConfigProvider
        getNavigationItems={getFixtureNavigationItems}
        isAuthEnabled
        logoutRoute='/auth/sign-out'
      >
        <ConfigProbe />
      </AppConfigProvider>,
    );

    expect(screen.getByTestId('auth').textContent).toBe('true');
    expect(screen.getByTestId('logout').textContent).toBe('/auth/sign-out');
  });

  it('publishes the content slots the app supplies', () => {
    render(
      <AppConfigProvider
        afterContent='After'
        beforeContent='Before'
        getNavigationItems={getFixtureNavigationItems}
        navigationFooter='Footer'
      >
        <SlotProbe />
      </AppConfigProvider>,
    );

    expect(screen.getByTestId('after').textContent).toBe('After');
    expect(screen.getByTestId('before').textContent).toBe('Before');
    expect(screen.getByTestId('footer').textContent).toBe('Footer');
  });

  it('leaves every content slot empty by default', () => {
    render(
      <AppConfigProvider getNavigationItems={getFixtureNavigationItems}>
        <SlotProbe />
      </AppConfigProvider>,
    );

    expect(screen.getByTestId('after').childNodes).toHaveLength(0);
    expect(screen.getByTestId('before').childNodes).toHaveLength(0);
    expect(screen.getByTestId('footer').childNodes).toHaveLength(0);
  });
});
