import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { useAdoptEarlyChoice } from '#ui/components/Form/fields/useAdoptEarlyChoice.hook';
import { useFormField } from '#ui/components/Form/fields/useFormField.hook';
import { FormFieldChrome } from '#ui/components/Form/FormFieldChrome/FormFieldChrome.component';
import { findColorOption } from '#ui/components/Form/utils/findColorOption.util';
import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ColorFieldProps } from './ColorField.types';

import { ColorChooser } from './ColorChooser/ColorChooser.component';
import { styles } from './ColorField.stylex';
import { ColorPreview } from './ColorPreview/ColorPreview.component';
import { toColorOptions } from './utils/toColorOptions.util';

export const ColorField = <TValues extends Record<string, unknown>>({
  field,
}: ColorFieldProps<TValues>) => {
  const { form: texts } = useTranslations();
  const { ariaProps, error, fieldId, isDisabled, labelId, setValue, value } =
    useFormField<TValues>(field);
  const current = (value as string | undefined) ?? '';
  const option = findColorOption({ options: field.options, value: current });
  const selected = option?.value ?? current;
  const [lastOwnColor, setLastOwnColor] = useState('');
  const ownColor = option || current === '' ? lastOwnColor : current;
  const isRequired = Boolean(field.clientValidation?.required);

  if (ownColor !== lastOwnColor) setLastOwnColor(ownColor);

  useAdoptEarlyChoice({ fieldId, setValue, value: selected });

  return (
    <FormFieldChrome
      description={field.description}
      error={error}
      fieldId={fieldId}
      isRequired={isRequired}
      label={field.label}
    >
      <fieldset disabled={isDisabled} {...stylex.props(styles.fieldset)}>
        <RadioOptionGroup
          {...ariaProps}
          aria-labelledby={labelId}
          aria-required={isRequired || undefined}
          isDisabled={isDisabled}
          layout='grid'
          name={field.accessor}
          onChange={setValue}
          options={toColorOptions({
            isRequired,
            options: field.options,
            ownColor,
            texts,
          })}
          value={selected}
        />
        <div {...stylex.props(styles.footer)}>
          {Boolean(field.hasCustomColor) && (
            <ColorChooser
              isDisabled={isDisabled}
              label={texts.anotherColor}
              onChange={setValue}
              value={current}
            />
          )}
          <ColorPreview
            color={current}
            text={field.previewText ?? option?.label ?? texts.ownColor}
          />
        </div>
      </fieldset>
    </FormFieldChrome>
  );
};
