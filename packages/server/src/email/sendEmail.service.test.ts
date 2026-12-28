import type { RequestListener, Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { createServer } from 'node:http';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { z } from 'zod';

import type { SendEmailArgs } from './email.types.ts';

import { sendEmail } from './sendEmail.service.ts';

type Fetch = typeof globalThis.fetch;

const API_KEY = 're_secret_key';
const RECIPIENT = 'person@acme.example';
const TWO_ADDRESSES = 'one@a.example, Two <two@b.example>';
const BODY_TEXT = 'Words only the reader may see';

const MESSAGE = {
  idempotencyKey: 'welcome/1',
  setup: {
    config: { apiKey: API_KEY, from: 'Acme <hello@acme.example>' },
    status: 'ready',
  },
  subject: 'Welcome',
  text: BODY_TEXT,
  to: RECIPIENT,
} as const satisfies SendEmailArgs;

type AnswerWithArgs = {
  readonly body: unknown;
  readonly status?: number;
};

const answerWith = ({ body, status = 200 }: AnswerWithArgs) =>
  vi.fn<Fetch>(async () => Response.json(body, { status }));

const readSent = (call: Parameters<Fetch> | undefined) =>
  JSON.parse(z.string().parse(call?.[1]?.body));

const never = () => Promise.withResolvers<never>().promise;

const servers: Server[] = [];

const listen = async (listener: RequestListener) => {
  const server = createServer(listener);
  const { promise, resolve } = Promise.withResolvers<undefined>();

  servers.push(server);
  server.listen(0, '127.0.0.1', () => {
    resolve(undefined);
  });
  await promise;

  const { port } = server.address() as AddressInfo;
  const forward: Fetch = (_input, init) =>
    fetch(`http://127.0.0.1:${port}/emails`, init);

  return forward;
};

const stallAccepted: RequestListener = (_request, response) => {
  response.writeHead(200, { 'content-type': 'application/json' });
  response.write('{"id":');
};

const stallRefused: RequestListener = (_request, response) => {
  response.writeHead(503);
  response.write('{');
};

afterEach(() => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections();
    server.close();
  }
});

describe('sendEmail', () => {
  it('sends the message once and answers the id', async () => {
    const fetch = answerWith({ body: { id: 'email-1' } });

    await expect(
      sendEmail({
        ...MESSAGE,
        fetch,
        html: '<p>Hello</p>',
        replyTo: 'desk@acme.example',
      }),
    ).resolves.toEqual({ id: 'email-1', status: 'sent' });
    expect(fetch).toHaveBeenCalledOnce();

    const [url, init] = fetch.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);

    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.method).toBe('POST');
    expect(headers.get('authorization')).toBe(`Bearer ${API_KEY}`);
    expect(headers.get('idempotency-key')).toBe('welcome/1');
    expect(readSent(fetch.mock.calls[0])).toEqual({
      from: 'Acme <hello@acme.example>',
      html: '<p>Hello</p>',
      reply_to: 'desk@acme.example',
      subject: 'Welcome',
      text: BODY_TEXT,
      to: RECIPIENT,
    });
  });

  it('leaves out what it was not given', async () => {
    const fetch = answerWith({ body: { id: 'email-1' } });

    await sendEmail({ ...MESSAGE, fetch });

    expect(Object.keys(readSent(fetch.mock.calls[0]))).toEqual([
      'from',
      'subject',
      'text',
      'to',
    ]);
  });

  it.each([
    { name: 'no id', toResponse: () => Response.json({}) },
    {
      name: 'a body that is no JSON',
      toResponse: () => new Response('<html>'),
    },
    {
      name: 'no body',
      toResponse: () => new Response(undefined, { status: 204 }),
    },
  ])('answers sent without an id for $name', async ({ toResponse }) => {
    const fetch = vi.fn<Fetch>(async () => toResponse());

    await expect(sendEmail({ ...MESSAGE, fetch })).resolves.toEqual({
      id: undefined,
      status: 'sent',
    });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('answers blocked for an incomplete setup, without a request', async () => {
    const fetch = answerWith({ body: { id: 'email-1' } });

    await expect(
      sendEmail({
        ...MESSAGE,
        fetch,
        setup: {
          problems: [
            { reason: 'missing', variable: 'RESEND_API_KEY' },
            { reason: 'malformed', variable: 'EMAIL_FROM' },
          ],
          status: 'incomplete',
        },
      }),
    ).resolves.toEqual({
      message:
        'Email is not set up. RESEND_API_KEY is missing. EMAIL_FROM is malformed.',
      reason: 'setup-incomplete',
      status: 'blocked',
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    { apiKey: API_KEY, from: 'Acme\r\nBcc: x@acme.example <a@acme.example>' },
    { apiKey: `${API_KEY}\n`, from: 'hello@acme.example' },
  ])('checks a config that was built by hand: %j', async (config) => {
    const fetch = answerWith({ body: { id: 'email-1' } });
    const result = await sendEmail({
      ...MESSAGE,
      fetch,
      setup: { config, status: 'ready' },
    });

    expect(result).toMatchObject({
      reason: 'setup-incomplete',
      status: 'blocked',
    });
    expect(JSON.stringify(result)).not.toMatch(/secret|acme/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    { to: `${RECIPIENT}\nBcc: x@acme.example` },
    { replyTo: 'desk@acme.example\r\nX: 1' },
    { subject: 'Welcome\nX: 1' },
    { idempotencyKey: 'welcome\n1' },
  ])('refuses a line break in %j, without a request', async (change) => {
    const fetch = answerWith({ body: { id: 'email-1' } });
    const result = await sendEmail({ ...MESSAGE, ...change, fetch });

    expect(result.status).toBe('refused');
    expect(JSON.stringify(result)).not.toContain('acme.example');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    { change: { to: TWO_ADDRESSES }, reason: 'recipient-malformed' },
    { change: { replyTo: TWO_ADDRESSES }, reason: 'reply-to-malformed' },
    {
      change: {
        setup: {
          config: { apiKey: API_KEY, from: TWO_ADDRESSES },
          status: 'ready',
        },
      },
      reason: 'setup-incomplete',
    },
  ] as const)(
    'answers $reason for a second address in the name, without a request',
    async ({ change, reason }) => {
      const fetch = answerWith({ body: { id: 'email-1' } });

      await expect(
        sendEmail({ ...MESSAGE, ...change, fetch }),
      ).resolves.toMatchObject({ reason });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each([400, 401, 403, 404, 409, 422, 429, 500])(
    'keeps what a %i answer repeats out of the result',
    async (status) => {
      const leak = `${API_KEY} ${RECIPIENT} ${BODY_TEXT}`;
      const fetch = answerWith({
        body: { id: leak, message: leak, name: leak },
        status,
      });
      const text = JSON.stringify(await sendEmail({ ...MESSAGE, fetch }));

      expect(text).toContain(`Resend answered ${status}.`);
      expect(text).not.toContain(API_KEY);
      expect(text).not.toContain(RECIPIENT);
      expect(text).not.toContain(BODY_TEXT);
    },
  );

  it('answers retry for a network failure, without the text of the error', async () => {
    const fetch = vi.fn<Fetch>(async () => {
      throw new TypeError(`fetch failed for ${API_KEY}`);
    });

    await expect(sendEmail({ ...MESSAGE, fetch })).resolves.toEqual({
      message: 'The provider could not be reached.',
      reason: 'unreachable',
      status: 'retry',
    });
  });

  it('ends at the timeout when nothing answers', async () => {
    const fetch = vi.fn<Fetch>(never);

    await expect(
      sendEmail({ ...MESSAGE, fetch, timeoutMs: 20 }),
    ).resolves.toMatchObject({ reason: 'timed-out', status: 'retry' });
    expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });

  it('ends at the timeout when a body never ends, and still knows the status', async () => {
    await expect(
      sendEmail({
        ...MESSAGE,
        fetch: await listen(stallAccepted),
        timeoutMs: 200,
      }),
    ).resolves.toEqual({ id: undefined, status: 'sent' });

    await expect(
      sendEmail({
        ...MESSAGE,
        fetch: await listen(stallRefused),
        timeoutMs: 200,
      }),
    ).resolves.toMatchObject({
      reason: 'provider-unavailable',
      status: 'retry',
    });
  });

  it('answers retry when the connection drops before an answer', async () => {
    const drop = await listen((request) => {
      request.socket.destroy();
    });

    await expect(sendEmail({ ...MESSAGE, fetch: drop })).resolves.toMatchObject(
      { reason: 'unreachable', status: 'retry' },
    );
  });

  it('does not follow a redirect with the message', async () => {
    const paths: (string | undefined)[] = [];
    const redirect: RequestListener = (request, response) => {
      paths.push(request.url);
      response.writeHead(307, { location: '/elsewhere' }).end();
    };

    await expect(
      sendEmail({ ...MESSAGE, fetch: await listen(redirect) }),
    ).resolves.toMatchObject({
      reason: 'unexpected-answer',
      status: 'blocked',
    });
    expect(paths).toEqual(['/emails']);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'throws for the timeout %d',
    async (timeoutMs) => {
      await expect(
        sendEmail({ ...MESSAGE, fetch: answerWith({ body: {} }), timeoutMs }),
      ).rejects.toThrow('timeoutMs must be a whole number');
    },
  );
});
