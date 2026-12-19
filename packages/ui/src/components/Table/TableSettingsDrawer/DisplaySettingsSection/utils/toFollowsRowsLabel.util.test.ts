import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

import { toFollowsRowsLabel } from './toFollowsRowsLabel.util';

describe('toFollowsRowsLabel', () => {
  it('reads Same as rows when no default names a level', () => {
    expect(
      toFollowsRowsLabel({ defaultDensity: undefined, labels: DEFAULT_LABELS }),
    ).toBe('Same as rows');
  });

  it('names the default level when one is set', () => {
    expect(
      toFollowsRowsLabel({ defaultDensity: 'dense', labels: DEFAULT_LABELS }),
    ).toBe('Default (Dense)');
    expect(
      toFollowsRowsLabel({
        defaultDensity: 'spacious',
        labels: DEFAULT_LABELS,
      }),
    ).toBe('Default (Spacious)');
  });
});
