import type { Fetcher } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { hasReloadingFetcher } from './hasReloadingFetcher.util';

type FetcherStatus = Pick<Fetcher, 'formMethod' | 'state'>;

const IDLE = { formMethod: undefined, state: 'idle' } as const;

describe('hasReloadingFetcher', () => {
  it('is false without fetchers', () => {
    expect(hasReloadingFetcher(new Map())).toBe(false);
  });

  it.each([
    { expected: false, formMethod: undefined, state: 'loading' },
    { expected: false, formMethod: 'GET', state: 'loading' },
    { expected: false, formMethod: 'POST', state: 'submitting' },
    { expected: true, formMethod: 'POST', state: 'loading' },
  ] as const)(
    'is $expected for a fetcher with $formMethod that is $state',
    ({ expected, formMethod, state }) => {
      const fetchers = new Map<string, FetcherStatus>([
        ['idle', IDLE],
        ['other', { formMethod, state }],
      ]);

      expect(hasReloadingFetcher(fetchers)).toBe(expected);
    },
  );
});
