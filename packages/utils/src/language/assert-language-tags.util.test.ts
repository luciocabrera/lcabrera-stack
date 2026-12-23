import { describe, expect, it } from 'vite-plus/test';

import { assertLanguageTags } from './assert-language-tags.util';

describe('assertLanguageTags', () => {
  it.each([
    { language: String.raw`\evil.example` },
    { language: '/evil.example' },
    { language: 'es/mx' },
    { language: '..' },
    { language: '' },
    { language: '%2F' },
    { language: 'e' },
    { language: 'abcdefghi' },
    { language: '12' },
    { language: 'es-' },
    { language: 'es-abcdefghi' },
    { language: 'es_MX' },
    { language: ' es' },
    { language: 'es ' },
  ])('refuses $language', ({ language }) => {
    expect(() => assertLanguageTags(['es', language])).toThrow(
      `The language ${JSON.stringify(language)} is not a language tag`,
    );
  });

  it('accepts language tags', () => {
    expect(() =>
      assertLanguageTags([
        'es',
        'es-MX',
        'ES',
        'pt-BR',
        'es-419',
        'zh-Hant-TW',
        'abcdefgh-a',
      ]),
    ).not.toThrow();
  });

  it('accepts no languages', () => {
    expect(() => assertLanguageTags([])).not.toThrow();
  });
});
