/**
 * Runs the route's `shouldRevalidate` in a real router with the data strategy
 * of framework mode, which asks it a second time with a default of `true`.
 */
// @vitest-environment jsdom

import type { DataStrategyFunction } from 'react-router';

import { createMemoryRouter, redirect } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import { ENTERPRISE_ORDERS_PATH } from './config';
import { shouldRevalidate } from './root';

const VIEW = `${ENTERPRISE_ORDERS_PATH}/view/5`;
const EDIT = `${ENTERPRISE_ORDERS_PATH}/edit/5`;

const loadLikeFrameworkMode: DataStrategyFunction = async ({ matches }) => {
  const results = await Promise.all(
    matches
      .filter((match) => match.shouldCallHandler(true))
      .map(async (match) => [match.route.id, await match.resolve()] as const),
  );

  return Object.fromEntries(results);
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
        loader: loadList,
        path: ENTERPRISE_ORDERS_PATH,
        shouldRevalidate,
      },
    ],
    { dataStrategy: loadLikeFrameworkMode, initialEntries: [entry] },
  );

  await vi.waitFor(() => {
    expect(router.state.initialized).toBe(true);
  });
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
