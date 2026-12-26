import type { AppThemes, ThemePreference } from '#ui/types/theme.types';

import { listThemeChoices } from './listThemeChoices.util';
import { SYSTEM_THEME_KEY } from './theme.constants';

type FindThemeKeyForPreferenceArgs = {
  readonly preference: ThemePreference;
  readonly themes: AppThemes;
};

export const findThemeKeyForPreference = ({
  preference,
  themes,
}: FindThemeKeyForPreferenceArgs) => {
  const { system } = themes;

  if (preference === SYSTEM_THEME_KEY) return system && SYSTEM_THEME_KEY;

  const choices = listThemeChoices(themes);
  const choice =
    choices.find(({ key }) => key === system?.[preference]) ??
    choices.find((candidate) => candidate.preference === preference);

  return choice?.key;
};
