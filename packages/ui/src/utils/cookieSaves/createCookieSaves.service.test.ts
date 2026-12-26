import { describe, expect, it } from 'vite-plus/test';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import type { CookieSaveRequest } from './cookieSaves.types';

import { createCookieSaves } from './createCookieSaves.service';

type SentRequest = CookieSaveRequest & {
  readonly fail: () => void;
  readonly finish: () => void;
};

const flush = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

const theme = (value: string) =>
  buildPersistCookieEntry({ key: 'theme', value });

const filters: PersistCookieEntry = {
  searchParamKey: 'filters',
  searchParamValue: 'open',
};

const setup = () => {
  const page = { current: '/orders' };
  const sent: SentRequest[] = [];
  const { save } = createCookieSaves({ readPage: () => page.current });

  return {
    page,
    save: (entry: PersistCookieEntry) => {
      save({
        entries: [entry],
        send: (request) => {
          const { promise, reject, resolve } = Promise.withResolvers<void>();

          sent.push({
            ...request,
            fail: () => {
              reject(new Error('offline'));
            },
            finish: resolve,
          });

          return promise;
        },
        shouldRevalidate: false,
      });
    },
    sent,
  };
};

describe('createCookieSaves', () => {
  it('sends a lone save once', async () => {
    const { save, sent } = setup();
    save(theme('dark'));
    sent[0]?.finish();
    await flush();
    save(theme('light'));
    sent[1]?.finish();
    await flush();

    expect(sent).toMatchObject([
      { entries: [theme('dark')], isRepeat: false },
      { entries: [theme('light')], isRepeat: false },
    ]);
  });

  it('repeats the last values once every overlapping save has settled', async () => {
    const { save, sent } = setup();
    save(theme('dark'));
    save(theme('light'));
    save(filters);
    sent[2]?.finish();
    sent[1]?.finish();
    await flush();
    expect(sent).toHaveLength(3);

    sent[0]?.finish();
    await flush();
    sent[3]?.finish();
    await flush();

    expect(sent).toHaveLength(4);
    expect(sent[3]).toMatchObject({
      entries: [theme('light'), filters],
      isRepeat: true,
    });
  });

  it('counts a failed save as settled', async () => {
    const { save, sent } = setup();
    save(theme('dark'));
    save(theme('light'));
    sent[0]?.fail();
    sent[1]?.fail();
    await flush();

    expect(sent[2]).toMatchObject({ entries: [theme('light')] });
  });

  it('repeats again when a save arrives while the repeat is in flight', async () => {
    const { save, sent } = setup();
    save(theme('dark'));
    save(theme('light'));
    sent[0]?.finish();
    sent[1]?.finish();
    await flush();
    save(theme('system'));
    sent[3]?.finish();
    sent[2]?.finish();
    await flush();

    expect(sent[4]).toMatchObject({
      entries: [theme('system')],
      isRepeat: true,
    });
  });

  it('leaves the search params out once the reader is on another page', async () => {
    const { page, save, sent } = setup();
    save(theme('dark'));
    save(filters);
    page.current = '/reports';
    sent[0]?.finish();
    sent[1]?.finish();
    await flush();

    expect(sent[2]).toMatchObject({ entries: [theme('dark')] });
  });

  it('repeats nothing when only search params of a left page remain', async () => {
    const { page, save, sent } = setup();
    save(filters);
    save(filters);
    page.current = '/reports';
    sent[0]?.finish();
    sent[1]?.finish();
    await flush();

    expect(sent).toHaveLength(2);
  });
});
