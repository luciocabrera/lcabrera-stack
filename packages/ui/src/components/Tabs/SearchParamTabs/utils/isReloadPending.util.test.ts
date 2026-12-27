import { describe, expect, it } from 'vite-plus/test';

import { isReloadPending } from './isReloadPending.util';

const IDLE: Parameters<typeof isReloadPending>[0] = {
  fetchers: new Map(),
  navigation: { formMethod: undefined },
  revalidation: 'idle',
};

describe('isReloadPending', () => {
  it('is false when nothing runs', () => {
    expect(isReloadPending(IDLE)).toBe(false);
  });

  it('is true while a revalidation runs', () => {
    expect(isReloadPending({ ...IDLE, revalidation: 'loading' })).toBe(true);
  });

  it.each([
    { expected: false, formMethod: 'GET' },
    { expected: true, formMethod: 'POST' },
  ] as const)(
    'is $expected while a $formMethod form navigates',
    ({ expected, formMethod }) => {
      expect(isReloadPending({ ...IDLE, navigation: { formMethod } })).toBe(
        expected,
      );
    },
  );

  it('is true while the page reloads after a fetcher submission', () => {
    const fetchers = new Map([
      ['save', { formMethod: 'POST', state: 'loading' } as const],
    ]);

    expect(isReloadPending({ ...IDLE, fetchers })).toBe(true);
  });
});
