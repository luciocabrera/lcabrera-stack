import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';

import { readThemeSourceLines } from './readThemeSourceLines.util';

const TOKEN_NAMES = Object.keys(colors).filter(
  (name) => !name.startsWith('__'),
);

describe('readThemeSourceLines', () => {
  it('reads the value of each theme', () => {
    expect(readThemeSourceLines('light')).toContain(
      "textInverse: 'lab(100 0 0)',",
    );
    expect(readThemeSourceLines('dark')).toContain(
      "textInverse: 'oklch(12% 0.01 250)',",
    );
  });

  it.each(['dark', 'light'] as const)(
    'reads a line for every colour token from the %s theme',
    (theme) => {
      const names = readThemeSourceLines(theme).map((line) =>
        line.slice(0, line.indexOf(':')),
      );

      expect(TOKEN_NAMES).not.toHaveLength(0);
      expect(names).toHaveLength(TOKEN_NAMES.length);
      expect(new Set(names)).toEqual(new Set(TOKEN_NAMES));
    },
  );
});
