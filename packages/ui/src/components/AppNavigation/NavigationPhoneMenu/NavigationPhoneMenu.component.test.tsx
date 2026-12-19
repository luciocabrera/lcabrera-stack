// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';

import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';

import { NavigationPhoneMenu } from './NavigationPhoneMenu.component';

const getNavigationItems = (): readonly NavbarItemConfig[] => [
  { end: true, label: 'Home', to: '/', type: 'link' },
  { label: 'Orders', to: '/orders', type: 'link' },
];

const App = () => (
  <AppConfigProvider getNavigationItems={getNavigationItems} isAuthEnabled>
    <GlobalSettingsProvider
      initialSettings={{
        grouping: {},
        navigation: { collapsed: 'collapsed', size: 'compact' },
        pinning: {},
        tableDisplay: {},
        tablePanel: {},
      }}
    >
      <NavigationPhoneMenu />
      <Link to='/orders'>Page link</Link>
    </GlobalSettingsProvider>
  </AppConfigProvider>
);

const renderApp = () => {
  const router = createMemoryRouter([{ element: <App />, path: '*' }]);

  render(<RouterProvider router={router} />);

  return router;
};

const CROSS_PATH = 'path[d="M18 6 6 18"]';

const getToggle = () => screen.getByRole('button', { name: 'Main navigation' });

const openMenu = () => {
  fireEvent.click(getToggle());

  return screen.getByTestId('main-navigation');
};

const expectClosed = () => {
  expect(screen.queryByTestId('main-navigation')).toBeNull();
  expect(getToggle().getAttribute('aria-expanded')).toBe('false');
};

afterEach(cleanup);

describe('NavigationPhoneMenu', () => {
  it('starts closed and opens the menu its button points at', () => {
    renderApp();
    expectClosed();
    expect(getToggle().hasAttribute('aria-controls')).toBe(false);

    const menu = openMenu();
    const menuId = getToggle().getAttribute('aria-controls') ?? '';

    expect(getToggle().getAttribute('aria-expanded')).toBe('true');
    expect(
      document.querySelector(`#${CSS.escape(menuId)}`)?.contains(menu),
    ).toBe(true);
  });

  it('shows the labels even when the reader keeps the sidebar collapsed', () => {
    renderApp();
    openMenu();

    expect(screen.getByRole('link', { name: 'Orders' }).ariaLabel).toBeNull();
    expect(screen.getByRole('button', { name: 'Log out' })).not.toBeNull();
  });

  it('shows a menu icon while closed and a cross while open', () => {
    renderApp();
    expect(getToggle().querySelector(CROSS_PATH)).toBeNull();

    openMenu();
    expect(getToggle().querySelector(CROSS_PATH)).not.toBeNull();
  });

  it('closes from its own button', () => {
    renderApp();
    openMenu();
    fireEvent.click(getToggle());

    expectClosed();
  });

  it('closes on Escape and puts focus back on the button', () => {
    renderApp();
    openMenu();
    screen.getByRole('link', { name: 'Home' }).focus();

    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(screen.getByTestId('main-navigation')).not.toBeNull();

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expectClosed();
    expect(document.activeElement).toBe(getToggle());
  });

  it('leaves the focus alone on Escape while it is closed', () => {
    renderApp();
    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(document.activeElement).toBe(document.body);
  });

  it('closes on a click outside, and stays open on a click inside', () => {
    renderApp();
    fireEvent.mouseDown(openMenu());
    expect(screen.getByTestId('main-navigation')).not.toBeNull();

    fireEvent.mouseDown(screen.getByTestId('navigation-phone-overlay'));

    expectClosed();
    expect(screen.queryByTestId('navigation-phone-overlay')).toBeNull();
  });

  it('closes when the focus moves on to the page', () => {
    renderApp();
    openMenu();

    fireEvent.focusIn(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByTestId('main-navigation')).not.toBeNull();

    fireEvent.focusIn(screen.getByRole('link', { name: 'Page link' }));

    expectClosed();
  });

  it('closes on the way to another page and stays closed on the way back', async () => {
    const router = renderApp();
    openMenu();
    fireEvent.click(screen.getByRole('link', { name: 'Orders' }));

    await expect.poll(() => router.state.location.pathname).toBe('/orders');
    await expect.poll(() => screen.queryByTestId('main-navigation')).toBeNull();

    await router.navigate(-1);
    await expect.poll(() => router.state.location.pathname).toBe('/');

    expectClosed();
  });
});
