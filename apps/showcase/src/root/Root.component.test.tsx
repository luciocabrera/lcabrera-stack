// @vitest-environment jsdom

import type { TranslationOverrides } from '@lcabrera/ui';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

const { rootData } = vi.hoisted(() => ({
  rootData: { current: { isEvalsDashboardEnabled: false, language: 'en' } },
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();

  return {
    ...actual,
    useRouteLoaderData: (routeId: string) =>
      routeId === 'root' ? rootData.current : undefined,
  };
});

type MockRootComponentProps = {
  readonly appId?: string;
  readonly getNavigationItems: (
    iconSize: number,
  ) => readonly { readonly items?: readonly unknown[] }[];
  readonly isAuthEnabled?: boolean;
  readonly logoutRoute?: string;
  readonly translations?: TranslationOverrides;
};

vi.mock('@lcabrera/ui', () => ({
  RootComponent: ({
    appId,
    getNavigationItems,
    isAuthEnabled,
    logoutRoute,
    translations,
  }: MockRootComponentProps) => (
    <div
      data-app-id={appId}
      data-auth={String(isAuthEnabled)}
      data-cancel={translations?.common?.cancel}
      data-item-count={String(
        getNavigationItems(24).flatMap((item) => item.items ?? [item]).length,
      )}
      data-logout={logoutRoute}
      data-testid='root-component'
    />
  ),
}));

import { loadTranslations } from '@/i18n/translations';

import { Root } from './Root.component';

const countItems = (isEvalsDashboardEnabled: boolean) => {
  rootData.current = { isEvalsDashboardEnabled, language: 'en' };
  const { unmount } = render(<Root />);
  const count = Number(screen.getByTestId('root-component').dataset.itemCount);
  unmount();

  return count;
};

afterEach(() => {
  cleanup();
});

describe('Root', () => {
  it('hands the shell this app id, its route links and its session config', () => {
    render(<Root />);

    const root = screen.getByTestId('root-component');

    expect(root.dataset.appId).toBe('react-router');
    expect(root.dataset.auth).toBe('true');
    expect(root.dataset.logout).toBe('/logout');
    expect(Number(root.dataset.itemCount)).toBeGreaterThan(0);
  });

  it('adds the evals link only when the loader turns the dashboard on', () => {
    expect(countItems(true)).toBe(countItems(false) + 1);
  });

  it('hands the shell the texts of the language the loader names', async () => {
    await loadTranslations('es');
    const { rerender } = render(<Root />);

    expect(screen.getByTestId('root-component').dataset.cancel).toBeUndefined();

    rootData.current = { isEvalsDashboardEnabled: false, language: 'es' };
    rerender(<Root key='es' />);

    expect(screen.getByTestId('root-component').dataset.cancel).toBe(
      'Cancelar',
    );
  });
});
