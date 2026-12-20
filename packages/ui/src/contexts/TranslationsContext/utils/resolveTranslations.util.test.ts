import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '../TranslationsContext.constants';
import { resolveTranslations } from './resolveTranslations.util';

describe('resolveTranslations', () => {
  it('answers English when nothing is supplied', () => {
    expect(resolveTranslations({})).toBe(DEFAULT_TRANSLATIONS);
  });

  it('replaces only the texts an override names', () => {
    const translations = resolveTranslations({
      overrides: { common: { accept: 'Aceptar' } },
    });

    expect(translations.common).toStrictEqual({
      ...DEFAULT_TRANSLATIONS.common,
      accept: 'Aceptar',
    });
    expect(translations.form).toStrictEqual(DEFAULT_TRANSLATIONS.form);
  });

  it('lets a text with a value in it choose its own word order', () => {
    const translations = resolveTranslations({
      overrides: { table: { create: (record) => `${record}: crear` } },
    });

    expect(translations.table.create('Producto')).toBe('Producto: crear');
  });

  it('keeps the English text for a name passed as undefined', () => {
    const translations = resolveTranslations({
      overrides: { common: { accept: undefined } },
    });

    expect(translations.common.accept).toBe('Accept');
  });

  it('lays an override over the base it is given', () => {
    const base = resolveTranslations({
      overrides: { common: { accept: 'Aceptar', cancel: 'Cancelar' } },
    });

    const { common } = resolveTranslations({
      base,
      overrides: { common: { cancel: 'Volver' } },
    });

    expect([common.accept, common.cancel, common.add]).toStrictEqual([
      'Aceptar',
      'Volver',
      'Add',
    ]);
  });
});
