import { definePagePaths } from '@lcabrera/utils/language/define-page-paths.util';
import { describe, expect, it } from 'vite-plus/test';

import { createLanguageRedirectLoader } from './createLanguageRedirectLoader.util';

const paths = definePagePaths({
  collections: [],
  defaultLanguage: 'es',
  languages: ['es', 'en'],
  pages: { en: { home: '/en' }, es: { home: '/es' } },
});

const loader = createLanguageRedirectLoader({ appId: 'my-app', paths });

type RedirectCase = {
  readonly expected: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly reason: string;
};

const redirectFor = (headers: Readonly<Record<string, string>>) =>
  loader({ request: new Request('https://example.test/', { headers }) });

describe('createLanguageRedirectLoader', () => {
  it.each<RedirectCase>([
    {
      expected: '/en',
      headers: {
        'Accept-Language': 'es',
        Cookie: 'theme=dark; my-app-language=en',
      },
      reason: 'the saved language over the browser’s',
    },
    {
      expected: '/es',
      headers: { 'Accept-Language': 'en', Cookie: 'my-app-language=es' },
      reason: 'the saved default language over the browser’s',
    },
    {
      expected: '/en',
      headers: { 'Accept-Language': 'en', Cookie: 'my-app-language=fr' },
      reason: 'the browser’s language over a saved one the paths lack',
    },
    {
      expected: '/en',
      headers: { 'Accept-Language': 'en', Cookie: 'language=es' },
      reason: 'the browser’s language over the cookie of no app',
    },
    {
      expected: '/en',
      headers: { 'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.8' },
      reason: 'the browser’s best language the paths have',
    },
    {
      expected: '/es',
      headers: { 'Accept-Language': 'de,fr;q=0.9' },
      reason: 'the default when the browser asks for none of them',
    },
    {
      expected: '/es',
      headers: {},
      reason: 'the default without a cookie or a header',
    },
  ])('redirects to $reason', ({ expected, headers }) => {
    const response = redirectFor(headers);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe(expected);
  });

  it('keeps every cache from sharing the answer', () => {
    const { headers } = redirectFor({ 'Accept-Language': 'en' });

    expect(headers.get('Cache-Control')).toBe('no-store');
    expect(headers.get('Vary')).toBe('Accept-Language, Cookie');
  });

  it('reads the unscoped cookie when the app has no id', () => {
    const response = createLanguageRedirectLoader({ paths })({
      request: new Request('https://example.test/', {
        headers: { 'Accept-Language': 'es', Cookie: 'language=en' },
      }),
    });

    expect(response.headers.get('Location')).toBe('/en');
  });
});
