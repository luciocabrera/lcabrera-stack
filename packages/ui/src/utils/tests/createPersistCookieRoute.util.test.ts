import { describe, expect, it, vi } from 'vite-plus/test';

import { createPersistCookieRoute } from './createPersistCookieRoute.util';

const post = (body: FormData) => ({
  request: new Request('https://app.test/_action/persist-cookie', {
    body,
    method: 'POST',
  }),
});

describe('createPersistCookieRoute', () => {
  it('hands over every posted entry as a cookie', async () => {
    const onPersist = vi.fn();
    const body = new FormData();
    body.set(
      'entries',
      JSON.stringify([
        { key: 'a', value: '{"b":1}' },
        { key: 'c', value: 'd' },
      ]),
    );

    const response = await createPersistCookieRoute({ onPersist }).action(
      post(body),
    );

    expect(onPersist.mock.calls.flat()).toStrictEqual([
      'a=%7B%22b%22%3A1%7D',
      'c=d',
    ]);
    expect(response.status).toBe(204);
  });

  it('refuses a post without entries', async () => {
    const { action } = createPersistCookieRoute({});
    const emptyPost = post(new FormData());

    await expect(action(emptyPost)).rejects.toThrow('Nothing is saved.');
  });
});
