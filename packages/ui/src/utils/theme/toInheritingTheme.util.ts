import type { CompiledStyles } from '@stylexjs/stylex';

import type { ThemeStyles } from '#ui/types/theme.types';

const isThemeList = (theme: ThemeStyles): theme is readonly ThemeStyles[] =>
  Array.isArray(theme);

const withoutGroupClass = ([group, classNames]: readonly [string, unknown]) =>
  [
    group,
    typeof classNames === 'string'
      ? classNames
          .split(' ')
          .filter((className) => className !== group)
          .join(' ')
      : classNames,
  ] as const;

/**
 * A compiled theme names its token group's own class beside the theme class,
 * and that class sets every token of the group back to its declared default.
 * Dropping it lets a theme that names a few tokens inherit the others.
 */
export const toInheritingTheme = (theme: ThemeStyles): ThemeStyles =>
  isThemeList(theme)
    ? theme.map((item) => toInheritingTheme(item))
    : (Object.fromEntries(
        Object.entries(theme).map((entry) => withoutGroupClass(entry)),
      ) as CompiledStyles);
