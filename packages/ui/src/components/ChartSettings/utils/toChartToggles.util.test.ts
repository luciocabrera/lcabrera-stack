import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toChartToggles } from './toChartToggles.util';

const translations = DEFAULT_TRANSLATIONS.chartToggles;

describe('toChartToggles', () => {
  it('lists only the toggles a chart seeds, in a fixed order', () => {
    expect(
      toChartToggles({
        settings: {
          density: 'compact',
          hasLegend: false,
          isConnected: true,
          isDataTableVisible: false,
        },
        translations,
      }),
    ).toEqual([
      { isChecked: false, key: 'hasLegend', label: 'Legend' },
      { isChecked: false, key: 'isDataTableVisible', label: 'Data table' },
      { isChecked: true, key: 'isConnected', label: 'Line between points' },
    ]);
  });

  it('lists none when the chart seeds no toggle', () => {
    expect(
      toChartToggles({ settings: { density: 'compact' }, translations }),
    ).toEqual([]);
  });
});
