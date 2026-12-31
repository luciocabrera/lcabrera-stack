/**
 * Runs a real router with the data strategy of framework mode, which asks
 * `shouldRevalidate` a second time with `defaultShouldRevalidate: true`.
 * Without that second question every case that keeps the list passes on its own.
 */
// @vitest-environment jsdom

import type {
  DataStrategyFunction,
  ShouldRevalidateFunction,
  ShouldRevalidateFunctionArgs,
} from 'react-router';

import { createMemoryRouter, redirect } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createListShouldRevalidate } from './createListShouldRevalidate.service';

const LIST = '/shop/1/orders';

const loadLikeFrameworkMode: DataStrategyFunction = async ({ matches }) => {
  const results = await Promise.all(
    matches
      .filter((match) => match.shouldCallHandler(true))
      .map(async (match) => [match.route.id, await match.resolve()] as const),
  );

  return Object.fromEntries(results);
};

type SetUpArgs = {
  readonly entry: string;
  readonly shouldRevalidate?: ShouldRevalidateFunction;
};

const setUp = async ({
  entry,
  shouldRevalidate = createListShouldRevalidate(),
}: SetUpArgs) => {
  const saved = { version: 0 };
  const loadList = vi.fn(() => saved.version);
  const loadRow = vi.fn(async () => saved.version);
  const router = createMemoryRouter(
    [
      {
        children: [
          { loader: loadRow, path: 'view/:orderId' },
          {
            action: () => {
              saved.version += 1;

              return redirect(`${LIST}/view/5`);
            },
            path: 'edit/:orderId',
          },
          { path: 'new' },
        ],
        id: 'list',
        loader: loadList,
        path: '/shop/:shopId/orders',
        shouldRevalidate,
      },
      { path: '/home' },
      {
        action: () => {
          saved.version += 1;

          return { ok: true };
        },
        path: '/delete',
      },
      {
        action: () => new Response(undefined, { status: 204 }),
        path: PERSIST_COOKIE_ACTION,
      },
    ],
    { dataStrategy: loadLikeFrameworkMode, initialEntries: [entry] },
  );

  await vi.waitFor(() => {
    expect(router.state.initialized).toBe(true);
  });
  loadList.mockClear();

  const post = (action: string) =>
    router.fetch('row', 'list', action, {
      formData: new FormData(),
      formMethod: 'POST',
    });

  return { loadList, loadRow, post, router };
};

const KEPT = [
  { from: LIST, name: 'a row opens', to: `${LIST}/view/5` },
  { from: `${LIST}/view/5`, name: 'the panel closes', to: LIST },
  { from: `${LIST}/view/5`, name: 'another row opens', to: `${LIST}/view/6` },
  {
    from: `${LIST}/view/5`,
    name: 'a view turns to edit',
    to: `${LIST}/edit/5`,
  },
  { from: LIST, name: 'the form for a new row opens', to: `${LIST}/new` },
  {
    from: `${LIST}?sorting=a`,
    name: 'a row opens on a sorted list',
    to: `${LIST}/view/5?sorting=a`,
  },
];

const LOADED = [
  { from: LIST, name: 'the search string changes', to: `${LIST}?sorting=a` },
  {
    from: `${LIST}?sorting=a`,
    name: 'a row opens without the search string',
    to: `${LIST}/view/5`,
  },
  { from: LIST, name: 'the same address is opened again', to: LIST },
  {
    from: `${LIST}/view/5`,
    name: 'a param of the list itself changes',
    to: '/shop/2/orders/view/5',
  },
  { from: '/home', name: 'the reader comes from another page', to: LIST },
];

describe('createListShouldRevalidate', () => {
  it('has a router that loads the list again without it', async () => {
    const { loadList, router } = await setUp({
      entry: LIST,
      shouldRevalidate: shouldRevalidatePersistCookieAction,
    });

    await router.navigate(`${LIST}/view/5`);

    expect(loadList).toHaveBeenCalledOnce();
  });

  it.each(KEPT)('keeps the list when $name', async ({ from, to }) => {
    const { loadList, router } = await setUp({ entry: from });

    await router.navigate(to);

    expect(router.state.location.pathname + router.state.location.search).toBe(
      to,
    );
    expect(loadList).not.toHaveBeenCalled();
  });

  it.each(LOADED)('loads the list when $name', async ({ from, to }) => {
    const { loadList, router } = await setUp({ entry: from });

    await router.navigate(to);

    expect(loadList).toHaveBeenCalledOnce();
  });

  it('loads the list on revalidate, with a panel open too', async () => {
    const { loadList, router } = await setUp({ entry: `${LIST}/view/5` });

    await router.revalidate();

    expect(loadList).toHaveBeenCalledOnce();
  });

  it('loads the list after a save that redirects', async () => {
    const { router } = await setUp({ entry: `${LIST}/edit/5` });

    await router.navigate(`${LIST}/edit/5`, {
      formData: new FormData(),
      formMethod: 'POST',
    });

    expect(router.state.location.pathname).toBe(`${LIST}/view/5`);
    expect(router.state.loaderData.list).toBe(1);
  });

  it('loads the list when the panel closes before the load after a save is done', async () => {
    const { loadRow, router } = await setUp({ entry: `${LIST}/edit/5` });

    loadRow.mockReturnValueOnce(new Promise(() => {}));
    void router.navigate(`${LIST}/edit/5`, {
      formData: new FormData(),
      formMethod: 'POST',
    });
    await vi.waitFor(() => {
      expect(loadRow).toHaveBeenCalledOnce();
    });
    await router.navigate(LIST);

    expect(router.state.loaderData.list).toBe(1);
  });

  it('loads the list after a fetcher submission', async () => {
    const { post, router } = await setUp({ entry: LIST });

    await post('/delete');

    expect(router.state.loaderData.list).toBe(1);
  });

  it('keeps the list after a saved table setting', async () => {
    const { loadList, post } = await setUp({ entry: LIST });

    await post(PERSIST_COOKIE_ACTION);

    expect(loadList).not.toHaveBeenCalled();
  });

  it.each([
    { isLoaded: false, to: `${LIST}/view/5` },
    { isLoaded: true, to: `${LIST}?sorting=a` },
  ])('answers $isLoaded for a prefetch of $to', ({ isLoaded, to }) => {
    const origin = 'https://example.com';

    expect(
      createListShouldRevalidate()({
        currentParams: {},
        currentUrl: new URL(LIST, origin),
        defaultShouldRevalidate: true,
        nextParams: {},
        nextUrl: new URL(to, origin),
      } satisfies ShouldRevalidateFunctionArgs),
    ).toBe(isLoaded);
  });
});
