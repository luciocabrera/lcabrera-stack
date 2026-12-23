import type { ChangeEvent, FocusEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId, useState } from 'react';

import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { Text } from '#ui/components/Text';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FileInputProps } from './FileInput.types';

import { styles } from './FileInput.stylex';
import { watchFormReset } from './utils';

export const FileInput = ({
  'aria-describedby': describedBy,
  buttonLabel,
  customStylex,
  disabled = false,
  emptyLabel,
  id,
  label,
  multiple = false,
  onBlur,
  onChange,
  onFocus,
  size = 'sm',
  ...rest
}: FileInputProps) => {
  const { fileInput } = useTranslations();
  const [fileNames, setFileNames] = useState<readonly string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const namesId = `${inputId}-names`;

  const handleButtonRef = ({ control }: HTMLLabelElement) =>
    control instanceof HTMLInputElement
      ? watchFormReset({
          input: control,
          onReset: () => {
            setFileNames([]);
          },
        })
      : undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileNames(Array.from(event.target.files ?? [], ({ name }) => name));
    onChange?.(event);
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  return (
    <LabelledControl controlId={inputId} label={label}>
      <div {...stylex.props(styles.row)}>
        <input
          {...rest}
          aria-describedby={describedBy ? `${describedBy} ${namesId}` : namesId}
          disabled={disabled}
          id={inputId}
          multiple={multiple}
          onBlur={handleBlur}
          onChange={handleChange}
          onFocus={handleFocus}
          type='file'
          {...stylex.props(styles.input)}
        />
        <label
          htmlFor={inputId}
          ref={handleButtonRef}
          {...stylex.props(
            styles.button,
            controlSizeVariants[size],
            isFocused && styles.buttonFocus,
            disabled && styles.buttonDisabled,
            customStylex,
          )}
        >
          {buttonLabel ??
            (multiple ? fileInput.chooseMultiple : fileInput.choose)}
        </label>
        <Text
          aria-live='polite'
          as='span'
          customStylex={styles.names}
          id={namesId}
          size='sm'
          tone='secondary'
        >
          {fileNames.length === 0
            ? (emptyLabel ?? fileInput.empty)
            : fileNames.join(', ')}
        </Text>
      </div>
    </LabelledControl>
  );
};
