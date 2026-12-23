import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { definePagePaths } from './define-page-paths.util';
import { getLanguageFromPathname } from './get-language-from-pathname.util';

const paths = definePagePaths({
  collections: [],
  defaultLanguage: 'es',
  languages: ['es', 'en', 'nl'],
  pages: {
    en: { home: '/en' },
    es: { home: '/es' },
    nl: { home: '/nl' },
  },
});

describe('getLanguageFromPathname', () => {
  it.each([
    { expected: 'es', pathname: '/' },
    { expected: 'es', pathname: '' },
    { expected: 'es', pathname: '/es/articulos' },
    { expected: 'en', pathname: '/en' },
    { expected: 'en', pathname: '/en/articles/x' },
    { expected: 'nl', pathname: '/nl/' },
    { expected: 'es', pathname: '/nlx' },
    { expected: 'es', pathname: '/english' },
    { expected: 'es', pathname: '/articles/en' },
  ])('reads $expected from $pathname', ({ expected, pathname }) => {
    expect(getLanguageFromPathname({ pathname, paths })).toBe(expected);
  });

  it('answers a language of the table', () => {
    expectTypeOf(
      getLanguageFromPathname({ pathname: '/en', paths }),
    ).toEqualTypeOf<'en' | 'es' | 'nl'>();
  });
});
