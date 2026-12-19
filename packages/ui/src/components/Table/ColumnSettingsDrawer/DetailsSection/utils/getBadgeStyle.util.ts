import type { Translations } from '#ui/contexts/TranslationsContext';

import { styles } from '../DetailsSection.stylex';

type GetBadgeStyleArgs = {
  readonly translations: Pick<Translations['common'], 'no' | 'yes'>;
  readonly value: string;
};

export const getBadgeStyle = ({ translations, value }: GetBadgeStyleArgs) => {
  if (value === translations.yes) return styles.badgeYes;

  return value === translations.no ? styles.badgeNo : styles.badgeNone;
};
