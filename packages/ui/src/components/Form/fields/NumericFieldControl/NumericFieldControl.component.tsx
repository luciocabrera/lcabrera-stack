import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { useAdoptEarlyText } from '#ui/components/Form/fields/useAdoptEarlyText.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';
import { useIsHydrated } from '#ui/hooks/useIsHydrated.hook';
import { useLocale } from '#ui/hooks/useLocale.hook';
import { parseDecimalInput } from '#ui/utils/decimalInput/parseDecimalInput.util';
import { toDecimalInputText } from '#ui/utils/decimalInput/toDecimalInputText.util';
import { toValueText } from '#ui/utils/decimalInput/toValueText.util';
import { isAriaInvalid } from '#ui/utils/isAriaInvalid.util';

import type { NumericFieldControlProps } from './NumericFieldControl.types';

import { styles } from './NumericFieldControl.stylex';

export const NumericFieldControl = <TValues extends Record<string, unknown>>({
  adornment,
  field,
}: NumericFieldControlProps<TValues>) => {
  const { ariaProps, error, fieldId, isDisabled, setValue, value } =
    useFormField<TValues>(field);
  const locale = useLocale();
  const isHydrated = useIsHydrated();
  const [draft, setDraft] = useState<string>();

  const text =
    draft !== undefined &&
    Object.is(parseDecimalInput({ locale, text: draft }), value)
      ? draft
      : toDecimalInputText({ locale, value });

  const changeText = (nextText: string) => {
    setDraft(nextText);
    setValue(parseDecimalInput({ locale, text: nextText }));
  };

  useAdoptEarlyText({ fieldId, onText: changeText, servedText: text });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    changeText(event.target.value);
  };

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      isRequired={field.clientValidation?.required}
      label={field.label}
    >
      <div {...stylex.props(formInputStyles.inputWrapper)}>
        {adornment}
        <input
          autoComplete='off'
          {...PASSWORD_MANAGER_IGNORE_PROPS}
          {...ariaProps}
          disabled={isDisabled}
          id={fieldId}
          inputMode='decimal'
          name={isHydrated ? undefined : field.accessor}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.clientValidation?.required}
          type='text'
          value={text}
          {...stylex.props(
            formInputStyles.input,
            styles.input,
            adornment !== undefined && styles.inputWithAdornment,
            isAriaInvalid(ariaProps['aria-invalid']) && formInputStyles.invalid,
          )}
        />
        {isHydrated && (
          <input
            disabled={isDisabled}
            name={field.accessor}
            type='hidden'
            value={toValueText(value)}
          />
        )}
      </div>
    </FormFieldChrome>
  );
};
