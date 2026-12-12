import { describe, expect, it } from 'vite-plus/test';

import type { ThemeName } from '#ui/utils/tests/tests.types';

import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';

import { TABLE_CELL_BUILT_IN_TONES } from './cellRenderers.constants';

const WCAG_AA_BODY_TEXT = 4.5;

const THEMES: readonly ThemeName[] = ['light', 'dark'];

const PAIRS = THEMES.flatMap((theme) =>
  Object.entries(TABLE_CELL_BUILT_IN_TONES).map(([tone, colors]) => ({
    colors,
    theme,
    tone,
  })),
);

describe('built-in table cell tones', () => {
  it.each(PAIRS)(
    '$theme $tone paints text that meets WCAG AA on its own fill',
    ({ colors, theme }) => {
      expect(
        getThemeTokenContrast({
          background: colors.background,
          foreground: colors.text,
          theme,
        }),
      ).toBeGreaterThanOrEqual(WCAG_AA_BODY_TEXT);
    },
  );
});
