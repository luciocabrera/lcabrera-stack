/**
 * Reads the values a built-in theme assigns from its source, one `token: 'value',` line each.
 * StyleX compiles theme values out of the runtime, so the source text is the only place a test can read them.
 */

import type { ThemeName } from './tests.types';

const THEMES_PATH = '../../design-system/themes/builtIn.stylex.ts';

const THEME_SOURCES = import.meta.glob<string>(
  '../../design-system/themes/builtIn.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const TOKEN_VALUES =
  /^ {2}(?<name>\w+): \{\s+dark:\s+(?<dark>'[^']*'),\s+light:\s+(?<light>'[^']*'),\s+\},$/gmu;

export const readThemeSourceLines = (theme: ThemeName) =>
  (THEME_SOURCES[THEMES_PATH] ?? '')
    .matchAll(TOKEN_VALUES)
    .map(({ groups }) => `${groups?.['name']}: ${groups?.[theme]},`)
    .toArray();
