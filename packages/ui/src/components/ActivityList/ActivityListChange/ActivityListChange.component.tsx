import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';

import type { ActivityListChangeProps } from './ActivityListChange.types';

import { activityListChangeStyles } from './ActivityListChange.stylex';
import { ActivityListChangeContent } from './ActivityListChangeContent.component';

export const ActivityListChange = ({
  change,
  isHidden,
}: ActivityListChangeProps) => (
  <div
    {...stylex.props(
      activityListChangeStyles.change,
      isHidden && activityListChangeStyles.hidden,
    )}
  >
    <Text
      as='dt'
      customStylex={activityListChangeStyles.label}
      size='sm'
      tone='secondary'
    >
      {change.label}
    </Text>
    <Text as='dd' customStylex={activityListChangeStyles.content} size='sm'>
      <ActivityListChangeContent change={change} />
    </Text>
  </div>
);
