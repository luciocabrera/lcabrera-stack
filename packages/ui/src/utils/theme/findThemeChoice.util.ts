import type { AppThemes, ThemeChoice } from '#ui/types/theme.types';

import { listThemeChoices } from './listThemeChoices.util';

type FindThemeChoiceArgs = {
  readonly keys: readonly (string | undefined)[];
  readonly themes: AppThemes;
};

export const findThemeChoice = ({
  keys,
  themes,
}: FindThemeChoiceArgs): ThemeChoice => {
  const { defaultKey } = themes;
  const choices = listThemeChoices(themes);

  return (
    [...keys, defaultKey]
      .map((wanted) => choices.find(({ key }) => key === wanted))
      .find((choice) => choice !== undefined) ??
    choices[0] ?? { key: defaultKey, label: defaultKey, preference: 'light' }
  );
};
