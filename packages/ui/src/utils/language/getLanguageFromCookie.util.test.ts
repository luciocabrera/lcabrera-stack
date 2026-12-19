import { describe, expect, it } from 'vite-plus/test';

import { getLanguageFromCookie } from './getLanguageFromCookie.util';

const languages = ['es', 'pt-BR'];

describe('getLanguageFromCookie', () => {
  it('reads a saved language the app offers', () => {
    expect(
      getLanguageFromCookie({
        cookieHeader: 'theme=dark; language=pt-BR',
        languages,
      }),
    ).toBe('pt-BR');
  });

  it('ignores a saved language the app does not offer', () => {
    expect(
      getLanguageFromCookie({ cookieHeader: 'language=fr', languages }),
    ).toBeUndefined();
  });

  it('answers nothing when no language is saved', () => {
    expect(
      getLanguageFromCookie({ cookieHeader: 'theme=dark', languages }),
    ).toBeUndefined();
  });

  it('reads only the cookie of the app', () => {
    const cookieHeader = 'language=es; my-app-language=pt-BR';

    expect(
      getLanguageFromCookie({ appId: 'my-app', cookieHeader, languages }),
    ).toBe('pt-BR');
  });
});
