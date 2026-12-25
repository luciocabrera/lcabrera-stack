// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { AppContentSlots } from '#ui/contexts/AppConfigContext/AppConfigContext.types';
import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';

import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

vi.mock('react-router', async () => {
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    Outlet: () => <div data-testid='outlet'>Outlet</div>,
  };
});

vi.mock('#ui/components/AppNavigation', () => ({
  AppNavigation: () => (
    <nav data-testid='app-navigation'>
      <button type='button'>Navigation control</button>
    </nav>
  ),
}));

vi.mock('#ui/components/NotificationCenter', () => ({
  NotificationCenter: () => (
    <div data-testid='notification-center'>Notifications</div>
  ),
}));

import { AppShell } from './AppShell.component';

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type RenderShellArgs = AppContentSlots & {
  readonly translations?: TranslationOverrides;
};

const renderShell = ({ translations, ...slots }: RenderShellArgs = {}) =>
  render(
    <MemoryRouter>
      <AppConfigProvider getNavigationItems={() => []} {...slots}>
        <TranslationsProvider translations={translations}>
          <AppShell />
        </TranslationsProvider>
      </AppConfigProvider>
    </MemoryRouter>,
  );

const getSkipLink = () =>
  screen.getByRole('link', { name: 'Skip to main content' });

const slot = (testId: string): ReactNode => (
  <p data-testid={testId}>{testId}</p>
);

describe('AppShell', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the navigation, the routed outlet and the notification center', () => {
    renderShell();

    expect(screen.getByTestId('app-navigation').textContent).toBe(
      'Navigation control',
    );
    expect(screen.getByTestId('outlet').textContent).toBe('Outlet');
    expect(screen.getByTestId('notification-center').textContent).toBe(
      'Notifications',
    );
  });

  it('exposes routed content as the one main landmark', () => {
    renderShell();

    const main = screen.getByRole('main');

    expect(main.contains(screen.getByTestId('outlet'))).toBe(true);
    expect(document.querySelectorAll('main')).toHaveLength(1);
  });

  it('makes the skip link the first tab stop, ahead of the navigation', () => {
    renderShell();

    expect(document.querySelector(TABBABLE)).toBe(getSkipLink());
  });

  it('points the skip link at main, which takes focus without joining the tab order', () => {
    renderShell();

    const main = screen.getByRole('main');

    expect(main.id).not.toBe('');
    expect(getSkipLink().getAttribute('href')).toBe(`#${main.id}`);
    expect(main.tabIndex).toBe(-1);
  });

  it('moves focus to main when the skip link is activated', () => {
    renderShell();

    getSkipLink().focus();
    fireEvent.click(getSkipLink());

    expect(document.activeElement).toBe(screen.getByRole('main'));
  });

  it('reads the skip link text from the translations', () => {
    renderShell({
      translations: { navigation: { skipToContent: 'Zum Inhalt springen' } },
    });

    expect(
      screen.getByRole('link', { name: 'Zum Inhalt springen' }),
    ).toBeDefined();
    expect(
      screen.queryByRole('link', { name: 'Skip to main content' }),
    ).toBeNull();
  });

  it('renders the before and after slots on either side of main, outside it', () => {
    renderShell({
      afterContent: slot('after'),
      beforeContent: slot('before'),
    });

    const main = screen.getByRole('main');
    const before = screen.getByTestId('before');
    const after = screen.getByTestId('after');

    expect(before.nextElementSibling).toBe(main);
    expect(main.nextElementSibling).toBe(after);
    expect(main.contains(before)).toBe(false);
    expect(main.contains(after)).toBe(false);
  });

  it('renders nothing beside main when the slots are empty', () => {
    renderShell({ afterContent: false, beforeContent: undefined });

    expect(screen.getByRole('main').parentElement?.childElementCount).toBe(1);
  });

  it('adds only the skip link ahead of the layout when no slot is given', () => {
    renderShell();

    const layout = screen.getByTestId('app-navigation').parentElement;

    expect(layout?.previousElementSibling).toBe(getSkipLink());
    expect(layout?.nextElementSibling).toBe(
      screen.getByTestId('notification-center'),
    );
    expect(screen.getByRole('main').parentElement?.childElementCount).toBe(1);
  });
});
