import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { Checkbox } from '#ui/components/Checkbox';
import { Text } from '#ui/components/Text';

import type { RolesScreenCellProps } from './RolesScreenCell.types';

import { styles } from './RolesScreenCell.stylex';

export const RolesScreenCell = ({
  isDisabled,
  isGranted,
  label,
  lock,
  onToggle,
}: RolesScreenCellProps) => {
  const lockId = useId();
  const isLocked = lock !== undefined;

  return (
    <span {...stylex.props(styles.cell)}>
      <Checkbox
        aria-describedby={isLocked ? lockId : undefined}
        aria-label={label}
        isChecked={isGranted}
        isDisabled={isDisabled || isLocked}
        onChange={onToggle}
      />
      {isLocked && (
        <Text as='span' id={lockId} size='xs' tone='secondary'>
          {lock}
        </Text>
      )}
    </span>
  );
};
