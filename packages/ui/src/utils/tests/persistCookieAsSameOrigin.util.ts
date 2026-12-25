/**
 * Runs the real persist-cookie action on a router submission, marked same-origin the way a browser marks its own form post.
 */

import type { ActionFunctionArgs } from 'react-router';

import { action } from '#ui/routing/actions/persist-cookie.action';

export const persistCookieAsSameOrigin = async ({
  request,
}: Pick<ActionFunctionArgs, 'request'>) =>
  action({
    request: new Request(request.url, {
      body: await request.formData(),
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs);
