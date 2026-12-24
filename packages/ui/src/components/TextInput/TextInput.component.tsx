import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { isAriaInvalid } from '#ui/utils/isAriaInvalid.util';

import type { TextInputProps } from './TextInput.types';

export const TextInput = ({
  customStylex,
  id,
  label,
  size,
  ...rest
}: TextInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <LabelledControl controlId={inputId} label={label}>
      <input
        {...rest}
        id={inputId}
        {...stylex.props(
          formInputStyles.input,
          size && controlSizeVariants[size],
          isAriaInvalid(rest['aria-invalid']) && formInputStyles.invalid,
          customStylex,
        )}
      />
    </LabelledControl>
  );
};
