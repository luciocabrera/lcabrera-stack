import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { getPreferredLanguage } from './get-preferred-language.util';

describe('getPreferredLanguage', () => {
  it.each([
    { acceptLanguage: '', expected: undefined },
    { acceptLanguage: '*', expected: undefined },
    { acceptLanguage: 'en-GB,en;q=0.9', expected: 'en' },
    { acceptLanguage: 'es-ES,es;q=0.9,en;q=0.8', expected: 'es' },
    { acceptLanguage: 'en;q=0.5, es;q=0.9', expected: 'es' },
    { acceptLanguage: 'nl-NL,nl;q=0.9,en;q=0.8', expected: 'en' },
    { acceptLanguage: 'ca-ES,ca;q=0.9,es;q=0.8,en;q=0.7', expected: 'es' },
    { acceptLanguage: 'en;q=0', expected: undefined },
    { acceptLanguage: 'en;q=0, es;q=0.1', expected: 'es' },
    { acceptLanguage: 'es-MX', expected: 'es' },
    { acceptLanguage: 'EN-gb', expected: 'en' },
    { acceptLanguage: 'en; q=0.5, es ; q=0.9', expected: 'es' },
    { acceptLanguage: 'es;q=0.4,en;q=0.6', expected: 'en' },
    { acceptLanguage: 'es;q=nope,en;q=0.1', expected: 'en' },
    { acceptLanguage: 'fr,en;q=0.2,es;q=0.2', expected: 'en' },
    { acceptLanguage: 'de,fr;q=0.9', expected: undefined },
    { acceptLanguage: null, expected: undefined },
    { acceptLanguage: undefined, expected: undefined },
  ])(
    'answers $expected for $acceptLanguage',
    ({ acceptLanguage, expected }) => {
      expect(
        getPreferredLanguage({ acceptLanguage, languages: ['es', 'en'] }),
      ).toBe(expected);
    },
  );

  it.each([
    { acceptLanguage: 'nl-NL,nl;q=0.9,en;q=0.8', expected: 'nl' },
    { acceptLanguage: 'de-DE,en;q=0.5,nl;q=0.7', expected: 'nl' },
    { acceptLanguage: 'en-GB', expected: 'en' },
    { acceptLanguage: 'nl;q=0,fr', expected: undefined },
  ])(
    'answers $expected for $acceptLanguage among three languages',
    ({ acceptLanguage, expected }) => {
      expect(
        getPreferredLanguage({ acceptLanguage, languages: ['es', 'en', 'nl'] }),
      ).toBe(expected);
    },
  );

  it.each([
    { acceptLanguage: 'pt-BR', expected: 'pt-BR' },
    { acceptLanguage: 'pt-br', expected: 'pt-BR' },
    { acceptLanguage: 'pt-PT', expected: 'pt' },
  ])(
    'prefers the whole tag $acceptLanguage to its primary subtag',
    ({ acceptLanguage, expected }) => {
      expect(
        getPreferredLanguage({ acceptLanguage, languages: ['pt', 'pt-BR'] }),
      ).toBe(expected);
    },
  );

  it('answers one of the languages it was given', () => {
    expectTypeOf(
      getPreferredLanguage({
        acceptLanguage: 'en',
        languages: ['es', 'en'],
      }),
    ).toEqualTypeOf<'en' | 'es' | undefined>();
  });
});
