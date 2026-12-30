import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { Checkbox } from '#ui/components/Checkbox';
import { Text } from '#ui/components/Text';

import type { TableChoiceCheckboxProps } from './TableChoiceCheckbox.types';

import { styles } from '../TableSettingsMenu.stylex';

export const TableChoiceCheckbox = ({
  isChecked,
  isDisabled,
  isReasonHidden,
  label,
  onChange,
  reason,
  ref,
}: TableChoiceCheckboxProps) => {
  const labelId = useId();
  const reasonId = useId();

  return (
    <label
      {...stylex.props(
        styles.line,
        isDisabled && styles.lineDisabled,
        reason !== undefined && styles.lineWithReason,
      )}
    >
      <Checkbox
        aria-describedby={
          reason === undefined || isReasonHidden ? undefined : reasonId
        }
        aria-labelledby={labelId}
        customStylex={styles.lineBox}
        isChecked={isChecked}
        isDisabled={isDisabled}
        onChange={({ target }) => {
          onChange(target.checked);
        }}
        ref={ref}
      />
      <span>
        <Text
          as='span'
          id={labelId}
          size='sm'
          tone={isDisabled ? 'tertiary' : undefined}
        >
          {label}
        </Text>
        {reason !== undefined && (
          <>
            <br />
            <Text
              as='span'
              customStylex={isReasonHidden && styles.reasonHidden}
              id={reasonId}
              size='sm'
              tone='secondary'
            >
              {reason}
            </Text>
          </>
        )}
      </span>
    </label>
  );
};
