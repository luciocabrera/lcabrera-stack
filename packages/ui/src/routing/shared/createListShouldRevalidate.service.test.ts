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
  readonly history?: readonly string[];
  readonly shouldRevalidate?: ShouldRevalidateFunction;
};

const setUp = async ({
  entry,
  history = [],
  shouldRevalidate = createListShouldRevalidate(),
}: SetUpArgs) => {
  const slowWrite = Promise.withResolvers<undefined>();
  const slowWriteEnd = Promise.withResolvers<undefined>();
  const writeSlowly = async () => {
    await slowWrite.promise;
    saved.version += 1;
    slowWriteEnd.resolve(undefined);
  };
  const saved = { version: 0 };
  const loadList = vi.fn(async () => saved.version);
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
          {
            action: async () => {
              await writeSlowly();

              return redirect(`${LIST}/view/5`);
            },
            path: 'slow/:orderId',
          },
          {
            action: () => {
              saved.version += 1;

              throw new Response(undefined, { status: 409 });
            },
            ErrorBoundary: () => undefined,
            path: 'refused/:orderId',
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
        action: async () => {
          await writeSlowly();

          return { ok: true };
        },
        path: '/slow-delete',
      },
      {
        action: () => new Response(undefined, { status: 204 }),
        path: PERSIST_COOKIE_ACTION,
      },
    ],
    {
      dataStrategy: loadLikeFrameworkMode,
      initialEntries: [...history, entry],
    },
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

  const save = (path: string) =>
    router.navigate(path, { formData: new FormData(), formMethod: 'POST' });

  const startSave = async (path: string) => {
    void save(path);
    await vi.waitFor(() => {
      expect(router.state.navigation.state).toBe('submitting');
    });
  };

  const finishWrite = async () => {
    slowWrite.resolve(undefined);
    await slowWriteEnd.promise;
  };

  return { finishWrite, loadList, loadRow, post, router, save, startSave };
};

const setUpSaveWithSlowLoad = async () => {
  const list = await setUp({ entry: `${LIST}/edit/5` });

  list.loadRow.mockReturnValueOnce(new Promise(() => {}));
  void list.save(`${LIST}/edit/5`);
  await vi.waitFor(() => {
    expect(list.loadRow).toHaveBeenCalledOnce();
  });

  return list;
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

const LEAVING = [
  { leave: LIST, name: 'the panel closes' },
  { leave: -1, name: 'the reader goes back' },
  { leave: `${LIST}/view/6`, name: "another row's panel opens" },
] as const;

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
    const { router } = await setUpSaveWithSlowLoad();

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

  describe.each(LEAVING)('when $name while a save runs', ({ leave }) => {
    const leaveDuringSave = async () => {
      const list = await setUp({
        entry: `${LIST}/slow/5`,
        history: [LIST],
      });

      await list.startSave(`${LIST}/slow/5`);
      await (typeof leave === 'number'
        ? list.router.navigate(leave)
        : list.router.navigate(leave));
      expect(list.router.state.loaderData.list).toBe(0);

      return list;
    };

    it('shows the saved row at the next panel when the write ended before it', async () => {
      const { finishWrite, router } = await leaveDuringSave();

      await finishWrite();
      await router.navigate(`${LIST}/view/7`);

      expect(router.state.loaderData.list).toBe(1);
    });

    it('shows the saved row at a later panel when the write outlasts several', async () => {
      const { finishWrite, router } = await leaveDuringSave();

      await router.navigate(`${LIST}/view/7`);
      await router.navigate(LIST);
      await finishWrite();
      await router.navigate(`${LIST}/view/7`);

      expect(router.state.loaderData.list).toBe(1);
    });

    it('shows the saved row when another save ended before the write', async () => {
      const { finishWrite, post, router } = await leaveDuringSave();

      await post('/delete');
      await finishWrite();
      await router.navigate(`${LIST}/view/7`);

      expect(router.state.loaderData.list).toBe(2);
    });
  });

  it('shows the saved row when the save cut off a panel that was opening', async () => {
    const { finishWrite, loadRow, router, startSave } = await setUp({
      entry: LIST,
    });

    loadRow.mockReturnValueOnce(new Promise(() => {}));
    void router.navigate(`${LIST}/view/5`);
    await vi.waitFor(() => {
      expect(loadRow).toHaveBeenCalledOnce();
    });
    await startSave(`${LIST}/slow/5`);
    await router.navigate(`${LIST}/view/6`);
    await finishWrite();
    await router.navigate(LIST);

    expect(router.state.loaderData.list).toBe(1);
  });

  it('shows the saved row when the reader left the list during the load after an earlier save', async () => {
    const { finishWrite, router, startSave } = await setUpSaveWithSlowLoad();

    await router.navigate('/home');
    await router.navigate(`${LIST}/slow/6`);
    await startSave(`${LIST}/slow/6`);
    await router.navigate(LIST);
    await finishWrite();
    await router.navigate(`${LIST}/view/6`);

    expect(router.state.loaderData.list).toBe(2);
  });

  it('shows the saved row in a list that names its own params', async () => {
    const { finishWrite, router, startSave } = await setUp({
      entry: `${LIST}/slow/5`,
      shouldRevalidate: createListShouldRevalidate({ listParams: ['shopId'] }),
    });

    await startSave(`${LIST}/slow/5`);
    await router.navigate(LIST);
    await finishWrite();
    await router.navigate(`${LIST}/view/5`);

    expect(router.state.loaderData.list).toBe(1);
  });

  it('keeps the list again after a save whose load was cut off', async () => {
    const { loadList, router } = await setUpSaveWithSlowLoad();

    await router.navigate(LIST);
    loadList.mockClear();
    await router.navigate(`${LIST}/view/5`);
    await router.navigate(LIST);

    expect(router.state.loaderData.list).toBe(1);
    expect(loadList).not.toHaveBeenCalled();
  });

  it('keeps the list again after a save that was not cut off', async () => {
    const { loadList, router, save } = await setUp({
      entry: `${LIST}/edit/5`,
    });

    await save(`${LIST}/edit/5`);
    loadList.mockClear();
    await router.navigate(LIST);
    await router.navigate(`${LIST}/view/5`);

    expect(loadList).not.toHaveBeenCalled();
  });

  it.each([
    { from: LIST, name: 'opens', to: `${LIST}/view/5` },
    { from: `${LIST}/view/5`, name: 'closes', to: LIST },
  ])(
    'loads the list at the end of a fetcher submission when a panel $name during it',
    async ({ from, to }) => {
      const { finishWrite, post, router } = await setUp({ entry: from });
      const deletion = post('/slow-delete');

      await router.navigate(to);
      expect(router.state.loaderData.list).toBe(0);
      await finishWrite();
      await deletion;

      expect(router.state.loaderData.list).toBe(1);
    },
  );

  it('keeps the list again when the load after a save was cut off twice', async () => {
    const { loadList, loadRow, router } = await setUpSaveWithSlowLoad();

    loadRow.mockReturnValueOnce(new Promise(() => {}));
    void router.navigate(`${LIST}/view/6`);
    await vi.waitFor(() => {
      expect(loadRow).toHaveBeenCalledTimes(2);
    });
    await router.navigate(LIST);
    loadList.mockClear();
    await router.navigate(`${LIST}/view/5`);

    expect(router.state.loaderData.list).toBe(1);
    expect(loadList).not.toHaveBeenCalled();
  });

  it.each([
    { from: LIST, name: 'another sort', to: `${LIST}?sorting=a` },
    { from: LIST, name: 'the same address again', to: LIST },
    {
      from: `${LIST}/view/5?group=a`,
      name: 'a panel with a search string of its own',
      to: LIST,
    },
  ])('keeps the list behind a panel after $name', async ({ from, to }) => {
    const { loadList, router } = await setUp({ entry: from });

    await router.navigate(to);
    loadList.mockClear();
    await router.navigate({
      pathname: `${LIST}/view/5`,
      search: router.state.location.search,
    });

    expect(loadList).not.toHaveBeenCalled();
  });

  it('loads the list at every panel after one cut off a reload in place', async () => {
    const { loadList, post, router } = await setUp({ entry: LIST });

    loadList.mockReturnValueOnce(new Promise(() => {}));
    void post('/delete');
    await vi.waitFor(() => {
      expect(loadList).toHaveBeenCalledOnce();
    });
    await router.navigate(`${LIST}/view/5`);
    loadList.mockClear();
    await router.navigate(LIST);

    expect(loadList).toHaveBeenCalledOnce();
  });

  it('prefetches the list for a panel once a save was cut off', () => {
    const shouldRevalidate = createListShouldRevalidate();
    const args = {
      currentParams: {},
      currentUrl: new URL(`${LIST}/edit/5`, 'https://example.com'),
      defaultShouldRevalidate: true,
      nextParams: {},
      nextUrl: new URL(LIST, 'https://example.com'),
    } satisfies ShouldRevalidateFunctionArgs;

    expect(shouldRevalidate(args)).toBe(false);

    shouldRevalidate({ ...args, actionStatus: undefined });

    expect(shouldRevalidate(args)).toBe(true);
  });

  it('loads the list after a save that wrote and then failed', async () => {
    const { router, save } = await setUp({ entry: `${LIST}/refused/5` });

    await save(`${LIST}/refused/5`);

    expect(router.state.loaderData.list).toBe(1);
  });

  it.each([
    { calls: 0, listParams: ['shopId'], name: 'keeps' },
    { calls: 1, listParams: undefined, name: 'loads' },
  ])(
    '$name the list behind a panel after its own param changed, with listParams $listParams',
    async ({ calls, listParams }) => {
      const { loadList, router } = await setUp({
        entry: LIST,
        shouldRevalidate: createListShouldRevalidate({ listParams }),
      });

      await router.navigate('/shop/2/orders');
      loadList.mockClear();
      await router.navigate('/shop/2/orders/view/5');

      expect(loadList).toHaveBeenCalledTimes(calls);
    },
  );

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
