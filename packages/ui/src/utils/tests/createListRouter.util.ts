/**
 * A list with panels in a real router that uses React Router's own data
 * strategy of framework mode. Every loader and action runs in the browser, so
 * nothing is fetched. The loaders answer the number of writes done so far.
 */

import type {
  DataStrategyFunction,
  ShouldRevalidateFunction,
  UNSAFE_AssetsManifest,
} from 'react-router';

import {
  createMemoryRouter,
  redirect,
  UNSAFE_getTurboStreamSingleFetchDataStrategy,
} from 'react-router';
import { vi } from 'vite-plus/test';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

type CreateListRouterArgs = {
  readonly entries: readonly string[];
  readonly shouldRevalidate?: ShouldRevalidateFunction;
};

const ROUTE_IDS = ['root', 'list', 'view', 'edit', 'home', 'delete', 'persist'];

const manifest = {
  routes: Object.fromEntries(
    ROUTE_IDS.map((id) => [id, { hasClientLoader: true, hasLoader: true }]),
  ),
} as unknown as UNSAFE_AssetsManifest;

const answerEmpty = () => ({});

export const createListRouter = ({
  entries,
  shouldRevalidate,
}: CreateListRouterArgs) => {
  const saved = { version: 0 };
  const write = () => {
    saved.version += 1;
  };
  const loadList = vi.fn(async (): Promise<unknown> => saved.version);
  const loadRow = vi.fn(async (): Promise<unknown> => saved.version);
  const saveRow = vi.fn(async (): Promise<unknown> => {
    write();

    return redirect('/shop/1/orders/view/5');
  });
  const deleteRow = vi.fn(async (): Promise<unknown> => {
    write();

    return { ok: true };
  });
  const saveSetting = vi.fn(
    async (): Promise<unknown> => new Response(undefined, { status: 204 }),
  );

  const frameworkStrategy: DataStrategyFunction = async (args) => {
    await Promise.resolve();

    return UNSAFE_getTurboStreamSingleFetchDataStrategy(
      () => router,
      manifest,
      {},
      true,
    )(args);
  };

  const router = createMemoryRouter(
    [
      {
        children: [
          {
            children: [
              { id: 'view', loader: loadRow, path: 'view/:orderId' },
              {
                action: saveRow,
                id: 'edit',
                loader: answerEmpty,
                path: 'edit/:orderId',
              },
            ],
            id: 'list',
            loader: loadList,
            path: 'shop/:shopId/orders',
            shouldRevalidate,
          },
          { id: 'home', loader: answerEmpty, path: 'home' },
          {
            action: deleteRow,
            id: 'delete',
            loader: answerEmpty,
            path: 'delete',
          },
          {
            action: saveSetting,
            id: 'persist',
            loader: answerEmpty,
            path: PERSIST_COOKIE_ACTION.slice(1),
          },
        ],
        ErrorBoundary: () => undefined,
        id: 'root',
        loader: answerEmpty,
      },
    ],
    { dataStrategy: frameworkStrategy, initialEntries: [...entries] },
  );

  return {
    deleteRow,
    loadList,
    loadRow,
    router,
    saved,
    saveRow,
    saveSetting,
    write,
  };
};
