import type { Labels } from '#ui/contexts/LabelsContext';

import { styles } from '../DetailsSection.stylex';

type GetBadgeStyleArgs = {
  readonly labels: Pick<Labels['common'], 'no' | 'yes'>;
  readonly value: string;
};

export const getBadgeStyle = ({ labels, value }: GetBadgeStyleArgs) => {
  if (value === labels.yes) return styles.badgeYes;

  return value === labels.no ? styles.badgeNo : styles.badgeNone;
};
