import { NavigationType } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { planContainerScroll } from './planContainerScroll.util';

type Args = Parameters<typeof planContainerScroll>[0];

const DETAIL = { pathname: '/items/7', search: '' };
const LIST = { pathname: '/items', search: '' };

const plan = (overrides: Partial<Args>) =>
  planContainerScroll({
    hasHashTarget: false,
    isScrollResetPrevented: false,
    navigationType: NavigationType.Push,
    next: DETAIL,
    previous: LIST,
    savedOffset: undefined,
    ...overrides,
  });

describe('planContainerScroll', () => {
  it.each([NavigationType.Push, NavigationType.Replace])(
    'scrolls to the top on a %s to another pathname',
    (navigationType) => {
      expect(plan({ navigationType, savedOffset: 300 })).toEqual({
        kind: 'top',
      });
    },
  );

  it('scrolls to the top on a link to the current location', () => {
    expect(plan({ previous: DETAIL })).toEqual({ kind: 'top' });
  });

  it('restores the saved offset on a POP', () => {
    expect(
      plan({
        hasHashTarget: true,
        isScrollResetPrevented: true,
        navigationType: NavigationType.Pop,
        savedOffset: 240,
      }),
    ).toEqual({ kind: 'restore', top: 240 });
  });

  it('restores a saved offset of zero', () => {
    expect(
      plan({ navigationType: NavigationType.Pop, savedOffset: 0 }),
    ).toEqual({ kind: 'restore', top: 0 });
  });

  it('treats a POP with nothing saved like a new entry', () => {
    expect(plan({ navigationType: NavigationType.Pop })).toEqual({
      kind: 'top',
    });
    expect(
      plan({ hasHashTarget: true, navigationType: NavigationType.Pop }),
    ).toEqual({ kind: 'hash' });
  });

  it('scrolls to the hash target ahead of every rule that keeps the offset', () => {
    expect(
      plan({
        hasHashTarget: true,
        isScrollResetPrevented: true,
        next: { pathname: LIST.pathname, search: '?status=open' },
      }),
    ).toEqual({ kind: 'hash' });
  });

  it('keeps the offset when the navigation prevents a scroll reset', () => {
    expect(plan({ isScrollResetPrevented: true })).toEqual({ kind: 'keep' });
  });

  it('keeps the offset when only the search changes on the same pathname', () => {
    expect(
      plan({
        next: { pathname: LIST.pathname, search: '?status=open' },
      }),
    ).toEqual({ kind: 'keep' });
  });

  it('scrolls to the top when the search changes along with the pathname', () => {
    expect(
      plan({ next: { pathname: DETAIL.pathname, search: '?tab=lines' } }),
    ).toEqual({ kind: 'top' });
  });
});
