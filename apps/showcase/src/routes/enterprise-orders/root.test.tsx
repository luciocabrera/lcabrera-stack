/**
 * Runs the route's `shouldRevalidate` in a real router under `AppProviders`,
 * asked twice as in framework mode, where the second default is `true`.
 */
// @vitest-environment jsdom

import type { ReactElement } from 'react';
import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { AppProviders } from '@lcabrera/ui';
import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, redirect, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import { ENTERPRISE_ORDERS_PATH } from './config';
import { shouldRevalidate } from './root';

const VIEW = `${ENTERPRISE_ORDERS_PATH}/view/5`;
const EDIT = `${ENTERPRISE_ORDERS_PATH}/edit/5`;

const askLikeFrameworkMode = (args: ShouldRevalidateFunctionArgs) => {
  shouldRevalidate(args);

  return shouldRevalidate({ ...args, defaultShouldRevalidate: true });
};

const hydrate = (page: ReactElement) => {
  const container = document.createElement('div');

  document.body.append(container);
  container.innerHTML = renderToString(page);
  render(page, { container, hydrate: true });
};

const openAt = async (entry: string) => {
  const loadList = vi.fn(() => 'orders');
  const router = createMemoryRouter(
    [
      {
        children: [
          { loader: () => 'order', path: 'view/:orderId' },
          { action: () => redirect(VIEW), path: 'edit/:orderId' },
        ],
        element: <AppProviders>Orders</AppProviders>,
        loader: loadList,
        path: ENTERPRISE_ORDERS_PATH,
        shouldRevalidate: askLikeFrameworkMode,
      },
    ],
    { initialEntries: [entry] },
  );

  await vi.waitFor(() => {
    expect(router.state.initialized).toBe(true);
  });
  hydrate(<RouterProvider router={router} />);
  loadList.mockClear();

  return { loadList, router };
};

describe('the list route of enterprise orders', () => {
  it.each([
    { from: ENTERPRISE_ORDERS_PATH, name: 'opens', to: VIEW },
    { from: VIEW, name: 'closes', to: ENTERPRISE_ORDERS_PATH },
  ])(
    "does not load the list when a row's panel $name",
    async ({ from, to }) => {
      const { loadList, router } = await openAt(from);

      await router.navigate(to);

      expect(router.state.location.pathname).toBe(to);
      expect(loadList).not.toHaveBeenCalled();
    },
  );

  it('loads the list after a save', async () => {
    const { loadList, router } = await openAt(EDIT);

    await router.navigate(EDIT, {
      formData: new FormData(),
      formMethod: 'POST',
    });

    expect(router.state.location.pathname).toBe(VIEW);
    expect(loadList).toHaveBeenCalledOnce();
  });
});
