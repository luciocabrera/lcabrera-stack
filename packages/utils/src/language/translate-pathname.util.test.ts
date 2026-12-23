import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { definePagePaths } from './define-page-paths.util';
import { translatePathname } from './translate-pathname.util';

const paths = definePagePaths({
  collections: ['articles', 'topics'],
  defaultLanguage: 'es',
  languages: ['es', 'en', 'nl'],
  pages: {
    en: {
      about: '/en/about',
      articles: '/en/articles',
      home: '/en',
      privacy: '/en/privacy',
      topics: '/en/articles/topics',
    },
    es: {
      about: '/es/sobre',
      articles: '/es/articulos',
      home: '/es',
      privacy: '/es/privacidad',
      topics: '/es/articulos/temas',
    },
    nl: {
      about: '/nl/over',
      articles: '/nl/artikelen',
      home: '/nl',
      privacy: '/nl/privacy',
      topics: '/nl/artikelen/onderwerpen',
    },
  },
});

type Language = (typeof paths.languages)[number];

type PageId = keyof typeof paths.pages.en;

describe('translatePathname', () => {
  it.each([
    {
      expected: '/nl/artikelen/el-mejor-dia',
      pathname: '/es/articulos/el-mejor-dia',
    },
    {
      expected: '/nl/artikelen/el-mejor-dia',
      pathname: '/en/articles/el-mejor-dia/',
    },
    {
      expected: '/nl/artikelen/2026/el-mejor-dia',
      pathname: '/es/articulos/2026/el-mejor-dia',
    },
    {
      expected: '/nl/artikelen/onderwerpen/cocina',
      pathname: '/es/articulos/temas/cocina',
    },
  ])('keeps the item id of $pathname', ({ expected, pathname }) => {
    expect(translatePathname({ language: 'nl', pathname, paths })).toBe(
      expected,
    );
  });

  it.each([
    { expected: '/nl', pathname: '/es' },
    { expected: '/nl/over', pathname: '/en/about' },
    { expected: '/nl/over', pathname: '/es/sobre//' },
    { expected: '/nl/privacy', pathname: '/es/privacidad' },
    { expected: '/nl/artikelen', pathname: '/en/articles/' },
    { expected: '/nl/artikelen/onderwerpen', pathname: '/es/articulos/temas' },
  ])('maps the page $pathname by its id', ({ expected, pathname }) => {
    expect(translatePathname({ language: 'nl', pathname, paths })).toBe(
      expected,
    );
  });

  it.each([
    { pathname: '/' },
    { pathname: '/nowhere' },
    { pathname: '/es/articulos-viejos' },
    { pathname: '/es/about' },
    { pathname: '/en/sobre/' },
  ])('leads the unknown $pathname to the home page', ({ pathname }) => {
    expect(translatePathname({ language: 'en', pathname, paths })).toBe('/en');
  });

  it('keeps a path in its own language', () => {
    expect(
      translatePathname({
        language: 'en',
        pathname: '/en/articles/the-best-day',
        paths,
      }),
    ).toBe('/en/articles/the-best-day');
  });

  it('takes only a language of the table', () => {
    expectTypeOf<
      Parameters<typeof translatePathname<'en' | 'es' | 'nl', PageId>>[0]
    >()
      .toHaveProperty('language')
      .toEqualTypeOf<'en' | 'es' | 'nl'>();
    expectTypeOf<{
      readonly language: 'nl';
      readonly pathname: string;
      readonly paths: typeof paths;
    }>().toExtend<Parameters<typeof translatePathname<Language, PageId>>[0]>();
    expectTypeOf<{
      readonly language: 'fr';
      readonly pathname: string;
      readonly paths: typeof paths;
    }>().not.toExtend<
      Parameters<typeof translatePathname<Language, PageId>>[0]
    >();
  });
});
