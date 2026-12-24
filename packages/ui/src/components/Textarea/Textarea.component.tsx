import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { isAriaInvalid } from '#ui/utils/isAriaInvalid.util';

import type { TextareaProps } from './Textarea.types';

import {
  TEXTAREA_BLOCK_PADDING,
  TEXTAREA_DEFAULT_MAX_ROWS,
  TEXTAREA_DEFAULT_ROWS,
} from './Textarea.constants';
import { styles } from './Textarea.stylex';

export const Textarea = ({
  customStylex,
  id,
  label,
  maxRows = TEXTAREA_DEFAULT_MAX_ROWS,
  rows,
  size,
  ...rest
}: TextareaProps) => {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <LabelledControl controlId={textareaId} label={label}>
      <textarea
        {...rest}
        id={textareaId}
        rows={rows}
        {...stylex.props(
          formInputStyles.input,
          size && controlSizeVariants[size],
          styles.textarea,
          styles.blockSize(
            rows ?? TEXTAREA_DEFAULT_ROWS,
            maxRows,
            TEXTAREA_BLOCK_PADDING[size ?? 'default'],
          ),
          isAriaInvalid(rest['aria-invalid']) && formInputStyles.invalid,
          customStylex,
        )}
      />
    </LabelledControl>
  );
};
