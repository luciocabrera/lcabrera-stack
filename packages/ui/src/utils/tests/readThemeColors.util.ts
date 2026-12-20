/**
 * Lists the `oklch()` and `lab()` colours a theme assigns, by token name.
 * A hex value cannot leave the sRGB gamut, so it is not listed.
 */

import type { ThemeName } from './tests.types';

import { readThemeTokens } from './readThemeTokens.util';

const WIDE_GAMUT_COLOR = /^(?:lab|oklch)\(/u;

export const readThemeColors = (theme: ThemeName) =>
  readThemeTokens(theme).filter(({ value }) => WIDE_GAMUT_COLOR.test(value));
