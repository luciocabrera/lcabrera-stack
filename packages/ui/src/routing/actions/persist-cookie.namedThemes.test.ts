import type { ActionFunctionArgs } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { action } from './persist-cookie.action';

type PostArgs = {
  readonly isNamedTheme?: unknown;
  readonly key?: string;
  readonly value: string;
};

const post = ({ isNamedTheme, key = 'my-app-theme', value }: PostArgs) => {
  const body = new FormData();
  body.set('currentUrl', '/');
  body.set(
    'entries',
    JSON.stringify([
      { isNamedTheme, key, searchParamKey: '', searchParamValue: '', value },
    ]),
  );

  return action({
    request: new Request('https://example.test/_action/persist-cookie', {
      body,
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs);
};

describe('persist-cookie action with a named theme', () => {
  it.each([
    { saved: 'forest', value: 'forest' },
    { saved: 'system', value: 'system' },
    { saved: 'tinta%3B%20a%C3%B1il', value: 'tinta; añil' },
  ])('saves the key $value', async ({ saved, value }) => {
    const response = await post({ isNamedTheme: true, value });

    expect(response.status).toBe(204);
    expect(response.headers.get('Set-Cookie')).toContain(
      `my-app-theme=${saved};`,
    );
  });

  it('takes a key only from an entry marked as one, and only for the theme cookie', async () => {
    const statuses = await Promise.all(
      [
        { isNamedTheme: true, value: 'forest' },
        { isNamedTheme: false, value: 'forest' },
        { value: 'forest' },
        { isNamedTheme: true, key: 'session', value: 'forest' },
        { isNamedTheme: true, key: 'my-app-global-settings', value: 'forest' },
      ].map(async (entry) => {
        const { status } = await post(entry);

        return status;
      }),
    );

    expect(statuses).toEqual([204, 400, 400, 400, 400]);
  });

  it('refuses a mark that is not a boolean', async () => {
    const response = await post({ isNamedTheme: 'yes', value: 'forest' });

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('Malformed entries');
  });
});
