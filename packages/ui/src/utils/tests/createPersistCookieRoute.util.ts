/**
 * The persist-cookie route of a routes stub: it hands each posted entry to `onPersist` as the cookie it would become, and saves nothing.
 */

import type { ActionFunctionArgs } from 'react-router';

type CreatePersistCookieRouteArgs = {
  readonly onPersist?: (cookie: string) => void;
};

type PostedEntry = { readonly key: string; readonly value: string };

export const createPersistCookieRoute = ({
  onPersist,
}: CreatePersistCookieRouteArgs) => ({
  action: async ({ request }: Pick<ActionFunctionArgs, 'request'>) => {
    const form = await request.formData();
    const entries = form.get('entries');

    if (typeof entries !== 'string') throw new TypeError('Nothing is saved.');

    for (const { key, value } of JSON.parse(entries) as PostedEntry[])
      onPersist?.(`${key}=${encodeURIComponent(value)}`);

    return new Response(undefined, { status: 204 });
  },
  path: '/_action/persist-cookie',
});
