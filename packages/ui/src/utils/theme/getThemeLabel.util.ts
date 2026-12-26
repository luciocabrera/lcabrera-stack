import type { ThemeLabel } from '#ui/types/theme.types';

import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';

type GetThemeLabelArgs = {
  readonly label: ThemeLabel;
  readonly language: string;
};

export const getThemeLabel = ({ label, language }: GetThemeLabelArgs) => {
  if (typeof label === 'string') return label;

  const [primaryLanguage = language] = language.split('-', 1);

  return (
    label[language] ??
    label[primaryLanguage] ??
    label[DEFAULT_LANGUAGE] ??
    Object.values(label)[0] ??
    ''
  );
};
