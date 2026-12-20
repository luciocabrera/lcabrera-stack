import { describe, expect, it } from 'vite-plus/test';

import { toChartChoiceOptions } from './toChartChoiceOptions.util';

describe('toChartChoiceOptions', () => {
  it('labels each value and keeps the order it is given', () => {
    expect(
      toChartChoiceOptions({
        translations: { 3: 'Pocas', 8: 'Muchas' },
        values: ['8', '3'],
      }),
    ).toStrictEqual([
      { label: 'Muchas', value: '8' },
      { label: 'Pocas', value: '3' },
    ]);
  });
});
