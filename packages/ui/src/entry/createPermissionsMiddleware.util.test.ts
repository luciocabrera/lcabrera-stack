import { RouterContextProvider } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import {
  createPermissionsMiddleware,
  permissionsContext,
  requirePermission,
} from '#ui/server';

type RunArgs = {
  readonly key?: string;
  readonly ownerKeys?: readonly string[];
  readonly session: TestSession | undefined;
};

type TestSession = {
  readonly scope: null | string;
  readonly tenantId: string;
  readonly userId: string;
};

const OWNER_KEYS = ['read_notes', 'update_notes', 'void_invoices'];

const responseThrownBy = (check: () => unknown) => {
  try {
    check();
  } catch (error) {
    if (error instanceof Response) return error;
    throw error;
  }
  throw new Error('nothing was thrown');
};

const fullSession = (scope: null | string = null): TestSession => ({
  scope,
  tenantId: '0190a3b4-0000-7000-8000-000000000001',
  userId: '0190a3b4-0000-7000-8000-0000000000aa',
});

const run = async ({
  key = 'read_notes',
  ownerKeys = OWNER_KEYS,
  session,
}: RunArgs) => {
  const context = new RouterContextProvider();
  const request = new Request('https://example.test/notes');
  const findSession = vi.fn(() => Promise.resolve(session));
  const loadPermissions = vi.fn(() =>
    Promise.resolve(Object.assign(new Set(ownerKeys), { isOwner: true })),
  );
  const page = new Response('<p>notes</p>');
  const middleware = createPermissionsMiddleware({
    findSession,
    loadPermissions,
    loginPath: '/sign-in',
  });

  const response = await middleware(
    {
      context,
      params: {},
      pattern: '/notes',
      request,
      url: new URL(request.url),
    },
    () => Promise.resolve(page),
  );

  return {
    check: () => requirePermission({ context, key }),
    context,
    findSession,
    loadPermissions,
    page,
    request,
    response,
  };
};

describe('createPermissionsMiddleware', () => {
  it.each([
    'sign-in',
    'https://example.test/sign-in',
    '//example.test/sign-in',
    String.raw`/\example.test/sign-in`,
    '/.//example.test/sign-in',
    '/sign in',
  ])(
    'throws at creation on a loginPath that is not a path on this site: %s',
    (loginPath) => {
      expect(() =>
        createPermissionsMiddleware({
          findSession: () => Promise.resolve(undefined),
          loadPermissions: () => Promise.resolve(new Set<string>()),
          loginPath,
        }),
      ).toThrow(
        `The loginPath ${JSON.stringify(loginPath)} is not a path on this site`,
      );
    },
  );

  it('accepts a loginPath with a query', () => {
    expect(
      createPermissionsMiddleware({
        findSession: () => Promise.resolve(undefined),
        loadPermissions: () => Promise.resolve(new Set<string>()),
        loginPath: '/sign-in?next=%2Fnotes',
      }),
    ).toBeTypeOf('function');
  });

  it('finds the session from the request and the context, once', async () => {
    const { context, findSession, request } = await run({
      session: fullSession(),
    });

    expect(findSession).toHaveBeenCalledOnce();
    expect(findSession).toHaveBeenCalledWith({ context, request });
  });

  it('answers the response of the route', async () => {
    const { page, response } = await run({ session: fullSession() });

    expect(response).toBe(page);
  });

  it('sends a request with no session to the login path and loads no permission', async () => {
    const { check, context, loadPermissions } = await run({
      session: undefined,
    });

    const response = responseThrownBy(check);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/sign-in');
    expect(context.get(permissionsContext)).toStrictEqual({
      loginPath: '/sign-in',
      session: 'none',
    });
    expect(loadPermissions).not.toHaveBeenCalled();
  });

  it('refuses a scoped session with 403 even for the owner, and loads nothing for it', async () => {
    const { check, context, loadPermissions } = await run({
      key: 'update_notes',
      session: fullSession('change_password'),
    });

    expect(responseThrownBy(check).status).toBe(403);
    expect(context.get(permissionsContext)).toStrictEqual({
      loginPath: '/sign-in',
      scope: 'change_password',
      session: 'scoped',
    });
    expect(loadPermissions).not.toHaveBeenCalled();
  });

  it('treats an empty scope as a scope, not as a full session', async () => {
    const { check, loadPermissions } = await run({ session: fullSession('') });

    expect(responseThrownBy(check).status).toBe(403);
    expect(loadPermissions).not.toHaveBeenCalled();
  });

  it('loads the permissions of a full session once, with the session and the context', async () => {
    const session = fullSession();
    const { context, loadPermissions } = await run({ session });

    expect(loadPermissions).toHaveBeenCalledOnce();
    expect(loadPermissions).toHaveBeenCalledWith({ context, session });
  });

  it('refuses a full session that lacks the key with 403', async () => {
    const { check } = await run({
      key: 'delete_notes',
      session: fullSession(),
    });

    expect(responseThrownBy(check).status).toBe(403);
  });

  it('passes a full session that holds the key', async () => {
    const { check, context } = await run({
      key: 'void_invoices',
      session: fullSession(),
    });

    expect([...check()]).toStrictEqual(OWNER_KEYS);
    expect(context.get(permissionsContext)).toMatchObject({
      loginPath: '/sign-in',
      session: 'full',
    });
  });
});
