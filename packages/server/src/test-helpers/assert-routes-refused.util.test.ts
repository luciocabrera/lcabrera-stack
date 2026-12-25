import { describe, expect, it, vi } from 'vite-plus/test';

import { hasPermission } from '../permissions/has-permission.util.ts';
import { assertRoutesRefused } from './assert-routes-refused.util.ts';

const HEADERS = { cookie: 'session=no-permissions' };

const answerBy =
  (statuses: Readonly<Record<string, number>>) => async (request: Request) =>
    new Response('body', {
      status: statuses[new URL(request.url).pathname] ?? 500,
    });

const NO_PERMISSIONS: ReadonlySet<string> = new Set();

type PageArgs = {
  readonly body: string;
  readonly key: string;
};

const page = ({ body, key }: PageArgs) =>
  hasPermission({ key, permissions: NO_PERMISSIONS })
    ? new Response(body)
    : new Response(null, { status: 403 });

const toApp =
  (routes: Readonly<Record<string, () => Response>>) =>
  async (request: Request) =>
    routes[new URL(request.url).pathname]?.() ??
    new Response(null, { status: 404 });

const answerAccountOnly = (request: Request) =>
  new URL(request.url).pathname === '/account'
    ? new Response('account')
    : new Response(null, { status: 403 });

describe('assertRoutesRefused', () => {
  it('fails on an app with a route that skips its permission check, and passes once that route checks', async () => {
    const paths = ['/admin/users', '/admin/roles', '/account'];
    const routes = {
      '/account': () => new Response('account'),
      '/admin/users': () => page({ body: 'users', key: 'read_users' }),
    };

    await expect(
      assertRoutesRefused({
        handler: toApp({
          ...routes,
          '/admin/roles': () => new Response('roles'),
        }),
        headers: HEADERS,
        open: ['/account'],
        paths,
      }),
    ).rejects.toThrow('/admin/roles answered 200, not 403');
    await expect(
      assertRoutesRefused({
        handler: toApp({
          ...routes,
          '/admin/roles': () => page({ body: 'roles', key: 'read_roles' }),
        }),
        headers: HEADERS,
        open: ['/account'],
        paths,
      }),
    ).resolves.toBeUndefined();
  });

  it('takes a handler that answers without a promise, and still fails on a route it does not refuse', async () => {
    const paths = ['/admin/users', '/account'];

    await expect(
      assertRoutesRefused({
        handler: answerAccountOnly,
        headers: HEADERS,
        open: ['/account'],
        paths,
      }),
    ).resolves.toBeUndefined();
    await expect(
      assertRoutesRefused({
        handler: answerAccountOnly,
        headers: HEADERS,
        paths,
      }),
    ).rejects.toThrow('/account answered 200, not 403');
  });

  it('passes when every path but the open ones answers 403', async () => {
    await expect(
      assertRoutesRefused({
        handler: answerBy({
          '/account': 200,
          '/admin/roles': 403,
          '/admin/users': 403,
        }),
        headers: HEADERS,
        open: ['/account'],
        paths: ['/admin/users', '/admin/roles', '/account'],
      }),
    ).resolves.toBeUndefined();
  });

  it('names a route that skips its permission check, and an open one that refuses', async () => {
    await expect(
      assertRoutesRefused({
        handler: answerBy({
          '/account': 403,
          '/admin/roles': 200,
          '/admin/users': 403,
        }),
        headers: HEADERS,
        open: ['/account'],
        paths: ['/admin/users', '/admin/roles', '/account'],
      }),
    ).rejects.toThrow(
      new Error(
        'A person who holds no permission is not refused everywhere:\n- /admin/roles answered 200, not 403\n- /account is open, and it answered 403',
      ),
    );
  });

  it('treats every path as protected when none is open', async () => {
    await expect(
      assertRoutesRefused({
        handler: answerBy({ '/account': 200 }),
        headers: HEADERS,
        paths: ['/account'],
      }),
    ).rejects.toThrow('/account answered 200, not 403');
  });

  it('sends each path, in order, as a GET with the headers, against one origin', async () => {
    const requests: {
      readonly cookie: null | string;
      readonly method: string;
      readonly url: string;
    }[] = [];
    const handler = vi.fn(async (request: Request) => {
      requests.push({
        cookie: request.headers.get('cookie'),
        method: request.method,
        url: request.url,
      });

      return new Response(null, { status: 403 });
    });

    await assertRoutesRefused({
      handler,
      headers: HEADERS,
      paths: ['/admin/users?page=2', '/admin/roles'],
    });

    expect(requests).toEqual([
      {
        cookie: 'session=no-permissions',
        method: 'GET',
        url: 'http://localhost/admin/users?page=2',
      },
      {
        cookie: 'session=no-permissions',
        method: 'GET',
        url: 'http://localhost/admin/roles',
      },
    ]);
  });

  it('cancels each body it does not read, so a streamed page does not stay open', async () => {
    const cancel = vi.fn();
    const handler = async () =>
      new Response(new ReadableStream({ cancel }), { status: 403 });

    await assertRoutesRefused({
      handler,
      headers: HEADERS,
      paths: ['/a', '/b'],
    });

    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it('checks the list before it sends a request', async () => {
    const handler = vi.fn();

    await expect(
      assertRoutesRefused({
        handler,
        headers: HEADERS,
        open: ['/login'],
        paths: ['/admin'],
      }),
    ).rejects.toThrow(
      new RangeError('open names paths that paths does not list: /login.'),
    );
    await expect(
      assertRoutesRefused({ handler, headers: HEADERS, paths: [] }),
    ).rejects.toThrow(new RangeError('paths must name at least one path.'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('lets an error from the handler through', async () => {
    const failure = new Error('loader exploded');

    await expect(
      assertRoutesRefused({
        handler: async () => {
          throw failure;
        },
        headers: HEADERS,
        paths: ['/admin'],
      }),
    ).rejects.toBe(failure);
  });
});
