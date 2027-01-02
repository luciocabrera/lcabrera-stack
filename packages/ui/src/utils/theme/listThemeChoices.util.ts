import type { AppThemes, ThemeChoice } from '#ui/types/theme.types';

import { SYSTEM_THEME_KEY } from './theme.constants';

export const listThemeChoices = ({
  options,
  system,
}: AppThemes): readonly ThemeChoice[] => [
  ...options
    .filter(({ key }) => key !== SYSTEM_THEME_KEY)
    .map(({ colorScheme, icon, key, label, styles }) => ({
      icon,
      key,
      label,
      preference: colorScheme,
      styles,
    })),
  ...(system === undefined
    ? []
    : [
        {
          icon: system.icon,
          key: SYSTEM_THEME_KEY,
          label: system.label,
          preference: SYSTEM_THEME_KEY,
          styles: system.styles,
        } as const,
      ]),
];
