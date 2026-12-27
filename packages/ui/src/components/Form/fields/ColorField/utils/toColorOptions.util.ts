import type { FieldOption } from '#ui/components/Form/Form.types';
import type { RadioOption } from '#ui/components/RadioOptionGroup';
import type { Translations } from '#ui/contexts/TranslationsContext';

type ToColorOptionsArgs = {
  readonly isRequired: boolean;
  readonly options: readonly FieldOption[];
  readonly ownColor: string;
  readonly texts: Translations['form'];
};

export const toColorOptions = ({
  isRequired,
  options,
  ownColor,
  texts,
}: ToColorOptionsArgs): readonly RadioOption[] =>
  [
    ...(isRequired ? [] : [{ label: texts.noColor, value: '' }]),
    ...options,
    ...(ownColor === ''
      ? []
      : [{ description: ownColor, label: texts.ownColor, value: ownColor }]),
  ].map((option) => ({ ...option, swatch: option.value }));
