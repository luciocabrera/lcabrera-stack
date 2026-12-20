import { describe, expect, it } from 'vite-plus/test';

import { readThemeTokens } from './readThemeTokens.util';

describe('readThemeTokens', () => {
  it('lists a token of each kind with the value of the theme asked for', () => {
    expect(readThemeTokens('light')).toEqual(
      expect.arrayContaining([
        { name: 'brandPrimary', value: '#ffffff00' },
        {
          name: 'glassBackdropFilterPrimary',
          value: 'blur(42px) brightness(.9)',
        },
        { name: 'textInverse', value: 'lab(100 0 0)' },
      ]),
    );
    expect(readThemeTokens('dark')).toContainEqual({
      name: 'textInverse',
      value: 'oklch(12% 0.01 250)',
    });
  });
});
