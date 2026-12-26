import type { RouterContextProvider } from 'react-router';

import { redirect } from 'react-router';

import { permissionsContext } from './permissions.constants';

type RequirePermissionArgs = {
  readonly context: Readonly<RouterContextProvider>;
  readonly key: string;
};

export const requirePermission = ({ context, key }: RequirePermissionArgs) => {
  const access = context.get(permissionsContext);

  if (access.session === 'none') {
    // fallow-ignore-next-line security-sink -- false positive, case FP-0012: the target is the loginPath the middleware took at creation and checked as a path on this site
    throw redirect(access.loginPath);
  }

  if (access.session === 'scoped' || !access.permissions.has(key)) {
    throw new Response(undefined, { status: 403 });
  }

  return access.permissions;
};
