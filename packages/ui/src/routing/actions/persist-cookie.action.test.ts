import type { ActionFunctionArgs } from 'react-router';

import { redirect, replace } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';

import type { PersistCookieEntry } from './routing.types';

import { action } from './persist-cookie.action';

type CallActionArgs = {
  readonly currentUrl?: string;
  readonly entries?: readonly PersistCookieEntry[];
  readonly entriesRaw?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly requestOrigin?: string;
  readonly shouldReplace?: boolean;
};

const ORIGIN = 'https://example.com';

const sortingSlice = (value: unknown) => JSON.stringify({ value, version: 1 });

type CookieCase = {
  readonly key: string;
  readonly value: string;
};

const cookieEntry = ({ key, value }: CookieCase) => ({
  key,
  searchParamKey: '',
  searchParamValue: '',
  value,
});

const callAction = async ({
  currentUrl = '/grid?page=1',
  entries = [],
  entriesRaw = JSON.stringify(entries),
  headers = {},
  requestOrigin = ORIGIN,
  shouldReplace = false,
}: CallActionArgs) => {
  const formData = new FormData();
  formData.set('currentUrl', currentUrl);
  formData.set('entries', entriesRaw);
  if (shouldReplace) formData.set('replace', 'true');

  const request = new Request(`${requestOrigin}/_action/persist-cookie`, {
    body: formData,
    headers,
    method: 'POST',
  });

  return action({ request } as ActionFunctionArgs);
};

const expectRefusedEntries = async (entries: readonly PersistCookieEntry[]) => {
  const response = await callAction({ entries });

  expect(response.status).toBe(400);
  expect(await response.text()).toBe('Refused cookie entry');
  expect(response.headers.get('set-cookie')).toBeNull();
  expect(response.headers.get('location')).toBeNull();
};

describe('persist-cookie.action', () => {
  describe('what it writes', () => {
    it.each([
      { respond: redirect, shouldReplace: false },
      { respond: replace, shouldReplace: true },
    ])(
      'answers like the router redirect it stands for, with shouldReplace $shouldReplace',
      async ({ respond, shouldReplace }) => {
        const response = await callAction({
          entries: [{ searchParamKey: 'filters', searchParamValue: '{}' }],
          shouldReplace,
        });

        const location = response.headers.get('Location') ?? '';

        expect(response.status).toBe(302);
        expect(new Map(response.headers)).toStrictEqual(
          new Map(respond(location).headers),
        );
      },
    );

    it('redirects when a query param value changes and sets cookies', async () => {
      const value = sortingSlice([{ columnKey: 'id', direction: 'desc' }]);
      const response = await callAction({
        currentUrl: '/grid?page=1&sort=asc',
        entries: [
          {
            key: 'table-state-grid-sorting',
            searchParamKey: 'sort',
            searchParamValue: 'desc',
            value,
          },
        ],
      });

      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/grid?page=1&sort=desc');
      expect(response.headers.get('set-cookie')).toContain(
        `table-state-grid-sorting=${encodeURIComponent(value)}`,
      );
    });

    it('returns no-content without redirect when query params are unchanged', async () => {
      const response = await callAction({
        currentUrl: '/grid?page=1&sort=asc',
        entries: [
          {
            key: 'table-state-grid-sorting',
            searchParamKey: 'sort',
            searchParamValue: 'asc',
            value: sortingSlice([]),
          },
        ],
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('location')).toBeNull();
      expect(response.headers.get('set-cookie')).toContain(
        'table-state-grid-sorting=',
      );
    });

    it('returns no-content when only cookie entries are provided', async () => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'my-app-theme', value: 'dark' })],
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('set-cookie')).toContain('my-app-theme=dark');
    });

    it('redirects when deleting an existing query param', async () => {
      const response = await callAction({
        currentUrl: '/grid?page=1&filters=paid',
        entries: [
          {
            searchParamKey: 'filters',
            searchParamValue: '',
          },
        ],
      });

      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/grid?page=1');
    });

    it('sets no cookie for an entry that only changes a query param', async () => {
      const response = await callAction({
        entries: [{ searchParamKey: 'page', searchParamValue: '2' }],
      });

      expect(response.status).toBe(302);
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it.each<{ readonly entry: PersistCookieEntry; readonly kind: string }>([
      { entry: cookieEntry({ key: 'theme', value: '' }), kind: 'empty' },
      {
        entry: { key: 'theme', searchParamKey: '', searchParamValue: '' },
        kind: 'absent',
      },
    ])(
      'expires a cookie the package builds when its value is $kind',
      async ({ entry }) => {
        const response = await callAction({ entries: [entry] });

        expect(response.status).toBe(204);
        expect(response.headers.get('set-cookie')).toContain(
          'theme=; expires=Thu, 01 Jan 1970 00:00:00 GMT',
        );
      },
    );
  });

  describe('cookie names', () => {
    it.each([
      { key: 'session', reason: 'a name the package does not build' },
      { key: 'my-app-session', reason: 'a name the package does not build' },
      { key: 'themes', reason: 'a name the package does not build' },
      { key: '-theme', reason: 'a name the package does not build' },
      {
        key: 'table-state-grid-session',
        reason: 'a name the package does not build',
      },
      {
        key: 'table-state--sorting',
        reason: 'a name the package does not build',
      },
      { key: 'grid-sorting', reason: 'a name the package does not build' },
      {
        key: 'table-state-a; Domain=example.org; x-sorting',
        reason: 'not a cookie name',
      },
      { key: 'my app-theme', reason: 'not a cookie name' },
      { key: 'a=b-theme', reason: 'not a cookie name' },
      { key: 'a,b-language', reason: 'not a cookie name' },
      { key: 'a"b-language', reason: 'not a cookie name' },
    ])('refuses $key, $reason', async ({ key }) => {
      await expectRefusedEntries([cookieEntry({ key, value: '' })]);
    });

    it('refuses the whole request when one of its names is refused', async () => {
      await expectRefusedEntries([
        cookieEntry({ key: 'theme', value: 'dark' }),
        cookieEntry({ key: 'session', value: 'x' }),
      ]);
    });
  });

  describe('cookie values', () => {
    it.each(['light', 'dark', ''])(
      'accepts the theme value %j',
      async (value) => {
        const response = await callAction({
          entries: [cookieEntry({ key: 'my-app-theme', value })],
        });

        expect(response.status).toBe(204);
      },
    );

    it.each(['system', 'sunset', 'DARK'])(
      'refuses the theme value %s',
      async (value) => {
        await expectRefusedEntries([
          cookieEntry({ key: 'my-app-theme', value }),
        ]);
      },
    );

    it.each([
      { key: 'my-app-global-settings', kind: 'global settings' },
      { key: 'table-state-my-app-grid-columnOrder', kind: 'a table slice' },
    ])(
      'refuses a $kind value that is not the versioned payload',
      async ({ key }) => {
        await Promise.all(
          ['plain', '[1]', '{"version":0,"value":{}}', 'null'].map((value) =>
            expectRefusedEntries([cookieEntry({ key, value })]),
          ),
        );
      },
    );

    it('accepts a value as long as MAX_COOKIE_ENTRY_VALUE_LENGTH', async () => {
      const response = await callAction({
        entries: [
          cookieEntry({
            key: 'my-app-language',
            value: 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH),
          }),
        ],
      });

      expect(response.status).toBe(204);
    });

    it('refuses a value longer than MAX_COOKIE_ENTRY_VALUE_LENGTH', async () => {
      await expectRefusedEntries([
        cookieEntry({
          key: 'my-app-language',
          value: 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
        }),
      ]);
    });

    it('refuses a query param value longer than MAX_COOKIE_ENTRY_VALUE_LENGTH', async () => {
      await expectRefusedEntries([
        {
          searchParamKey: 'filters',
          searchParamValue: 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
        },
      ]);
    });
  });

  describe('currentUrl', () => {
    it.each([
      'https://evil.example/',
      '//evil.example',
      String.raw`/\evil.example`,
      String.raw`\\evil.example`,
      '/.//evil.example/',
      '/..//evil.example',
      '/a/..//evil.example',
      'http://example.com/grid',
      `${ORIGIN}/grid`,
      'grid',
      '',
      'javascript:alert(1)',
      'http://[',
      '/grid\tx',
      '/grid\nx',
      '/grid x',
      '/gridé',
    ])('refuses %j and sends no Location', async (currentUrl) => {
      const response = await callAction({
        currentUrl,
        entries: [{ searchParamKey: 'q', searchParamValue: '1' }],
      });

      expect(response.status).toBe(400);
      expect(await response.text()).toBe('currentUrl is not a path');
      expect(response.headers.get('location')).toBeNull();
    });

    it.each([
      { currentUrl: '/grid', location: '/grid?q=1' },
      { currentUrl: '/grid?page=2#top', location: '/grid?page=2&q=1' },
      { currentUrl: '/a/../grid', location: '/grid?q=1' },
      {
        currentUrl: '/%2F%2Fevil.example',
        location: '/%2F%2Fevil.example?q=1',
      },
    ])(
      'redirects $currentUrl to the relative path $location',
      async ({ currentUrl, location }) => {
        const response = await callAction({
          currentUrl,
          entries: [{ searchParamKey: 'q', searchParamValue: '1' }],
        });

        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(location);
      },
    );
  });

  describe('where the request comes from', () => {
    it.each<Readonly<Record<string, string>>>([
      { 'Sec-Fetch-Site': 'cross-site' },
      { 'Sec-Fetch-Site': 'same-site' },
      { 'Sec-Fetch-Site': 'none' },
      { Origin: 'https://evil.example' },
      { Origin: 'https://example.com.evil.example' },
      { Origin: 'https://example.com:8443' },
      { Origin: 'null' },
      { Origin: 'not a url' },
      { Origin: ORIGIN, 'Sec-Fetch-Site': 'cross-site' },
    ])('refuses a request with %o', async (headers) => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'theme', value: '' })],
        headers,
      });

      expect(response.status).toBe(403);
      expect(await response.text()).toBe('Cross-origin request');
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it.each<Readonly<Record<string, string>>>([
      {},
      { Origin: ORIGIN },
      { 'Sec-Fetch-Site': 'same-origin' },
      { Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin' },
      { Origin: 'http://example.com' },
      { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin' },
    ])('accepts a request with %o', async (headers) => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'theme', value: 'dark' })],
        headers,
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('set-cookie')).toContain('theme=dark');
    });

    describe('behind a proxy that ends TLS, with request.url on http://', () => {
      const requestOrigin = 'http://example.com';

      it.each<Readonly<Record<string, string>>>([
        { Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin' },
        { Origin: ORIGIN },
        { Host: 'example.com', Origin: ORIGIN },
      ])('saves and redirects a browser request with %o', async (headers) => {
        const response = await callAction({
          currentUrl: '/grid?page=1',
          entries: [
            {
              key: 'my-app-theme',
              searchParamKey: 'page',
              searchParamValue: '2',
              value: 'dark',
            },
          ],
          headers,
          requestOrigin,
        });

        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe('/grid?page=2');
        expect(response.headers.get('set-cookie')).toContain(
          'my-app-theme=dark',
        );
      });

      it('matches the Origin host against the first X-Forwarded-Host', async () => {
        const response = await callAction({
          entries: [cookieEntry({ key: 'theme', value: 'dark' })],
          headers: {
            Origin: ORIGIN,
            'X-Forwarded-Host': 'example.com, proxy.internal',
          },
          requestOrigin: 'http://internal:3000',
        });

        expect(response.status).toBe(204);
      });

      it('refuses an Origin host that no server-side host names', async () => {
        const response = await callAction({
          entries: [cookieEntry({ key: 'theme', value: 'dark' })],
          headers: { Host: 'internal:3000', Origin: ORIGIN },
          requestOrigin: 'http://internal:3000',
        });

        expect(response.status).toBe(403);
        expect(await response.text()).toBe('Cross-origin request');
      });
    });
  });

  describe('the Secure attribute', () => {
    const themeAndDeletion = [
      cookieEntry({ key: 'my-app-language', value: 'nl' }),
      cookieEntry({ key: 'my-app-theme', value: '' }),
    ];

    it.each<{
      readonly headers: Readonly<Record<string, string>>;
      readonly requestOrigin: string;
      readonly suffix: string;
    }>([
      { headers: {}, requestOrigin: ORIGIN, suffix: '; SameSite=Lax; Secure' },
      {
        headers: { Origin: ORIGIN, 'X-Forwarded-Proto': 'https' },
        requestOrigin: 'http://example.com',
        suffix: '; SameSite=Lax; Secure',
      },
      {
        headers: {},
        requestOrigin: 'http://localhost:5173',
        suffix: '; SameSite=Lax',
      },
      {
        headers: { Origin: 'http://example.com', 'X-Forwarded-Proto': 'http' },
        requestOrigin: 'http://example.com',
        suffix: '; SameSite=Lax',
      },
    ])(
      'ends every Set-Cookie with "$suffix" for $requestOrigin with $headers',
      async ({ headers, requestOrigin, suffix }) => {
        const response = await callAction({
          entries: themeAndDeletion,
          headers,
          requestOrigin,
        });
        const cookies = response.headers.getSetCookie();

        expect(response.status).toBe(204);
        expect(cookies).toHaveLength(2);
        expect(cookies.every((cookie) => cookie.endsWith(suffix))).toBe(true);
      },
    );

    it('marks the cookies of a redirect Secure too', async () => {
      const response = await callAction({
        currentUrl: '/grid?page=1',
        entries: [
          {
            key: 'my-app-theme',
            searchParamKey: 'page',
            searchParamValue: '2',
            value: 'dark',
          },
        ],
      });

      expect(response.status).toBe(302);
      expect(response.headers.get('set-cookie')).toMatch(/; Secure$/u);
    });
  });

  describe('malformed input', () => {
    it.each([
      { entriesRaw: '{', kind: 'not JSON' },
      { entriesRaw: '', kind: 'an empty string' },
      { entriesRaw: '{"key":"theme"}', kind: 'not an array' },
      { entriesRaw: '["theme"]', kind: 'a list holding a string' },
      {
        entriesRaw: '[{"searchParamValue":""}]',
        kind: 'missing searchParamKey',
      },
      {
        entriesRaw: '[{"key":1,"searchParamKey":"","searchParamValue":""}]',
        kind: 'a key that is not a string',
      },
      {
        entriesRaw:
          '[{"key":"theme","value":1,"searchParamKey":"","searchParamValue":""}]',
        kind: 'a value that is not a string',
      },
    ])('answers 400 to entries with $kind', async ({ entriesRaw }) => {
      const response = await callAction({ entriesRaw });

      expect(response.status).toBe(400);
      expect(await response.text()).toBe('Malformed entries');
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it('answers 400 to a body that is not a form', async () => {
      const request = new Request(`${ORIGIN}/_action/persist-cookie`, {
        body: '{}',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });

      const response = await action({ request } as ActionFunctionArgs);

      expect(response.status).toBe(400);
      expect(await response.text()).toBe('Missing entries or currentUrl');
    });

    it.each(['currentUrl', 'entries'])(
      'answers 400 to a form with no %s',
      async (field) => {
        const formData = new FormData();
        formData.set('currentUrl', '/grid');
        formData.set('entries', '[]');
        formData.delete(field);

        const response = await action({
          request: new Request(`${ORIGIN}/_action/persist-cookie`, {
            body: formData,
            method: 'POST',
          }),
        } as ActionFunctionArgs);

        expect(response.status).toBe(400);
        expect(await response.text()).toBe('Missing entries or currentUrl');
      },
    );
  });
});
