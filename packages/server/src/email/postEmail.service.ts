/**
 * The timer covers the answer's body as well as its headers. It is raced against each
 * step, so the call ends on time even when a `fetch` passed in ignores the signal.
 */

import type { SendEmailArgs } from './email.types.ts';

import { readAnswer } from './readAnswer.service.ts';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

type PostEmailArgs = {
  readonly apiKey: string;
  readonly content: Readonly<Record<string, string | undefined>>;
  readonly fetch: NonNullable<SendEmailArgs['fetch']>;
  readonly idempotencyKey: string;
  readonly timeoutMs: number;
};

export const postEmail = async ({
  apiKey,
  content,
  fetch: request,
  idempotencyKey,
  timeoutMs,
}: PostEmailArgs) => {
  const controller = new AbortController();
  const expiry = Promise.withResolvers<never>();
  const timer = setTimeout(() => {
    controller.abort();
    expiry.reject(new Error('The time for the request is up.'));
  }, timeoutMs);

  try {
    const response = await Promise.race([
      expiry.promise,
      request(RESEND_ENDPOINT, {
        body: JSON.stringify(content),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
          'User-Agent': 'lcabrera-server',
        },
        method: 'POST',
        redirect: 'manual',
        signal: controller.signal,
      }),
    ]);

    return {
      body: await readAnswer({ expiry: expiry.promise, response }),
      httpStatus: response.status,
      isAccepted: response.ok,
      status: 'answered',
    } as const;
  } catch {
    return {
      status: controller.signal.aborted ? 'timed-out' : 'unreachable',
    } as const;
  } finally {
    clearTimeout(timer);
  }
};
