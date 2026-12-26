// @vitest-environment jsdom

import { act, cleanup, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import { usePersistCookieAction } from './usePersistCookieAction.hook';

type Answer = {
  readonly entries: readonly PersistCookieEntry[];
  readonly send: () => void;
};

const Saver = ({ name, register }: SaverProps) => {
  register({
    name,
    persist: usePersistCookieAction({ fetcherKey: `order-${name}` }),
  });

  return null;
};

const flush = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });

type Persist = (entries: readonly PersistCookieEntry[]) => void;

type Registration = {
  readonly name: string;
  readonly persist: Persist;
};

type SaveArgs = {
  readonly from: 'a' | 'b';
  readonly key: string;
  readonly value: string;
};

type SaverProps = {
  readonly name: string;
  readonly register: (registration: Registration) => void;
};

const setup = async () => {
  const answers: Answer[] = [];
  const cookies = new Map<string, string>();
  const persist: Record<string, Persist> = {};
  const discovery = Promise.withResolvers<void>();

  const register = ({ name, persist: persistFrom }: Registration) => {
    persist[name] = persistFrom;
  };

  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <Saver name='a' register={register} />
            <Saver name='b' register={register} />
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
              const answer = Promise.withResolvers<Response>();

              answers.push({
                entries,
                send: () => {
                  for (const { key = '', value = '' } of entries) {
                    cookies.set(key, value);
                  }

                  answer.resolve(new Response(undefined, { status: 204 }));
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
    save: ({ from, key, value }: SaveArgs) => {
      act(() => {
        persist[from]?.([buildPersistCookieEntry({ key, value })]);
      });
    },
  };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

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
});
