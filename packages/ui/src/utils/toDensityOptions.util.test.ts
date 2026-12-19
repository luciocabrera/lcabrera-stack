import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toDensityOptions } from './toDensityOptions.util';

const { densities, tableSettings } = DEFAULT_TRANSLATIONS;

describe('toDensityOptions', () => {
  it('describes each level by its row height', () => {
    expect(
      toDensityOptions({
        describeHeight: tableSettings.densityRowsHeight,
        translations: densities,
      }),
    ).toStrictEqual([
      { description: '24px rows', label: 'Dense', value: 'dense' },
      { description: '32px rows', label: 'Compact', value: 'compact' },
      { description: '40px rows', label: 'Comfortable', value: 'comfortable' },
      { description: '48px rows', label: 'Spacious', value: 'spacious' },
    ]);
  });

  it('names the levels alone when no height is described', () => {
    expect(toDensityOptions({ translations: densities })).toStrictEqual([
      { label: 'Dense', value: 'dense' },
      { label: 'Compact', value: 'compact' },
      { label: 'Comfortable', value: 'comfortable' },
      { label: 'Spacious', value: 'spacious' },
    ]);
  });
});
