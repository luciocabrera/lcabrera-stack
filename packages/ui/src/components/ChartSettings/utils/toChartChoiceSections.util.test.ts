import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toChartChoiceSections } from './toChartChoiceSections.util';

describe('toChartChoiceSections', () => {
  it('offers density alone when a chart seeds nothing else', () => {
    expect(
      toChartChoiceSections({
        settings: { density: 'dense' },
        translations: DEFAULT_TRANSLATIONS,
      }).map(({ key, value }) => [key, value]),
    ).toEqual([['density', 'dense']]);
  });

  it('offers each seeded choice, titled, with its value as a string', () => {
    expect(
      toChartChoiceSections({
        settings: {
          axisLabelStep: 2,
          density: 'compact',
          points: 'auto',
          tickCount: 5,
        },
        translations: DEFAULT_TRANSLATIONS,
      }).map(({ key, title, value }) => [key, title, value]),
    ).toEqual([
      ['density', 'Density', 'compact'],
      ['points', 'Points', 'auto'],
      ['axisLabelStep', 'Column labels', '2'],
      ['tickCount', 'Axis ticks', '5'],
    ]);
  });

  it('offers each choice with its labelled options', () => {
    expect(
      toChartChoiceSections({
        settings: {
          axisLabelStep: 1,
          density: 'compact',
          points: 'auto',
          tickCount: 5,
        },
        translations: DEFAULT_TRANSLATIONS,
      }).map(({ key, options }) => [
        key,
        options.map(({ label, value }) => `${label}=${value}`),
      ]),
    ).toEqual([
      [
        'density',
        [
          'Dense=dense',
          'Compact=compact',
          'Comfortable=comfortable',
          'Spacious=spacious',
        ],
      ],
      [
        'points',
        ['Automatic=auto', 'Every point=always', 'Linked points only=never'],
      ],
      [
        'axisLabelStep',
        ['Every label=1', 'Every 2nd label=2', 'Every 5th label=5'],
      ],
      ['tickCount', ['Few=3', 'Standard=5', 'Many=8']],
    ]);
  });
});
