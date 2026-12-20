import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toFollowsRowsLabel } from './toFollowsRowsLabel.util';

describe('toFollowsRowsLabel', () => {
  it('reads Same as rows when no default names a level', () => {
    expect(
      toFollowsRowsLabel({
        defaultDensity: undefined,
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBe('Same as rows');
  });

  it('names the default level when one is set', () => {
    expect(
      toFollowsRowsLabel({
        defaultDensity: 'dense',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBe('Default (Dense)');
    expect(
      toFollowsRowsLabel({
        defaultDensity: 'spacious',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBe('Default (Spacious)');
  });
});
