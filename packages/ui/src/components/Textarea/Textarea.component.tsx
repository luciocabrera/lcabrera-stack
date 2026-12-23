import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';

import type { TextareaProps } from './Textarea.types';

import { styles } from './Textarea.stylex';

export const Textarea = ({
  customStylex,
  id,
  label,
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
        {...stylex.props(
          formInputStyles.input,
          size && controlSizeVariants[size],
          styles.textarea,
          customStylex,
        )}
      />
    </LabelledControl>
  );
};
