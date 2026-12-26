import type { AppThemes, ThemePreference } from '#ui/types/theme.types';

import { SYSTEM_THEME_KEY } from './theme.constants';

type FindThemeKeyForPreferenceArgs = {
  readonly preference: ThemePreference;
  readonly themes: AppThemes;
};

export const findThemeKeyForPreference = ({
  preference,
  themes: { options, system },
}: FindThemeKeyForPreferenceArgs) => {
  if (preference === SYSTEM_THEME_KEY) return system && SYSTEM_THEME_KEY;

  const option =
    options.find(({ key }) => key === system?.[preference]) ??
    options.find(({ colorScheme }) => colorScheme === preference);

  return option?.key;
};
