import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toColorOptions } from './toColorOptions.util';

const GREEN = { description: 'Calm', label: 'Green', value: '#2f855a' };
const texts = DEFAULT_TRANSLATIONS.form;

describe('toColorOptions', () => {
  it('offers no colour first when the field is not required', () => {
    expect(
      toColorOptions({
        isRequired: false,
        options: [GREEN],
        ownColor: '',
        texts,
      }),
    ).toEqual([
      { label: 'No color', swatch: '', value: '' },
      { ...GREEN, swatch: '#2f855a' },
    ]);
  });

  it('offers only the palette when the field is required', () => {
    expect(
      toColorOptions({
        isRequired: true,
        options: [GREEN],
        ownColor: '',
        texts,
      }),
    ).toEqual([{ ...GREEN, swatch: '#2f855a' }]);
  });

  it('adds a colour outside the palette last', () => {
    expect(
      toColorOptions({
        isRequired: true,
        options: [GREEN],
        ownColor: '#123456',
        texts,
      }),
    ).toEqual([
      { ...GREEN, swatch: '#2f855a' },
      {
        description: '#123456',
        label: 'Own color',
        swatch: '#123456',
        value: '#123456',
      },
    ]);
  });
});
