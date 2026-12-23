import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { PagePaths } from './language.types';

import { definePagePaths } from './define-page-paths.util';

type Args = Parameters<
  typeof definePagePaths<'en' | 'es', 'articles' | 'home'>
>[0];

type Complete = {
  readonly collections: readonly ['articles'];
  readonly defaultLanguage: 'es';
  readonly languages: readonly ['es', 'en'];
  readonly pages: { readonly en: Table; readonly es: Table };
};

type Override<TChange> = Omit<Complete, keyof TChange> & TChange;

type Table = { readonly articles: string; readonly home: string };

describe('definePagePaths', () => {
  it('answers the table it was given, typed by its languages and page ids', () => {
    const table = {
      en: { articles: '/en/articles', home: '/en' },
      es: { articles: '/es/articulos', home: '/es' },
    };

    const paths = definePagePaths({
      collections: ['articles'],
      defaultLanguage: 'es',
      languages: ['es', 'en'],
      pages: table,
    });

    expect(paths).toStrictEqual({
      collections: ['articles'],
      defaultLanguage: 'es',
      languages: ['es', 'en'],
      pages: table,
    });
    expectTypeOf(paths).toEqualTypeOf<
      PagePaths<'en' | 'es', 'articles' | 'home'>
    >();
  });

  it.each([
    { language: 'en', path: '/es/articles' },
    { language: 'en', path: 'en/articles' },
    { language: 'en', path: '/english/articles' },
    { language: 'en', path: '//en/articles' },
  ])('refuses the $language path $path', ({ language, path }) => {
    expect(() =>
      definePagePaths({
        collections: [],
        defaultLanguage: 'es',
        languages: ['es', 'en'],
        pages: {
          en: { articles: path, home: '/en' },
          es: { articles: '/es/articulos', home: '/es' },
        },
      }),
    ).toThrow(`The ${language} path ${path} is not under /${language}`);
  });

  it.each([
    { language: 'es', path: '/es/' },
    { language: 'en', path: '/en/articles/' },
    { language: 'en', path: '/en/articles//' },
  ])(
    'refuses the $language path $path, which ends with /',
    ({ language, path }) => {
      expect(() =>
        definePagePaths({
          collections: [],
          defaultLanguage: 'es',
          languages: ['es', 'en'],
          pages: {
            en: {
              articles: language === 'en' ? path : '/en/articles',
              home: '/en',
            },
            es: {
              articles: '/es/articulos',
              home: language === 'es' ? path : '/es',
            },
          },
        }),
      ).toThrow(`The ${language} path ${path} ends with /`);
    },
  );

  it.each([
    { language: String.raw`\x` },
    { language: '/x' },
    { language: 'x/y' },
    { language: '..' },
    { language: '' },
    { language: '%2F' },
  ])('refuses the language $language', ({ language }) => {
    const message = `The language ${JSON.stringify(language)} is not a language tag`;

    expect(() =>
      definePagePaths({
        collections: [],
        defaultLanguage: 'es',
        languages: ['es', language],
        pages: { es: { home: '/es' }, [language]: { home: `/${language}` } },
      }),
    ).toThrow(message);
    expect(() =>
      definePagePaths<string, 'home'>({
        collections: [],
        defaultLanguage: language,
        languages: ['es'],
        pages: { es: { home: '/es' } },
      }),
    ).toThrow(message);
  });

  it('accepts a language tag with a region', () => {
    expect(
      definePagePaths({
        collections: [],
        defaultLanguage: 'es-MX',
        languages: ['es-MX'],
        pages: { 'es-MX': { home: '/es-MX' } },
      }).defaultLanguage,
    ).toBe('es-MX');
  });

  it('refuses a page or a language missing from the table', () => {
    expectTypeOf<Complete>().toExtend<Args>();
    expectTypeOf<
      Override<{ readonly pages: { readonly es: Table } }>
    >().not.toExtend<Args>();
    expectTypeOf<
      Override<{
        readonly pages: {
          readonly en: { readonly home: string };
          readonly es: Table;
        };
      }>
    >().not.toExtend<Args>();
  });

  it('refuses a default language or a collection outside the table', () => {
    expectTypeOf<
      Override<{ readonly defaultLanguage: 'fr' }>
    >().not.toExtend<Args>();
    expectTypeOf<
      Override<{ readonly languages: readonly ['es', 'en', 'fr'] }>
    >().not.toExtend<Args>();
    expectTypeOf<
      Override<{ readonly collections: readonly ['about'] }>
    >().not.toExtend<Args>();
  });
});
