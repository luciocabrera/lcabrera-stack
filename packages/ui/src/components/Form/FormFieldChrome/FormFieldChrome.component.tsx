import * as stylex from '@stylexjs/stylex';

import type { FormFieldChromeProps } from './FormFieldChrome.types';

import { styles } from './FormFieldChrome.stylex';
import { getFieldPartIds } from './utils/getFieldPartIds.util';

export const FormFieldChrome = ({
  children,
  description,
  error,
  fieldId,
  hideLabel = false,
  isRequired = false,
  label,
}: FormFieldChromeProps) => {
  const { descriptionId, errorId, labelId } = getFieldPartIds(fieldId);

  return (
    <div {...stylex.props(styles.container)}>
      {!hideLabel && (
        <label {...stylex.props(styles.label)} htmlFor={fieldId} id={labelId}>
          {label}
          {Boolean(isRequired) && (
            <span {...stylex.props(styles.required)}> *</span>
          )}
        </label>
      )}
      {children}
      {description && !error && (
        <p id={descriptionId} {...stylex.props(styles.description)}>
          {description}
        </p>
      )}
      {Boolean(error) && (
        <p id={errorId} role='alert' {...stylex.props(styles.error)}>
          {error}
        </p>
      )}
    </div>
  );
};
