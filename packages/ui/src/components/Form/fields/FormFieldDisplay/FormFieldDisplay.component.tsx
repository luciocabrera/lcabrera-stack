import * as stylex from '@stylexjs/stylex';

import { ColorSwatch } from '#ui/components/ColorSwatch';
import { useGetFieldValue } from '#ui/components/Form/contexts/FormContext/selectors';
import { useLocale } from '#ui/hooks/useLocale.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FormFieldDisplayProps } from './FormFieldDisplay.types';

import { styles } from './FormFieldDisplay.stylex';
import { formatFieldDisplayValue } from './utils';

export const FormFieldDisplay = <TValues extends Record<string, unknown>>({
  field,
}: FormFieldDisplayProps<TValues>) => {
  const translations = useTranslations();
  const locale = useLocale();
  const value = useGetFieldValue<TValues>(field.accessor);
  const displayValue = formatFieldDisplayValue({
    field,
    locale,
    translations: translations.common,
    value,
  });
  const lang = 'lang' in field ? field.lang : undefined;

  return (
    <div {...stylex.props(styles.container)}>
      <span {...stylex.props(styles.label)}>{field.label}</span>
      <p lang={lang} {...stylex.props(styles.value)}>
        {field.type === 'color' && Boolean(displayValue) && (
          <>
            <ColorSwatch color={String(value)} />{' '}
          </>
        )}
        {displayValue || '—'}
      </p>
      {Boolean(field.description) && (
        <p {...stylex.props(styles.description)}>{field.description}</p>
      )}
    </div>
  );
};
