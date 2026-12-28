import { describe, expect, it } from 'vite-plus/test';

import { readAnswer } from './readAnswer.service.ts';

const never = () => Promise.withResolvers<never>().promise;

describe('readAnswer', () => {
  it('reads the JSON of the response', async () => {
    await expect(
      readAnswer({ expiry: never(), response: Response.json({ id: 'a' }) }),
    ).resolves.toEqual({ id: 'a' });
  });

  it('answers nothing for a body that is no JSON', async () => {
    await expect(
      readAnswer({ expiry: never(), response: new Response('<html>') }),
    ).resolves.toBeUndefined();
  });

  it('answers nothing when the time is up, also for a body that ignores the signal', async () => {
    const response = new Response();

    Object.defineProperty(response, 'json', { value: never });

    const expiry = Promise.reject(new Error('late'));

    await expect(readAnswer({ expiry, response })).resolves.toBeUndefined();
  });
});
