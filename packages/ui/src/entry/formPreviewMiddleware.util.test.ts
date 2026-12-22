import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { formPreviewContext, formPreviewMiddleware } from '#ui/server';

type RunArgs = {
  readonly init?: RequestInit;
  readonly respond?: () => Response;
};

const page = () =>
  new Response('<p>page</p>', {
    headers: { 'Content-Type': 'text/html' },
    status: 201,
    statusText: 'Created',
  });

const postBody = () => {
  const body = new FormData();
  body.append('title', 'Unsaved');
  body.append('tag', 'a');
  body.append('tag', 'b');

  return body;
};

const run = async ({ init, respond = page }: RunArgs = {}) => {
  const context = new RouterContextProvider();
  const request = new Request('https://example.test/preview', init);
  const seen: { body?: FormData; override?: FormData } = {};

  const response = await formPreviewMiddleware(
    {
      context,
      params: {},
      pattern: '/preview',
      request,
      url: new URL(request.url),
    },
    async () => {
      seen.override = context.get(formPreviewContext);
      if (request.method === 'POST') seen.body = await request.formData();

      return respond();
    },
  );
  if (!(response instanceof Response)) throw new TypeError('no response');

  return { response, seen };
};

describe('formPreviewMiddleware', () => {
  it('hands a POST form to the loaders and actions, and leaves its body readable', async () => {
    const { seen } = await run({ init: { body: postBody(), method: 'POST' } });

    expect([...(seen.override ?? [])]).toStrictEqual([
      ['title', 'Unsaved'],
      ['tag', 'a'],
      ['tag', 'b'],
    ]);
    expect([...(seen.body ?? [])]).toStrictEqual([...(seen.override ?? [])]);
  });

  it('hands no override for a GET', async () => {
    const { seen } = await run();

    expect(seen).toStrictEqual({ override: undefined });
  });

  it('marks the response noindex for a POST and for a GET', async () => {
    const posted = await run({ init: { body: postBody(), method: 'POST' } });
    const fetched = await run();

    expect(posted.response.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(fetched.response.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('keeps the body, the status and the other headers of the response', async () => {
    const { response } = await run();

    expect(response.status).toBe(201);
    expect(response.statusText).toBe('Created');
    expect(response.headers.get('Content-Type')).toBe('text/html');
    expect(await response.text()).toBe('<p>page</p>');
  });

  it('replaces a robots header the route set', async () => {
    const { response } = await run({
      respond: () =>
        new Response('', { headers: { 'X-Robots-Tag': 'index, follow' } }),
    });

    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
  });
});
