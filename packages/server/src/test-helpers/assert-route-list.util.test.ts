import { describe, expect, it } from 'vite-plus/test';

import { assertRouteList } from './assert-route-list.util.ts';

describe('assertRouteList', () => {
  it('accepts open paths that paths lists', () => {
    expect(() =>
      assertRouteList({ open: ['/account'], paths: ['/admin', '/account'] }),
    ).not.toThrow();
  });

  it('accepts paths with nothing open', () => {
    expect(() =>
      assertRouteList({ open: [], paths: ['/admin'] }),
    ).not.toThrow();
  });

  it('refuses an empty list of paths, which would check nothing', () => {
    expect(() => assertRouteList({ open: [], paths: [] })).toThrow(
      new RangeError('paths must name at least one path.'),
    );
  });

  it('names every open path that paths does not list', () => {
    expect(() =>
      assertRouteList({
        open: ['/account', '/login', '/help'],
        paths: ['/admin', '/account'],
      }),
    ).toThrow(
      new RangeError(
        'open names paths that paths does not list: /login, /help.',
      ),
    );
  });
});
