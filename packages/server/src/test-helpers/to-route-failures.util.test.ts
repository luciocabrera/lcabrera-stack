import { describe, expect, it } from 'vite-plus/test';

import { toRouteFailures } from './to-route-failures.util.ts';

describe('toRouteFailures', () => {
  it('finds no failure when every protected path is refused and no open one is', () => {
    expect(
      toRouteFailures({
        answers: [
          { path: '/admin/users', status: 403 },
          { path: '/account', status: 200 },
          { path: '/login', status: 302 },
        ],
        open: ['/account', '/login'],
      }),
    ).toEqual([]);
  });

  it('names a protected path that answers anything but 403', () => {
    expect(
      toRouteFailures({
        answers: [
          { path: '/admin/users', status: 403 },
          { path: '/admin/roles', status: 200 },
          { path: '/admin/logs', status: 302 },
          { path: '/admin/keys', status: 404 },
        ],
        open: [],
      }),
    ).toEqual([
      '/admin/roles answered 200, not 403',
      '/admin/logs answered 302, not 403',
      '/admin/keys answered 404, not 403',
    ]);
  });

  it('names an open path that answers 403', () => {
    expect(
      toRouteFailures({
        answers: [
          { path: '/account', status: 403 },
          { path: '/admin', status: 403 },
        ],
        open: ['/account'],
      }),
    ).toEqual(['/account is open, and it answered 403']);
  });
});
