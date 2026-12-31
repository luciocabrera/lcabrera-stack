// @vitest-environment jsdom

import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { data, redirect } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';
import { createListRouter } from '#ui/utils/tests/createListRouter.util';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { createListShouldRevalidate } from './createListShouldRevalidate.service';
import { startWriteTracker } from './writeTracker.service';

const LIST = '/shop/1/orders';
const VIEW = `${LIST}/view/5`;
const EDIT = `${LIST}/edit/5`;

type HoldNextWriteArgs = {
  readonly action: ReturnType<typeof createListRouter>['saveRow'];
  readonly answer?: () => unknown;
};

type ListRouter = Awaited<ReturnType<typeof setUp>>;

type SetUpArgs = {
  readonly entries: readonly string[];
  readonly isKept?: boolean;
};

const never = () => new Promise<never>(() => {});

const setUp = async ({ entries, isKept = true }: SetUpArgs) => {
  const list = createListRouter({
    entries,
    shouldRevalidate: isKept
      ? createListShouldRevalidate()
      : shouldRevalidatePersistCookieAction,
  });
  const { router, saved, write } = list;

  await vi.waitFor(() => {
    expect(router.state.initialized).toBe(true);
  });
  startWriteTracker(router);
  list.loadList.mockClear();

  const settle = () =>
    vi.waitFor(() => {
      expect(router.state.navigation.state).toBe('idle');
      expect(router.state.revalidation).toBe('idle');
      expect(
        [...router.state.fetchers].filter(
          ([, fetcher]) => fetcher.state === 'loading',
        ),
      ).toEqual([]);
    });

  const save = (path = EDIT) =>
    router.navigate(path, { formData: new FormData(), formMethod: 'POST' });

  const post = ({
    action,
    entries: fields = {},
    key = 'row',
  }: {
    readonly action: string;
    readonly entries?: Readonly<Record<string, string>>;
    readonly key?: string;
  }) => {
    const formData = new FormData();

    for (const [name, value] of Object.entries(fields)) {
      formData.set(name, value);
    }

    return router.fetch(key, 'list', action, { formData, formMethod: 'POST' });
  };

  const holdNextWrite = ({
    action,
    answer = () => redirect(VIEW),
  }: HoldNextWriteArgs) => {
    const gate = Promise.withResolvers<undefined>();
    const end = Promise.withResolvers<undefined>();

    action.mockImplementationOnce(async () => {
      await gate.promise;
      write();
      end.resolve(undefined);

      return answer();
    });

    return async () => {
      gate.resolve(undefined);
      await end.promise;
    };
  };

  const readList = () => router.state.loaderData['list'] as unknown;

  const openAndClosePanel = async () => {
    await router.navigate(`${LIST}/view/7`);
    await router.navigate(LIST);
  };

  const expectListKept = async () => {
    list.loadList.mockClear();
    await openAndClosePanel();

    expect(list.loadList).not.toHaveBeenCalled();
    expect(readList()).toBe(saved.version);
  };

  return {
    ...list,
    expectListKept,
    holdNextWrite,
    openAndClosePanel,
    post,
    readList,
    save,
    settle,
  };
};

const fail = async () => {
  throw new Error('No answer');
};

const startSave = async (list: ListRouter) => {
  list.saveRow.mockClear();
  void list.save();
  await vi.waitFor(() => {
    expect(list.saveRow).toHaveBeenCalledOnce();
  });
};

const saveWithEndlessLoad = async (list: ListRouter) => {
  list.loadRow.mockImplementationOnce(never);
  void list.save();
  await vi.waitFor(() => {
    expect(list.router.state.navigation).toMatchObject({
      formMethod: 'POST',
      state: 'loading',
    });
  });
};

const KEPT = [
  { from: LIST, name: 'a row opens', to: VIEW },
  { from: VIEW, name: 'the panel closes', to: LIST },
  { from: VIEW, name: 'another row opens', to: `${LIST}/view/6` },
  { from: VIEW, name: 'a view turns to edit', to: EDIT },
  {
    from: `${LIST}?sorting=a`,
    name: 'a row opens on a sorted list',
    to: `${VIEW}?sorting=a`,
  },
];

const LOADED = [
  { from: LIST, name: 'the search string changes', to: `${LIST}?sorting=a` },
  {
    from: `${LIST}?sorting=a`,
    name: 'a row opens without the search string',
    to: VIEW,
  },
  { from: LIST, name: 'the same address is opened again', to: LIST },
  {
    from: VIEW,
    name: 'a param of the list itself changes',
    to: '/shop/2/orders/view/5',
  },
  { from: '/home', name: 'the reader comes from another page', to: LIST },
];

const ANSWERS = [
  { answer: () => redirect(VIEW), name: 'redirects' },
  { answer: () => redirect(EDIT), name: 'redirects to its own address' },
  { answer: () => ({ ok: true }), name: 'answers' },
  { answer: () => data({ errors: {} }, { status: 400 }), name: 'answers 400' },
  { answer: () => data({ errors: {} }, { status: 500 }), name: 'answers 500' },
];

const SENDS = [
  { name: 'a save', send: ({ save }: ListRouter) => save() },
  {
    name: 'a deletion',
    send: ({ post }: ListRouter) => post({ action: '/delete' }),
  },
];

const leaveTo = (to: string) => (list: ListRouter) => list.router.navigate(to);

const DROPPED: readonly {
  readonly drop: (list: ListRouter) => Promise<unknown>;
  readonly name: string;
}[] = [
  { drop: leaveTo(LIST), name: 'the panel closes' },
  { drop: (list) => list.router.navigate(-1), name: 'the reader goes back' },
  { drop: leaveTo(`${LIST}/view/6`), name: 'another row opens' },
  { drop: leaveTo(`${LIST}?sorting=a`), name: 'the search string changes too' },
  { drop: leaveTo(EDIT), name: 'the same address is opened again' },
  {
    drop: async ({ router }) => {
      await router.navigate('/home');
      await router.navigate(LIST);
    },
    name: 'the reader leaves for another page and returns',
  },
  {
    drop: async ({ post, router }) => {
      await post({ action: PERSIST_COOKIE_ACTION, key: 'setting' });
      await router.navigate(LIST);
    },
    name: 'a setting was saved meanwhile',
  },
  {
    drop: async ({ save }) => {
      await save();
    },
    name: 'a second save takes its place',
  },
];

describe('createListShouldRevalidate', () => {
  it('has a router that loads the list again without it', async () => {
    const { loadList, router } = await setUp({
      entries: [LIST],
      isKept: false,
    });

    await router.navigate(VIEW);

    expect(loadList).toHaveBeenCalledOnce();
  });

  it.each(KEPT)('keeps the list when $name', async ({ from, to }) => {
    const { loadList, router } = await setUp({ entries: [from] });

    await router.navigate(to);

    expect(router.state.location.pathname + router.state.location.search).toBe(
      to,
    );
    expect(loadList).not.toHaveBeenCalled();
  });

  it.each(LOADED)('loads the list when $name', async ({ from, to }) => {
    const { expectListKept, loadList, router } = await setUp({
      entries: [from],
    });

    await router.navigate(to);

    expect(loadList).toHaveBeenCalledOnce();

    await router.navigate(LIST);
    await expectListKept();
  });

  it('loads the list on revalidate, with a panel open too, and keeps it after', async () => {
    const { expectListKept, loadList, router } = await setUp({
      entries: [VIEW],
    });

    await router.revalidate();

    expect(loadList).toHaveBeenCalledOnce();
    await expectListKept();
  });

  describe.each(DROPPED)('when $name during a save', ({ drop }) => {
    const dropSave = async () => {
      const list = await setUp({ entries: [LIST, EDIT] });
      const finishWrite = list.holdNextWrite({ action: list.saveRow });

      await startSave(list);
      await drop(list);

      return { ...list, finishWrite };
    };

    it('shows the saved row at the next panel when the write ended before it', async () => {
      const { finishWrite, openAndClosePanel, readList, saved } =
        await dropSave();

      await finishWrite();
      await openAndClosePanel();

      expect(readList()).toBe(saved.version);
    });

    it('shows the saved row when the write outlasts a panel and another save', async () => {
      const { finishWrite, openAndClosePanel, post, readList, saved } =
        await dropSave();

      await openAndClosePanel();
      await post({ action: '/delete' });
      await openAndClosePanel();
      await finishWrite();
      await openAndClosePanel();

      expect(readList()).toBe(saved.version);
    });
  });

  it.each([
    {
      name: 'the same fetcher submits again',
      replace: ({ post }: ListRouter) => post({ action: '/delete' }),
    },
    {
      name: 'the same fetcher loads',
      replace: ({ router }: ListRouter) => router.fetch('row', 'list', VIEW),
    },
    {
      name: 'the fetcher is reset',
      replace: async ({ router }: ListRouter) => {
        router.resetFetcher('row');
      },
    },
  ])('shows a deletion after $name during it', async ({ replace }) => {
    const list = await setUp({ entries: [LIST] });
    const finishWrite = list.holdNextWrite({
      action: list.deleteRow,
      answer: () => ({}),
    });

    void list.post({ action: '/delete' });
    await vi.waitFor(() => {
      expect(list.deleteRow).toHaveBeenCalledOnce();
    });
    await replace(list);
    await list.openAndClosePanel();
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(list.saved.version);
  });

  it.each([
    {
      cutOff: ({ router }: ListRouter) => router.fetch('row', 'list', VIEW),
      name: 'the same fetcher loads',
    },
    {
      cutOff: async ({ router }: ListRouter) => {
        router.resetFetcher('row');
      },
      name: 'the fetcher is reset',
    },
  ])(
    'shows a deletion whose load is cut off because $name',
    async ({ cutOff }) => {
      const list = await setUp({ entries: [LIST] });

      list.loadList.mockImplementationOnce(never);
      void list.post({ action: '/delete' });
      await vi.waitFor(() => {
        expect(list.loadList).toHaveBeenCalledOnce();
      });
      await cutOff(list);
      await list.post({ action: PERSIST_COOKIE_ACTION, key: 'setting' });
      await list.openAndClosePanel();

      expect(list.readList()).toBe(1);
    },
  );

  it('shows a save that is dropped during the load after an earlier one', async () => {
    const list = await setUp({ entries: [EDIT] });

    await saveWithEndlessLoad(list);

    const finishWrite = list.holdNextWrite({ action: list.saveRow });

    await startSave(list);
    await list.router.navigate(LIST);
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(2);
  });

  it('shows a save that is dropped at an address where an earlier load was cut off', async () => {
    const list = await setUp({ entries: [EDIT] });

    await saveWithEndlessLoad(list);
    await list.router.navigate('/home');
    await list.router.navigate(EDIT);

    const finishWrite = list.holdNextWrite({ action: list.saveRow });

    await startSave(list);
    await list.router.navigate(LIST);
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(2);
  });

  it('shows the later end of a save that failed after a fetcher load redirected', async () => {
    const list = await setUp({ entries: [EDIT] });
    const finishWrite = list.holdNextWrite({
      action: list.saveRow,
      answer: fail,
    });
    const load = Promise.withResolvers<Response>();

    list.loadRow.mockImplementationOnce(() => load.promise);
    await startSave(list);
    void list.router.fetch('row', 'list', VIEW);
    load.resolve(redirect(LIST));
    await vi.waitFor(() => {
      expect(list.router.state.location.pathname).toBe(LIST);
    });
    await list.settle();
    await finishWrite();
    await vi.waitFor(() => {
      expect(list.router.state.errors).toBeTruthy();
    });
    await list.openAndClosePanel();
    list.write();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(2);
  });

  it('keeps the list after a save during which a setting was saved', async () => {
    const list = await setUp({ entries: [EDIT] });
    const finishWrite = list.holdNextWrite({ action: list.saveRow });
    const saving = list.save();

    await vi.waitFor(() => {
      expect(list.saveRow).toHaveBeenCalledOnce();
    });
    await list.post({ action: PERSIST_COOKIE_ACTION, key: 'setting' });
    await finishWrite();
    await saving;

    expect(list.readList()).toBe(1);
    await list.router.navigate(LIST);
    await list.expectListKept();
  });

  it('shows a save that a redirect of another load dropped', async () => {
    const list = await setUp({ entries: [VIEW] });
    const finishWrite = list.holdNextWrite({ action: list.saveRow });
    const load = Promise.withResolvers<Response>();

    list.loadRow.mockImplementationOnce(() => load.promise);
    void list.post({ action: '/delete' });
    await vi.waitFor(() => {
      expect(list.loadRow).toHaveBeenCalledTimes(2);
    });
    await startSave(list);
    load.resolve(redirect(LIST));
    await vi.waitFor(() => {
      expect(list.router.state.location.pathname).toBe(LIST);
    });
    await list.settle();
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(2);
  });

  describe.each(ANSWERS)('a write whose action $name', ({ answer }) => {
    it.each(SENDS)(
      'shows $name, and keeps the list after',
      async ({ send }) => {
        const list = await setUp({ entries: [EDIT] });
        const write = async () => {
          list.write();

          return answer();
        };

        list.saveRow.mockImplementationOnce(write);
        list.deleteRow.mockImplementationOnce(write);
        await send(list);
        await list.settle();

        expect(list.readList()).toBe(1);
        await list.router.navigate(LIST);
        await list.expectListKept();
      },
    );
  });

  it.each(SENDS)(
    'shows the later end of $name that failed',
    async ({ send }) => {
      const list = await setUp({ entries: [EDIT] });
      list.saveRow.mockImplementationOnce(fail);
      list.deleteRow.mockImplementationOnce(fail);
      await send(list);
      await list.openAndClosePanel();
      list.write();
      await list.openAndClosePanel();

      expect(list.readList()).toBe(1);
    },
  );

  it('shows the later end of a save that failed after an earlier one answered', async () => {
    const list = await setUp({ entries: [EDIT] });

    list.saveRow.mockImplementationOnce(async () => ({ ok: true }));
    await list.save();
    list.saveRow.mockImplementationOnce(fail);
    await list.save();
    await list.openAndClosePanel();
    list.write();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(1);
  });

  it('shows a save that the same text sent again took the place of', async () => {
    const list = await setUp({ entries: [EDIT] });
    const saveText = () =>
      list.router.navigate(EDIT, {
        body: 'paid',
        formEncType: 'text/plain',
        formMethod: 'POST',
      });
    const finishWrite = list.holdNextWrite({ action: list.saveRow });

    void saveText();
    await vi.waitFor(() => {
      expect(list.saveRow).toHaveBeenCalledOnce();
    });
    await saveText();
    await list.openAndClosePanel();
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(2);
  });

  it('keeps the list after a save whose load was cut off twice', async () => {
    const list = await setUp({ entries: [EDIT] });

    await saveWithEndlessLoad(list);
    list.loadRow.mockClear();
    list.loadRow.mockImplementationOnce(never);
    void list.router.navigate(`${LIST}/view/6`);
    await vi.waitFor(() => {
      expect(list.loadRow).toHaveBeenCalledOnce();
    });
    await list.router.navigate(LIST);

    expect(list.readList()).toBe(1);
    await list.expectListKept();
  });

  it('keeps the list after a deletion that a panel opened during', async () => {
    const list = await setUp({ entries: [LIST] });
    const finishWrite = list.holdNextWrite({
      action: list.deleteRow,
      answer: () => ({}),
    });
    const deletion = list.post({ action: '/delete' });

    await list.router.navigate(VIEW);
    await finishWrite();
    await deletion;

    expect(list.readList()).toBe(1);
    await list.router.navigate(LIST);
    await list.expectListKept();
  });

  it('keeps the list during and after a saved table setting', async () => {
    const { expectListKept, loadList, post } = await setUp({
      entries: [LIST],
    });

    await post({ action: PERSIST_COOKIE_ACTION });

    expect(loadList).not.toHaveBeenCalled();
    await expectListKept();
  });

  it('keeps the list after a setting was saved while a panel opened', async () => {
    const list = await setUp({ entries: [LIST] });
    const answer = Promise.withResolvers<Response>();

    list.saveSetting.mockImplementationOnce(() => answer.promise);

    const setting = list.post({ action: PERSIST_COOKIE_ACTION });

    await list.router.navigate(VIEW);
    answer.resolve(new Response(undefined, { status: 204 }));
    await setting;

    expect(list.router.state.location.pathname).toBe(VIEW);
    await list.expectListKept();
  });

  it('loads the list after a setting its loader reads', async () => {
    const { loadList, post } = await setUp({ entries: [LIST] });

    await post({
      action: PERSIST_COOKIE_ACTION,
      entries: { [PERSIST_COOKIE_REVALIDATE_FIELD]: 'true' },
    });

    expect(loadList).toHaveBeenCalledOnce();
  });

  it('loads the list at the next panel when a revalidation was cut off', async () => {
    const list = await setUp({ entries: [LIST] });

    list.loadList.mockImplementationOnce(never);
    void list.router.revalidate();
    await list.post({ action: PERSIST_COOKIE_ACTION });
    list.write();
    await list.router.navigate(VIEW);

    expect(list.readList()).toBe(1);
  });

  it('loads the list at the next panel when its load failed', async () => {
    const list = await setUp({ entries: [LIST] });

    list.loadList.mockRejectedValueOnce(new Error('No list'));
    await list.post({ action: '/delete' });
    await list.settle();
    await list.router.navigate(VIEW);

    expect(list.readList()).toBe(1);
    await list.router.navigate(LIST);
    await list.expectListKept();
  });

  it('stays with a dropped save when the tracker is started again', async () => {
    const list = await setUp({ entries: [LIST, EDIT] });
    const finishWrite = list.holdNextWrite({ action: list.saveRow });

    await startSave(list);
    await list.router.navigate(LIST);
    startWriteTracker(list.router);
    await finishWrite();
    await list.openAndClosePanel();

    expect(list.readList()).toBe(1);
  });

  it('answers as the framework does when nothing follows the writes', async () => {
    vi.resetModules();

    const untracked = await import('./createListShouldRevalidate.service');
    const { loadList, router } = createListRouter({
      entries: [LIST],
      shouldRevalidate: untracked.createListShouldRevalidate(),
    });

    await vi.waitFor(() => {
      expect(router.state.initialized).toBe(true);
    });
    loadList.mockClear();
    await router.navigate(VIEW);

    expect(loadList).toHaveBeenCalledOnce();
  });

  it('remembers its answers apart from those of another list', async () => {
    await setUp({ entries: [LIST] });

    const [outer, inner] = [
      createListShouldRevalidate(),
      createListShouldRevalidate(),
    ];
    const args = {
      actionStatus: undefined,
      currentParams: {},
      currentUrl: new URL(LIST, 'https://example.com'),
      nextParams: {},
      nextUrl: new URL(VIEW, 'https://example.com'),
    };

    outer({ ...args, defaultShouldRevalidate: true });
    inner({ ...args, defaultShouldRevalidate: false });

    expect(outer({ ...args, defaultShouldRevalidate: true })).toBe(true);
    expect(inner({ ...args, defaultShouldRevalidate: true })).toBe(false);
  });

  describe('a prefetch', () => {
    const askPrefetch = (to: string) =>
      createListShouldRevalidate()({
        currentParams: {},
        currentUrl: new URL(LIST, 'https://example.com'),
        defaultShouldRevalidate: true,
        nextParams: {},
        nextUrl: new URL(to, 'https://example.com'),
      } satisfies ShouldRevalidateFunctionArgs);

    it.each([
      { isLoaded: false, to: VIEW },
      { isLoaded: true, to: `${LIST}?sorting=a` },
    ])('answers $isLoaded for $to', async ({ isLoaded, to }) => {
      await setUp({ entries: [LIST] });

      expect(askPrefetch(to)).toBe(isLoaded);
    });

    it('includes the list while a write runs and after one was dropped', async () => {
      const list = await setUp({ entries: [LIST, EDIT] });

      list.holdNextWrite({ action: list.saveRow });
      await startSave(list);
      expect(askPrefetch(VIEW)).toBe(true);
      await list.router.navigate(LIST);
      expect(askPrefetch(VIEW)).toBe(true);
    });
  });
});
