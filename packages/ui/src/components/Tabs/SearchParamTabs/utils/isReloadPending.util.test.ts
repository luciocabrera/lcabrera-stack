import type { DataRouter, Fetcher } from 'react-router';

import { IDLE_FETCHER, IDLE_NAVIGATION } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { isReloadPending } from './isReloadPending.util';

type FetcherArgs = Pick<Fetcher, 'formMethod' | 'state'>;

type RouterState = DataRouter['state'];

const IDLE: Parameters<typeof isReloadPending>[0] = {
  fetchers: new Map(),
  navigation: IDLE_NAVIGATION,
  revalidation: 'idle',
};

const navigation = (formMethod: string | undefined) => ({
  navigation: {
    ...IDLE_NAVIGATION,
    formMethod,
    state: 'loading',
  } as unknown as RouterState['navigation'],
});

const fetcher = ({ formMethod, state }: FetcherArgs) => ({
  fetchers: new Map([
    ['idle', IDLE_FETCHER],
    ['other', { ...IDLE_FETCHER, formMethod, state } as unknown as Fetcher],
  ]),
});

const CASES = (
  [
    ['nothing runs', false, {}],
    ['a revalidation runs', true, { revalidation: 'loading' }],
    ['a link loads', false, navigation(undefined)],
    ['a GET form loads', false, navigation('GET')],
    ['a POST form loads', true, navigation('POST')],
    ['a DELETE form loads', true, navigation('DELETE')],
    [
      'a fetcher loads',
      false,
      fetcher({ formMethod: undefined, state: 'loading' }),
    ],
    [
      'a GET fetcher loads',
      false,
      fetcher({ formMethod: 'GET', state: 'loading' }),
    ],
    [
      'a fetcher submits',
      false,
      fetcher({ formMethod: 'POST', state: 'submitting' }),
    ],
    [
      'a fetcher reloads the page',
      true,
      fetcher({ formMethod: 'POST', state: 'loading' }),
    ],
  ] as const
).map(([name, expected, state]) => ({ expected, name, state }));

describe('isReloadPending', () => {
  it.each(CASES)('is $expected when $name', ({ expected, state }) => {
    expect(isReloadPending({ ...IDLE, ...state })).toBe(expected);
  });
});
