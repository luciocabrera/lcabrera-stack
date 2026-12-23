import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';

import type { SelectProps } from './Select.types';

export const Select = ({
  customStylex,
  id,
  label,
  options,
  size,
  ...rest
}: SelectProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <LabelledControl controlId={selectId} label={label}>
      <select
        {...rest}
        id={selectId}
        {...stylex.props(
          formInputStyles.input,
          formInputStyles.select,
          size && controlSizeVariants[size],
          customStylex,
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </LabelledControl>
  );
};
