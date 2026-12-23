import type { ActionFunctionArgs } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';

import type { PersistCookieEntry } from './routing.types';

import { action } from './persist-cookie.action';

type CallActionArgs = {
  readonly currentUrl?: string;
  readonly entries?: readonly PersistCookieEntry[];
  readonly entriesRaw?: string;
  readonly headers?: Readonly<Record<string, string>>;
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
}: CallActionArgs) => {
  const formData = new FormData();
  formData.set('currentUrl', currentUrl);
  formData.set('entries', entriesRaw);

  const request = new Request(`${ORIGIN}/_action/persist-cookie`, {
    body: formData,
    headers,
    method: 'POST',
  });

  return action({ request } as ActionFunctionArgs);
};

describe('persist-cookie.action', () => {
  describe('what it writes', () => {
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
      expect(response.headers.get('location')).toBe(
        `${ORIGIN}/grid?page=1&sort=desc`,
      );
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
      expect(response.headers.get('location')).toBe(`${ORIGIN}/grid?page=1`);
    });

    it('sets no cookie for an entry that only changes a query param', async () => {
      const response = await callAction({
        entries: [{ searchParamKey: 'page', searchParamValue: '2' }],
      });

      expect(response.status).toBe(302);
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it('expires a cookie the package builds when its value is empty', async () => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'theme', value: '' })],
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('set-cookie')).toContain(
        'theme=; expires=Thu, 01 Jan 1970 00:00:00 GMT',
      );
    });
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
      const response = await callAction({
        entries: [cookieEntry({ key, value: '' })],
      });

      expect(response.status).toBe(400);
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it('refuses the whole request when one of its names is refused', async () => {
      const response = await callAction({
        entries: [
          cookieEntry({ key: 'theme', value: 'dark' }),
          cookieEntry({ key: 'session', value: 'x' }),
        ],
      });

      expect(response.status).toBe(400);
      expect(response.headers.get('set-cookie')).toBeNull();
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
        const response = await callAction({
          entries: [cookieEntry({ key: 'my-app-theme', value })],
        });

        expect(response.status).toBe(400);
        expect(response.headers.get('set-cookie')).toBeNull();
      },
    );

    it.each([
      { key: 'my-app-global-settings', kind: 'global settings' },
      { key: 'table-state-my-app-grid-columnOrder', kind: 'a table slice' },
    ])(
      'refuses a $kind value that is not the versioned payload',
      async ({ key }) => {
        const responses = await Promise.all(
          ['plain', '[1]', '{"version":0,"value":{}}', 'null'].map((value) =>
            callAction({ entries: [cookieEntry({ key, value })] }),
          ),
        );

        expect(responses.map(({ status }) => status)).toEqual([
          400, 400, 400, 400,
        ]);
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
      const response = await callAction({
        entries: [
          cookieEntry({
            key: 'my-app-language',
            value: 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
          }),
        ],
      });

      expect(response.status).toBe(400);
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it('refuses a query param value longer than MAX_COOKIE_ENTRY_VALUE_LENGTH', async () => {
      const response = await callAction({
        entries: [
          {
            searchParamKey: 'filters',
            searchParamValue: 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1),
          },
        ],
      });

      expect(response.status).toBe(400);
      expect(response.headers.get('location')).toBeNull();
    });
  });

  describe('currentUrl', () => {
    it.each([
      'https://evil.example/',
      '//evil.example',
      String.raw`/\evil.example`,
      String.raw`\\evil.example`,
      'http://example.com/grid',
      'javascript:alert(1)',
      'http://[',
    ])('refuses %s and sends no Location', async (currentUrl) => {
      const response = await callAction({
        currentUrl,
        entries: [{ searchParamKey: 'q', searchParamValue: '1' }],
      });

      expect(response.status).toBe(400);
      expect(response.headers.get('location')).toBeNull();
    });

    it.each([
      {
        currentUrl: '/.//evil.example/',
        location: `${ORIGIN}//evil.example/?q=1`,
      },
      { currentUrl: `${ORIGIN}/grid`, location: `${ORIGIN}/grid?q=1` },
      { currentUrl: 'grid', location: `${ORIGIN}/_action/grid?q=1` },
    ])(
      'redirects $currentUrl to a path on the request origin',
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
      { Origin: 'http://example.com' },
      { Origin: 'null' },
      { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin' },
      { Origin: ORIGIN, 'Sec-Fetch-Site': 'cross-site' },
    ])('refuses a request with %o', async (headers) => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'theme', value: '' })],
        headers,
      });

      expect(response.status).toBe(403);
      expect(response.headers.get('set-cookie')).toBeNull();
    });

    it.each<Readonly<Record<string, string>>>([
      {},
      { Origin: ORIGIN },
      { 'Sec-Fetch-Site': 'same-origin' },
      { Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin' },
    ])('accepts a request with %o', async (headers) => {
      const response = await callAction({
        entries: [cookieEntry({ key: 'theme', value: 'dark' })],
        headers,
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('set-cookie')).toContain('theme=dark');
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
    });
  });
});
