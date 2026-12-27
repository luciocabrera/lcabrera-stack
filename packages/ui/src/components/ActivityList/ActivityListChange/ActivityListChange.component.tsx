import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';

import type { ActivityListChangeProps } from './ActivityListChange.types';

import { styles } from './ActivityListChange.stylex';
import { ActivityListChangeContent } from './ActivityListChangeContent.component';

export const ActivityListChange = ({
  change,
  isHidden,
}: ActivityListChangeProps) => (
  <div {...stylex.props(styles.change, isHidden && styles.hidden)}>
    <Text as='dt' customStylex={styles.label} size='sm' tone='secondary'>
      {change.label}
    </Text>
    <Text as='dd' customStylex={styles.content} size='sm'>
      <ActivityListChangeContent change={change} />
    </Text>
  </div>
);
