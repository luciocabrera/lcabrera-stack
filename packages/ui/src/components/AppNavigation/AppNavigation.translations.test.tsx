// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';

import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { ThemeProvider } from '#ui/contexts/ThemeContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';

import { AppNavigation } from './AppNavigation.component';

vi.unmock('#ui/hooks/useTheme.hook');

vi.mock('#ui/utils/theme', async (importOriginal) => ({
  ...(await importOriginal<typeof import('#ui/utils/theme')>()),
  setThemeCookie: vi.fn(),
}));

const getNavigationItems = (): readonly NavbarItemConfig[] => [
  { label: 'Orders', to: '/orders', type: 'link' },
];

const TranslatedNavigation = () => (
  <AppConfigProvider
    getNavigationItems={getNavigationItems}
    isAuthEnabled
    logoutRoute='/logout'
  >
    <ThemeProvider>
      <GlobalSettingsProvider>
        <TranslationsProvider translations={markTranslations()}>
          <AppNavigation />
        </TranslationsProvider>
      </GlobalSettingsProvider>
    </ThemeProvider>
  </AppConfigProvider>
);

const renderNavigation = () => {
  const Stub = createRoutesStub([
    { Component: TranslatedNavigation, path: '/' },
    { action: () => new Response(), path: '/_action/persist-cookie' },
  ]);

  return render(<Stub />);
};

afterEach(cleanup);

describe('AppNavigation translations', () => {
  it('leaves only the app own link names unmarked, expanded and collapsed', async () => {
    const { container } = renderNavigation();

    expect(listUnmarkedTexts(container)).toStrictEqual(['Orders']);

    fireEvent.click(
      screen.getByRole('button', { name: '«Collapse navigation»' }),
    );

    expect(
      await screen.findByRole('button', { name: '«Expand navigation»' }),
    ).toBeDefined();
    expect(new Set(listUnmarkedTexts(container))).toStrictEqual(
      new Set(['Orders']),
    );
  });

  it('names the theme the button switches to', () => {
    renderNavigation();

    fireEvent.click(screen.getByRole('button', { name: '«Dark Mode»' }));

    expect(screen.getByRole('button', { name: '«Light Mode»' })).toBeDefined();
  });
});
