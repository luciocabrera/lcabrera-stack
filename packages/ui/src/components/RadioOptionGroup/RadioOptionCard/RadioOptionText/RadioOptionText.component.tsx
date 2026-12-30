import * as stylex from '@stylexjs/stylex';

import type { RadioOptionTextProps } from './RadioOptionText.types';

import { styles } from '../../RadioOptionGroup.stylex';

export const RadioOptionText = ({
  descriptionId,
  isDisabled,
  labelId,
  option,
}: RadioOptionTextProps) => (
  <span {...stylex.props(styles.text)}>
    <span
      id={labelId}
      {...stylex.props(styles.label, isDisabled && styles.textDisabled)}
    >
      {option.label}
    </span>
    {Boolean(option.description) && (
      <>
        <br />
        <span
          id={descriptionId}
          {...stylex.props(
            styles.description,
            isDisabled && styles.textDisabled,
          )}
        >
          {option.description}
        </span>
      </>
    )}
  </span>
);
