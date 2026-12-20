import * as stylex from '@stylexjs/stylex';

import { NumericFieldControl } from '#ui/components/Form/fields/NumericFieldControl/NumericFieldControl.component';
import { useLocale } from '#ui/hooks/useLocale.hook';

import type { CurrencyFieldProps } from './CurrencyField.types';

import { styles } from './CurrencyField.stylex';
import { getCurrencySymbol } from './utils';

export const CurrencyField = <TValues extends Record<string, unknown>>({
  field,
}: CurrencyFieldProps<TValues>) => {
  const locale = useLocale();
  const symbol = getCurrencySymbol({ currency: field.currency, locale });

  return (
    <NumericFieldControl<TValues>
      adornment={
        <span aria-hidden {...stylex.props(styles.symbol)}>
          {symbol}
        </span>
      }
      field={field}
      inputMode='decimal'
      step='0.01'
    />
  );
};
