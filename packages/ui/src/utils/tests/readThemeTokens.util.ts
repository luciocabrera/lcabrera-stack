/**
 * Lists every token a built-in theme assigns with its value, whatever the value is.
 */

import type { ThemeName } from './tests.types';

import { readThemeSourceLines } from './readThemeSourceLines.util';
import { readThemeValue } from './readThemeValue.util';

export const readThemeTokens = (theme: ThemeName) =>
  readThemeSourceLines(theme).map((sourceLine) => {
    const name = sourceLine.slice(0, sourceLine.indexOf(':'));

    return { name, value: readThemeValue({ name, theme }) };
  });
