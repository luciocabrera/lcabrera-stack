import type { MiddlewareFunction } from 'react-router';

import { FORM_PREVIEW_ROBOTS, formPreviewContext } from './entry.constants';

export const formPreviewMiddleware: MiddlewareFunction<Response> = async (
  { context, request },
  next,
) => {
  context.set(
    formPreviewContext,
    request.method === 'POST' ? await request.clone().formData() : undefined,
  );

  const response = await next();
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', FORM_PREVIEW_ROBOTS);

  return new Response(response.body, {
    headers,
    status: response.status,
    statusText: response.statusText,
  });
};
