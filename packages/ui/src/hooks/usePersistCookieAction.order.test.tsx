// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createBrowserRouter, redirect, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { applySearchParamUpdates } from '#ui/routing/actions/applySearchParamUpdates.util';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import { usePersistCookieAction } from './usePersistCookieAction.hook';

type Answer = {
  readonly entries: readonly PersistCookieEntry[];
  readonly send: () => void;
};

const Saver = ({ name, readEntries }: SaverProps) => {
  const persist = usePersistCookieAction({ fetcherKey: `order-${name}` });

  return (
    <button
      onClick={() => {
        persist(readEntries());
      }}
      type='button'
    >
      {name}
    </button>
  );
};

const flush = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });

type SaveArgs = {
  readonly from: 'a' | 'b';
  readonly key: string;
  readonly searchParamKey?: string;
  readonly value: string;
};

type SaverProps = {
  readonly name: string;
  readonly readEntries: () => readonly PersistCookieEntry[];
};

const setup = async () => {
  const answers: Answer[] = [];
  const cookies = new Map<string, string>();
  const next: { entries: readonly PersistCookieEntry[] } = { entries: [] };
  const discovery = Promise.withResolvers<void>();
  const readEntries = () => next.entries;

  const router = createBrowserRouter(
    [
      {
        element: (
          <>
            <Saver name='a' readEntries={readEntries} />
            <Saver name='b' readEntries={readEntries} />
          </>
        ),
        path: '/',
      },
      { element: <p>Next page</p>, path: '/next' },
    ],
    {
      patchRoutesOnNavigation: async ({ patch, path }) => {
        if (path !== PERSIST_COOKIE_ACTION) {
          return;
        }

        await discovery.promise;
        patch(null, [
          {
            action: async ({ request }) => {
              const form = await request.formData();
              const entries = JSON.parse(
                form.get('entries') as string,
              ) as readonly PersistCookieEntry[];
              const url = new URL(
                form.get('currentUrl') as string,
                'http://localhost',
              );
              const { changed, searchParams } = applySearchParamUpdates({
                searchParams: url.searchParams,
                updates: entries.map((entry) => ({
                  key: entry.searchParamKey,
                  value: entry.searchParamValue,
                })),
              });
              const answer = Promise.withResolvers<Response>();

              answers.push({
                entries,
                send: () => {
                  for (const { key = '', value = '' } of entries) {
                    cookies.set(key, value);
                  }

                  answer.resolve(
                    changed
                      ? redirect(`${url.pathname}?${searchParams}`)
                      : new Response(undefined, { status: 204 }),
                  );
                },
              });

              return answer.promise;
            },
            id: 'persist',
            path: PERSIST_COOKIE_ACTION,
          },
        ]);
      },
    },
  );

  render(<RouterProvider router={router} />);
  await flush();

  return {
    answer: async (index: number) => {
      answers[index]?.send();
      await flush();
    },
    answers,
    cookies,
    discover: async () => {
      discovery.resolve();
      await flush();
    },
    router,
    save: ({ from, key, searchParamKey = '', value }: SaveArgs) => {
      next.entries = [
        {
          ...buildPersistCookieEntry({ key, value }),
          searchParamKey,
          searchParamValue: searchParamKey && value,
        },
      ];
      fireEvent.click(screen.getByRole('button', { name: from }));
    },
  };
};

beforeEach(() => {
  globalThis.history.replaceState(null, '', '/');
});

afterEach(cleanup);

describe('usePersistCookieAction with overlapping saves', () => {
  it('keeps the last change when the first answer arrives last', async () => {
    const { answer, answers, cookies, discover, save } = await setup();

    save({ from: 'a', key: 'settings', value: 'old' });
    save({ from: 'a', key: 'settings', value: 'new' });
    await discover();
    expect(answers).toHaveLength(2);

    await answer(1);
    await answer(0);
    expect(cookies.get('settings')).toBe('old');

    await answer(2);
    expect(cookies.get('settings')).toBe('new');
    expect(answers).toHaveLength(3);
  });

  it('keeps both cookies when a newer save cancels an older one', async () => {
    const { answer, answers, cookies, discover, save } = await setup();
    await discover();
    save({ from: 'a', key: 'sorting', value: 'first' });
    await flush();
    await answer(0);

    save({ from: 'a', key: 'filters', value: 'kept' });
    await flush();
    save({ from: 'a', key: 'sorting', value: 'second' });
    await flush();
    await answer(2);
    await answer(3);

    expect(answers).toHaveLength(4);
    expect(cookies).toEqual(
      new Map([
        ['filters', 'kept'],
        ['sorting', 'second'],
      ]),
    );
  });

  it('orders saves of one cookie across two fetcher keys', async () => {
    const { answer, cookies, discover, save } = await setup();

    save({ from: 'a', key: 'flags', value: 'old' });
    save({ from: 'b', key: 'flags', value: 'new' });
    await discover();
    await answer(1);
    await answer(0);
    await answer(2);

    expect(cookies.get('flags')).toBe('new');
  });

  it('still saves the last change when the reader navigates right after it', async () => {
    const { answer, cookies, discover, router, save } = await setup();

    save({ from: 'a', key: 'settings', value: 'old' });
    save({ from: 'a', key: 'settings', value: 'new' });
    await act(() => router.navigate('/next'));
    await discover();
    await answer(1);
    await answer(0);
    await answer(2);

    expect(cookies.get('settings')).toBe('new');
  });

  it('sends a lone save once', async () => {
    const { answer, answers, discover, save } = await setup();
    await discover();

    save({ from: 'a', key: 'settings', value: 'one' });
    await flush();
    await answer(0);
    save({ from: 'a', key: 'settings', value: 'two' });
    await flush();
    await answer(1);

    expect(answers).toHaveLength(2);
  });

  it.each([
    { first: 0, second: 1 },
    { first: 1, second: 0 },
  ])(
    'keeps the last sorting in the URL and the cookie when $first answers before $second',
    async ({ first, second }) => {
      const { answer, cookies, discover, save } = await setup();
      const sorting = {
        from: 'a',
        key: 'table',
        searchParamKey: 'sorting',
      } as const;

      save({ ...sorting, value: 'asc' });
      save({ ...sorting, value: 'desc' });
      await discover();
      await answer(first);
      await answer(second);
      await answer(2);

      expect(cookies.get('table')).toBe('desc');
      expect(
        new URLSearchParams(globalThis.location.search).get('sorting'),
      ).toBe('desc');
    },
  );

  it('keeps a search param that changed while the saves were in flight', async () => {
    const { answer, discover, router, save } = await setup();
    const sorting = {
      from: 'a',
      key: 'table',
      searchParamKey: 'sorting',
    } as const;

    save({ ...sorting, value: 'asc' });
    save({ ...sorting, value: 'desc' });
    await discover();
    await act(() => router.navigate('/?page=3'));
    await answer(0);
    await answer(1);
    await answer(2);

    expect(globalThis.location.search).toBe('?page=3&sorting=desc');
  });

  it('does not bring the reader back to a page they left', async () => {
    const { answer, answers, cookies, discover, router, save } = await setup();
    const sorting = {
      from: 'a',
      key: 'table',
      searchParamKey: 'sorting',
    } as const;

    save({ ...sorting, value: 'asc' });
    save({ ...sorting, value: 'desc' });
    await discover();
    await act(() => router.navigate('/next'));
    await answer(1);
    await answer(0);
    await answer(2);

    expect(answers).toHaveLength(3);
    expect(cookies.get('table')).toBe('desc');
    expect(globalThis.location.pathname).toBe('/next');
    expect(globalThis.location.search).toBe('');
  });
});
