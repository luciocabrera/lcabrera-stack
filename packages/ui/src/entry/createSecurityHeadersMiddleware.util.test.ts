import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { cspNonceContext } from '#ui/utils/security/security.constants';

import { createSecurityHeadersMiddleware } from './createSecurityHeadersMiddleware.util';

type Middleware = ReturnType<typeof createSecurityHeadersMiddleware>;

type RunArgs = {
  readonly middleware?: Middleware;
  readonly respond?: () => Response;
};

const htmlPage = () =>
  new Response('<p>page</p>', {
    headers: { 'Content-Type': 'text/html' },
  });

const run = async ({
  middleware = createSecurityHeadersMiddleware(),
  respond = htmlPage,
}: RunArgs = {}) => {
  const context = new RouterContextProvider();
  const request = new Request('https://example.test/page');
  const seen: { nonce?: string } = {};

  const response = await middleware(
    {
      context,
      params: {},
      pattern: '/page',
      request,
      url: new URL(request.url),
    },
    () => {
      seen.nonce = context.get(cspNonceContext);

      return Promise.resolve(respond());
    },
  );
  if (!(response instanceof Response)) throw new TypeError('no response');

  return {
    nonce: seen.nonce ?? '',
    policy: response.headers.get('Content-Security-Policy') ?? '',
    response,
  };
};

const policyWith = (nonce: string) =>
  `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; form-action 'self'; base-uri 'none'; object-src 'none'`;

type DirectiveOfArgs = {
  readonly name: string;
  readonly policy: string;
};

const directiveOf = ({ name, policy }: DirectiveOfArgs) =>
  policy.split('; ').find((directive) => directive.startsWith(`${name} `));

describe('createSecurityHeadersMiddleware', () => {
  it('puts a new 16-byte nonce on the context before the route runs', async () => {
    const { nonce } = await run();

    expect(atob(nonce)).toHaveLength(16);
    expect(btoa(atob(nonce))).toBe(nonce);
  });

  it('makes a different nonce for each response', async () => {
    const first = await run();
    const second = await run();

    expect(first.nonce).not.toBe(second.nonce);
  });

  it('sends the default policy with the nonce of the context', async () => {
    const { nonce, policy } = await run();

    expect(policy).toBe(policyWith(nonce));
  });

  it('sends the default security headers', async () => {
    const { response } = await run();

    expect(response.headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    expect(response.headers.get('Permissions-Policy')).toBe(
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    );
  });

  it('replaces and extends the directives it is given', async () => {
    const { nonce, policy } = await run({
      middleware: createSecurityHeadersMiddleware({
        directives: { 'img-src': ["'self'", 'https://cdn.example'] },
        extendDirectives: { 'connect-src': ['wss://live.example'] },
      }),
    });

    expect(directiveOf({ name: 'img-src', policy })).toBe(
      "img-src 'self' https://cdn.example",
    );
    expect(directiveOf({ name: 'connect-src', policy })).toBe(
      "connect-src 'self' wss://live.example",
    );
    expect(directiveOf({ name: 'script-src', policy })).toBe(
      `script-src 'self' 'nonce-${nonce}'`,
    );
  });

  it.each([
    { isDevelopment: true, styleSrc: "style-src 'self' 'unsafe-inline'" },
    { isDevelopment: false, styleSrc: "style-src 'self'" },
  ])(
    'allows inline styles only in development (isDevelopment: $isDevelopment)',
    async ({ isDevelopment, styleSrc }) => {
      const { policy } = await run({
        middleware: createSecurityHeadersMiddleware({ isDevelopment }),
      });

      expect(directiveOf({ name: 'style-src', policy })).toBe(styleSrc);
    },
  );

  it('sends the extra and replaced headers it is given', async () => {
    const { response } = await run({
      middleware: createSecurityHeadersMiddleware({
        headers: {
          'Cross-Origin-Opener-Policy': 'same-origin',
          'X-Frame-Options': 'DENY',
        },
      }),
    });

    expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe(
      'same-origin',
    );
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
  });

  it('keeps a header the route set, except Cache-Control on HTML', async () => {
    const { response } = await run({
      respond: () =>
        new Response('<p>page</p>', {
          headers: {
            'Cache-Control': 'public, max-age=60',
            'Content-Type': 'text/html; charset=utf-8',
            'X-Frame-Options': 'DENY',
          },
        }),
    });

    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('keeps the caching of a response that is not HTML', async () => {
    const { response } = await run({
      respond: () =>
        new Response('{}', {
          headers: {
            'Cache-Control': 'public, max-age=3600',
            'Content-Type': 'application/json',
          },
        }),
    });

    expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600');
    expect(response.headers.has('Content-Security-Policy')).toBe(true);
  });

  it('keeps the status, status text and body of the response', async () => {
    const { response } = await run({
      respond: () =>
        new Response('gone', {
          headers: { 'Content-Type': 'text/plain' },
          status: 410,
          statusText: 'Gone Away',
        }),
    });

    expect(response.status).toBe(410);
    expect(response.statusText).toBe('Gone Away');
    expect(await response.text()).toBe('gone');
  });

  it('covers a response whose headers cannot be changed', async () => {
    const redirect = Response.redirect('https://example.test/elsewhere', 302);
    const { response } = await run({ respond: () => redirect });

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe(
      'https://example.test/elsewhere',
    );
    expect(response.headers.has('Content-Security-Policy')).toBe(true);
    expect(redirect.headers.has('Content-Security-Policy')).toBe(false);
  });
});
