import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';

import type { SelectProps } from './Select.types';

import { styles } from './Select.stylex';

export const Select = ({
  customStylex,
  icon,
  id,
  label,
  options,
  size,
  ...rest
}: SelectProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const isIconOnly = icon !== undefined;

  const select = (
    <select
      {...rest}
      id={selectId}
      {...stylex.props(
        formInputStyles.input,
        formInputStyles.select,
        !isIconOnly && size && controlSizeVariants[size],
        isIconOnly ? styles.iconOnly : customStylex,
      )}
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          {...stylex.props(isIconOnly && styles.option)}
        >
          {option.label}
        </option>
      ))}
    </select>
  );

  return (
    <LabelledControl controlId={selectId} label={label}>
      {isIconOnly ? (
        <span {...stylex.props(styles.frame, customStylex)}>
          {select}
          <span aria-hidden {...stylex.props(styles.icon)}>
            {icon}
          </span>
        </span>
      ) : (
        select
      )}
    </LabelledControl>
  );
};
