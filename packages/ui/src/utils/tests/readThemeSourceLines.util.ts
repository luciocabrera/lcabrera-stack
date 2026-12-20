/**
 * Reads a built-in theme's source as trimmed lines.
 * StyleX compiles theme values out of the runtime, so the source text is the only place a test can read them.
 */

import type { ThemeName } from './tests.types';

const THEMES_PATH = '../../design-system/themes/builtIn.stylex.ts';

const THEME_SOURCES = import.meta.glob<string>(
  '../../design-system/themes/builtIn.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const VALUES_START = {
  dark: 'const DARK = {',
  light: 'const LIGHT = {',
} as const;

const VALUES_END = '} as const;';

export const readThemeSourceLines = (theme: ThemeName) => {
  const themesSource = THEME_SOURCES[THEMES_PATH] ?? '';
  const start = themesSource.indexOf(VALUES_START[theme]);

  return themesSource
    .slice(start, themesSource.indexOf(VALUES_END, start))
    .split('\n')
    .map((sourceLine) => sourceLine.trim());
};
