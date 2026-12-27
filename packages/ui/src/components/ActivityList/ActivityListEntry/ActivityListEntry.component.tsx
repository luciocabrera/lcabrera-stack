import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';

import type { ActivityListEntryProps } from './ActivityListEntry.types';

import { ActivityListChanges } from '../ActivityListChanges/ActivityListChanges.component';
import { styles } from './ActivityListEntry.stylex';

export const ActivityListEntry = ({
  dateTimeText,
  entry: { action, actor, at, badge, changes = [], summary },
}: ActivityListEntryProps) => (
  <li {...stylex.props(styles.entry)}>
    <div {...stylex.props(styles.heading)}>
      <Text as='div' customStylex={styles.text} weight='medium'>
        {summary}
      </Text>
      {badge}
    </div>
    <Text as='div' customStylex={styles.text} size='sm' tone='secondary'>
      {actor} · <time dateTime={at}>{dateTimeText}</time>
    </Text>
    <ActivityListChanges changes={changes} />
    {Boolean(action) && <div>{action}</div>}
  </li>
);
