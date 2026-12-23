import { describe, expect, it } from 'vite-plus/test';

import { parseAcceptLanguage } from './parse-accept-language.util';

describe('parseAcceptLanguage', () => {
  it('reads each tag in lower case with its quality, the most wanted first', () => {
    expect(parseAcceptLanguage('nl-NL;q=0.8, EN ; q=0.9,es')).toEqual([
      { quality: 1, tag: 'es' },
      { quality: 0.9, tag: 'en' },
      { quality: 0.8, tag: 'nl-nl' },
    ]);
  });

  it('keeps the header order between tags of the same quality', () => {
    expect(parseAcceptLanguage('fr;q=0.5,de;q=0.5')).toEqual([
      { quality: 0.5, tag: 'fr' },
      { quality: 0.5, tag: 'de' },
    ]);
  });

  it('drops a refused tag and one whose quality is not a number', () => {
    expect(parseAcceptLanguage('en;q=0,de;q=high,fr;q=0.001')).toEqual([
      { quality: 0.001, tag: 'fr' },
    ]);
  });

  it('reads the quality among other parameters', () => {
    expect(parseAcceptLanguage('en;level=1;q=0.3')).toEqual([
      { quality: 0.3, tag: 'en' },
    ]);
  });
});
