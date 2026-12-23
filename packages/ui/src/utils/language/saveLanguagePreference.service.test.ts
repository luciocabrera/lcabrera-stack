import { definePagePaths } from '@lcabrera/utils/language/define-page-paths.util';
import { createStaticHandler } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { action } from '#ui/routing/actions/persist-cookie.action';
import { createLanguageRedirectLoader } from '#ui/routing/loaders/createLanguageRedirectLoader.util';

import { saveLanguagePreference } from './saveLanguagePreference.service';

const ORIGIN = 'https://example.test';

const paths = definePagePaths({
  collections: [],
  defaultLanguage: 'es',
  languages: ['es', 'en'],
  pages: { en: { home: '/en' }, es: { home: '/es' } },
});

const server = createStaticHandler([
  { action, id: 'persist-cookie', path: PERSIST_COOKIE_ACTION },
]);

const fetchFromRouter: typeof fetch = async (input, init) =>
  (await server.queryRoute(
    new Request(
      new URL(input instanceof Request ? input.url : input, ORIGIN),
      init,
    ),
  )) as Response;

const serveFromAction = () => {
  const fetchMock = vi.fn(fetchFromRouter);
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('document', { cookie: '' });
  vi.stubGlobal(
    'location',
    new URL('/es/articulos/el-mejor-dia?page=2', ORIGIN),
  );

  return fetchMock;
};

describe('saveLanguagePreference', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the language to the persist-cookie route, to outlive the page', async () => {
    const fetchMock = serveFromAction();

    await saveLanguagePreference({ appId: 'my-app', language: 'en' });

    const [input, init] = fetchMock.mock.calls[0] ?? [];
    const body = init?.body as FormData;

    expect(input).toBe(PERSIST_COOKIE_ACTION);
    expect(init).toMatchObject({ keepalive: true, method: 'POST' });
    expect(body.get('currentUrl')).toBe(
      `${ORIGIN}/es/articulos/el-mejor-dia?page=2`,
    );
    expect(JSON.parse(body.get('entries') as string)).toStrictEqual([
      {
        key: 'my-app-language',
        searchParamKey: '',
        searchParamValue: '',
        value: 'en',
      },
    ]);
  });

  it('has the server set the cookie the redirect of / reads, not the page', async () => {
    serveFromAction();

    const response = await saveLanguagePreference({
      appId: 'my-app',
      language: 'en',
    });
    const cookie = response.headers.get('Set-Cookie') ?? '';
    const redirect = createLanguageRedirectLoader({ appId: 'my-app', paths })({
      request: new Request(`${ORIGIN}/`, {
        headers: {
          'Accept-Language': 'es',
          Cookie: cookie.split(';', 1).join(''),
        },
      }),
    });

    expect(response.status).toBe(204);
    expect(cookie).toMatch(
      /^my-app-language=en; expires=.+; path=\/; SameSite=Lax$/u,
    );
    expect(redirect.headers.get('Location')).toBe('/en');
    expect(document.cookie).toBe('');
  });

  it('saves the unscoped language cookie when the app has no id', async () => {
    serveFromAction();

    const response = await saveLanguagePreference({ language: 'es' });

    expect(response.headers.get('Set-Cookie')).toMatch(/^language=es;/u);
  });
});
