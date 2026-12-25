import type { MiddlewareFunction, RouterContextProvider } from 'react-router';

import type { PermissionsSession } from '#ui/utils/permissions/permissions.types';

import { parseCurrentPath } from '#ui/routing/actions/parseCurrentPath.util';
import { permissionsContext } from '#ui/utils/permissions/permissions.constants';

type CreatePermissionsMiddlewareArgs<TSession extends PermissionsSession> = {
  /** The request's session, or `undefined` when it has none or its membership is no longer active. */
  readonly findSession: (
    args: FindSessionArgs,
  ) => Promise<TSession | undefined>;
  /** The keys a full session holds; never called for a session with a `scope`. */
  readonly loadPermissions: (
    args: LoadPermissionsArgs<TSession>,
  ) => Promise<ReadonlySet<string>>;
  /** A path on this site, such as `/login`, where `requirePermission` sends a request with no session. */
  readonly loginPath: string;
};

type FindSessionArgs = {
  readonly context: Readonly<RouterContextProvider>;
  readonly request: Request;
};

type LoadPermissionsArgs<TSession extends PermissionsSession> = {
  readonly context: Readonly<RouterContextProvider>;
  readonly session: TSession;
};

export const createPermissionsMiddleware = <
  TSession extends PermissionsSession,
>({
  findSession,
  loadPermissions,
  loginPath,
}: CreatePermissionsMiddlewareArgs<TSession>) => {
  if (parseCurrentPath(loginPath) === undefined) {
    throw new Error(
      `The loginPath ${JSON.stringify(loginPath)} is not a path on this site`,
    );
  }

  const middleware: MiddlewareFunction<Response> = async (
    { context, request },
    next,
  ) => {
    const session = await findSession({ context, request });

    if (session === undefined) {
      context.set(permissionsContext, { loginPath, session: 'none' });
    } else if (session.scope === null) {
      context.set(permissionsContext, {
        loginPath,
        permissions: await loadPermissions({ context, session }),
        session: 'full',
      });
    } else {
      context.set(permissionsContext, {
        loginPath,
        scope: session.scope,
        session: 'scoped',
      });
    }

    return next();
  };

  return middleware;
};
