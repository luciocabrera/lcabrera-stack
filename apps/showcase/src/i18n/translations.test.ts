import { describe, expect, it } from 'vite-plus/test';

import { LANGUAGES } from './i18n.constants';
import { getTranslations, loadTranslations } from './translations';

describe('loadTranslations', () => {
  it('makes the texts of a language available once they are loaded', async () => {
    expect(getTranslations('es')).toBeUndefined();

    await loadTranslations('es');

    expect(getTranslations('es')?.common?.cancel).toBe('Cancelar');
  });

  it('leaves English, and a language without a file, to the package texts', async () => {
    await loadTranslations('en');
    await loadTranslations('fr');

    expect([getTranslations('en'), getTranslations('fr')]).toEqual([
      undefined,
      undefined,
    ]);
  });

  it('offers English first and Spanish', () => {
    expect(LANGUAGES).toEqual(['en', 'es']);
  });
});
