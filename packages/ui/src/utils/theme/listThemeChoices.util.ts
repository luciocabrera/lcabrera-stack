import type { AppThemes, ThemeChoice } from '#ui/types/theme.types';

import { SYSTEM_THEME_KEY } from './theme.constants';

export const listThemeChoices = ({
  options,
  system,
}: AppThemes): readonly ThemeChoice[] => [
  ...options.map(({ colorScheme, key, label, styles }) => ({
    key,
    label,
    preference: colorScheme,
    styles,
  })),
  ...(system === undefined
    ? []
    : [
        {
          key: SYSTEM_THEME_KEY,
          label: system.label,
          preference: SYSTEM_THEME_KEY,
          styles: system.styles,
        } as const,
      ]),
];
