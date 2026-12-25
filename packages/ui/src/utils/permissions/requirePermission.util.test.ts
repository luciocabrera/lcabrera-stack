import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import type { RouteAccess } from './permissions.types';

import { permissionsContext } from './permissions.constants';
import { requirePermission } from './requirePermission.util';

const withAccess = (access: RouteAccess) => {
  const context = new RouterContextProvider();
  context.set(permissionsContext, access);

  return context;
};

const responseThrownBy = (check: () => unknown) => {
  try {
    check();
  } catch (error) {
    if (error instanceof Response) return error;
    throw error;
  }
  throw new Error('nothing was thrown');
};

const fullAccess = (keys: readonly string[]) =>
  withAccess({
    loginPath: '/sign-in',
    permissions: new Set(keys),
    session: 'full',
  });

describe('requirePermission', () => {
  it('sends a request with no session to the login path', () => {
    const context = withAccess({ loginPath: '/sign-in', session: 'none' });

    const response = responseThrownBy(() =>
      requirePermission({ context, key: 'read_notes' }),
    );

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/sign-in');
  });

  it('refuses a session with a scope with 403', () => {
    const context = withAccess({
      loginPath: '/sign-in',
      scope: 'change_password',
      session: 'scoped',
    });

    const response = responseThrownBy(() =>
      requirePermission({ context, key: 'read_notes' }),
    );

    expect(response.status).toBe(403);
    expect(response.headers.get('Location')).toBeNull();
  });

  it('refuses a full session without the key with 403 and no body', async () => {
    const response = responseThrownBy(() =>
      requirePermission({
        context: fullAccess(['read_own_notes', 'update_notes']),
        key: 'read_notes',
      }),
    );

    expect(response.status).toBe(403);
    expect(await response.text()).toBe('');
  });

  it('passes a full session that holds the key and answers its keys', () => {
    const context = fullAccess(['read_notes', 'update_notes']);

    expect([
      ...requirePermission({ context, key: 'read_notes' }),
    ]).toStrictEqual(['read_notes', 'update_notes']);
  });

  it('throws an error rather than passing when no middleware set the context', () => {
    expect(() =>
      requirePermission({
        context: new RouterContextProvider(),
        key: 'read_notes',
      }),
    ).toThrow(Error);
  });
});
