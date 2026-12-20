import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { getColorTokenName } from '#ui/utils/tests/getColorTokenName.util';
import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';
import { isCssColor } from '#ui/utils/tests/isCssColor.util';
import { readThemeTokens } from '#ui/utils/tests/readThemeTokens.util';
import { PAGE_BACKGROUNDS } from '#ui/utils/tests/tests.constants';

const WCAG_AA_BODY_TEXT = 4.5;

const WCAG_AA_NON_TEXT = 3;

const THEMES = ['light', 'dark'] as const;

const NON_COLOR_TOKENS = new Set([
  'glassBackdropFilterPrimary',
  'glassBackdropFilterSecondary',
  'glassGradientBackdrop',
  'glassGradientBackground',
  'gradientLinearBackground',
  'gradientOpacityPrimary',
  'gradientOpacitySecondary',
  'gradientRadialBackground',
  'shadowHover',
  'textGradient',
]);

const COLOR_TOKENS = THEMES.flatMap((theme) =>
  readThemeTokens(theme)
    .filter(({ name }) => !NON_COLOR_TOKENS.has(name))
    .map((token) => ({ ...token, theme })),
);

const BACKGROUND_TOKENS = Object.entries(colors).filter(
  ([name]) => /background|surface/iu.test(name) && !NON_COLOR_TOKENS.has(name),
);

const STATE_PAIRS = [
  { background: colors.brandPrimaryHover, text: colors.brandPrimaryText },
  { background: colors.brandPrimaryActive, text: colors.brandPrimaryText },
  {
    background: colors.brandPrimaryActive,
    text: colors.brandPrimaryTextActive,
  },
  { background: colors.brandSecondaryHover, text: colors.brandSecondaryText },
  { background: colors.brandSecondaryActive, text: colors.brandSecondaryText },
  { background: colors.errorHover, text: colors.errorText },
  { background: colors.infoHover, text: colors.infoText },
  { background: colors.successHover, text: colors.successText },
  { background: colors.warningHover, text: colors.warningText },
] as const;

const FOCUS_CASES = THEMES.flatMap((theme) =>
  BACKGROUND_TOKENS.flatMap(([name, background]) =>
    PAGE_BACKGROUNDS.map((surface) => ({
      background,
      name,
      surface,
      surfaceName: getColorTokenName(surface),
      theme,
    })),
  ),
);

const STATE_CASES = THEMES.flatMap((theme) =>
  STATE_PAIRS.flatMap((pair) =>
    PAGE_BACKGROUNDS.map((surface) => ({
      ...pair,
      backgroundName: getColorTokenName(pair.background),
      surface,
      surfaceName: getColorTokenName(surface),
      textName: getColorTokenName(pair.text),
      theme,
    })),
  ),
);

describe('theme colour values', () => {
  it.each(COLOR_TOKENS)(
    '$theme $name ($value) is a colour a browser parses',
    ({ value }) => {
      expect(isCssColor(value)).toBe(true);
    },
  );
});

describe('theme focus colour', () => {
  it('is measured on every kind of background token', () => {
    expect(BACKGROUND_TOKENS.map(([name]) => name)).toEqual(
      expect.arrayContaining([
        'backgroundPrimary',
        'brandPrimaryBackground',
        'errorBackground',
        'glassBackgroundColorPrimary',
        'surfaceElevated',
      ]),
    );
  });

  it.each(FOCUS_CASES)(
    '$theme borderFocus on $name over $surfaceName meets WCAG AA for a control',
    ({ background, surface, theme }) => {
      expect(
        getThemeTokenContrast({
          background,
          foreground: colors.borderFocus,
          surface,
          theme,
        }),
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
    },
  );
});

describe('theme hover and active contrast', () => {
  it.each(STATE_CASES)(
    '$theme $textName on $backgroundName over $surfaceName meets WCAG AA for body text',
    ({ background, surface, text, theme }) => {
      expect(
        getThemeTokenContrast({
          background,
          foreground: text,
          surface,
          theme,
        }),
      ).toBeGreaterThanOrEqual(WCAG_AA_BODY_TEXT);
    },
  );
});
