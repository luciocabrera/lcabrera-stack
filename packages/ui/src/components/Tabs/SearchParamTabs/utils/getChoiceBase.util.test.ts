import type { DataRouter } from 'react-router';

import { createPath, IDLE_NAVIGATION, parsePath } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { getChoiceBase } from './getChoiceBase.util';

type Navigation = DataRouter['state']['navigation'];

type PendingArgs = {
  readonly historyAction?: 'POP' | 'PUSH' | 'REPLACE';
  readonly state?: 'loading' | 'submitting';
  readonly to: string;
};

const at = (path: string) => ({
  hash: '',
  key: path,
  mask: undefined,
  pathname: '/',
  search: '',
  state: { at: path },
  ...parsePath(path),
});

const pendingTo = ({
  historyAction = 'REPLACE',
  state = 'loading',
  to,
}: PendingArgs) =>
  ({
    ...IDLE_NAVIGATION,
    historyAction,
    location: at(to),
    matches: [],
    state,
  }) as unknown as Navigation;

const decide = (navigation: Navigation) =>
  getChoiceBase({
    location: at('/page?tab=stale'),
    routerState: { location: at('/page?tab=b'), navigation },
  });

const COMMITTED = {
  isLeavingPage: false,
  search: '?tab=b',
  shouldReplace: true,
  state: { at: '/page?tab=b' },
};

describe('getChoiceBase', () => {
  it('uses the given location without a data router', () => {
    const location = at('/page?tab=c');

    expect(getChoiceBase({ location, routerState: undefined })).toStrictEqual({
      ...COMMITTED,
      search: '?tab=c',
      state: { at: createPath(location) },
    });
  });

  it('uses the location of the router with nothing pending', () => {
    expect(decide(IDLE_NAVIGATION)).toStrictEqual(COMMITTED);
  });

  it.each([
    { historyAction: 'REPLACE', shouldReplace: true },
    { historyAction: 'POP', shouldReplace: true },
    { historyAction: 'PUSH', shouldReplace: false },
  ] as const)(
    'uses the location a pending $historyAction on the page goes to',
    ({ historyAction, shouldReplace }) => {
      expect(
        decide(pendingTo({ historyAction, to: '/page?q=2' })),
      ).toStrictEqual({
        isLeavingPage: false,
        search: '?q=2',
        shouldReplace,
        state: { at: '/page?q=2' },
      });
    },
  );

  it('stays on the page when another one is pending', () => {
    expect(
      decide(pendingTo({ historyAction: 'PUSH', to: '/other?q=2' })),
    ).toStrictEqual({ ...COMMITTED, isLeavingPage: true });
  });

  it.each(['/page?index', '/other'])(
    'ignores an action still running at %s',
    (to) => {
      expect(decide(pendingTo({ state: 'submitting', to }))).toStrictEqual(
        COMMITTED,
      );
    },
  );
});
