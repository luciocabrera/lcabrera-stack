import * as stylex from '@stylexjs/stylex';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { useAdoptEarlyText } from '#ui/components/Form/fields/useAdoptEarlyText.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { Textarea } from '#ui/components/Textarea';
import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';

import type { TextFieldProps } from './TextField.types';

import { styles } from './TextField.stylex';

export const TextField = <TValues extends Record<string, unknown>>({
  field,
}: TextFieldProps<TValues>) => {
  const { ariaProps, error, fieldId, isDisabled, setValue, value } =
    useFormField<TValues>(field);

  const stringValue = (value as string | undefined) ?? '';

  useAdoptEarlyText({ fieldId, onText: setValue, servedText: stringValue });

  const autofillProps =
    field.autoComplete === undefined
      ? {
          autoComplete: field.type === 'password' ? 'new-password' : 'off',
          ...PASSWORD_MANAGER_IGNORE_PROPS,
        }
      : { autoComplete: field.autoComplete };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setValue(event.target.value);
  };

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      isRequired={field.clientValidation?.required}
      label={field.label}
    >
      {field.type === 'textarea' ? (
        <Textarea
          {...ariaProps}
          autoComplete={field.autoComplete}
          customStylex={[
            styles.textareaOverride,
            field.rows === undefined && styles.textareaDefaultHeight,
          ]}
          disabled={isDisabled}
          id={fieldId}
          inputMode={field.inputMode}
          lang={field.lang}
          maxLength={field.clientValidation?.maxLength}
          maxRows={field.maxRows}
          minLength={field.clientValidation?.minLength}
          name={field.accessor}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.clientValidation?.required}
          rows={field.rows}
          value={stringValue}
        />
      ) : (
        <div {...stylex.props(formInputStyles.inputWrapper)}>
          <TextInput
            {...autofillProps}
            {...ariaProps}
            disabled={isDisabled}
            id={fieldId}
            inputMode={field.inputMode}
            lang={field.lang}
            maxLength={field.clientValidation?.maxLength}
            minLength={field.clientValidation?.minLength}
            name={field.accessor}
            onChange={handleChange}
            pattern={field.clientValidation?.pattern?.source}
            placeholder={field.placeholder}
            required={field.clientValidation?.required}
            type={field.type}
            value={stringValue}
          />
        </div>
      )}
    </FormFieldChrome>
  );
};
