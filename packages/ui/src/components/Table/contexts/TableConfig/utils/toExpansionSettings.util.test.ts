import { describe, expect, it } from 'vite-plus/test';

import { toExpansionSettings } from './toExpansionSettings.util';

describe('toExpansionSettings', () => {
  it.each([undefined, {}])('leaves out what %j does not set', (metaState) => {
    expect(toExpansionSettings(metaState)).toStrictEqual({});
  });

  it('takes the fold and the subtotals setting', () => {
    expect(
      toExpansionSettings({
        defaultGroupFold: 'collapsed',
        hasSingleRowSubtotals: false,
      }),
    ).toStrictEqual({ defaultFold: 'collapsed', hasSingleRowSubtotals: false });
  });
});
