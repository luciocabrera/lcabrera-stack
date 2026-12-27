import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActivityListProps } from './ActivityList.types';

import { styles } from './ActivityList.stylex';
import { ActivityListEntry } from './ActivityListEntry/ActivityListEntry.component';

export const ActivityList = ({
  customStylex,
  emptyText,
  entries,
  formatDateTime,
  ...rest
}: ActivityListProps) => {
  const { activity } = useTranslations();

  if (entries.length === 0) {
    return (
      <Text as='div' size='sm' tone='secondary'>
        {emptyText ?? activity.empty}
      </Text>
    );
  }

  return (
    <ul {...rest} {...stylex.props(styles.list, customStylex)}>
      {entries.map((entry) => (
        <ActivityListEntry
          dateTimeText={formatDateTime(entry.at)}
          entry={entry}
          key={entry.id}
        />
      ))}
    </ul>
  );
};
