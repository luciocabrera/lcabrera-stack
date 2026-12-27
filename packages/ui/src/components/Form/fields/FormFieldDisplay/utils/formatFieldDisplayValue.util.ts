import { formatCurrency } from '@lcabrera/utils/formatters/format-currency.util';
import { formatDate } from '@lcabrera/utils/formatters/format-date.util';
import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

import type { LeafFieldDef } from '#ui/components/Form/Form.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { findColorOption } from '#ui/components/Form/fields/ColorField/utils/findColorOption.util';

import { resolveOptionLabels } from './resolveOptionLabels.util';
import { stringifyLeafValue } from './stringifyLeafValue.util';

type FormatFieldDisplayValueArgs<TValues extends Record<string, unknown>> = {
  readonly field: LeafFieldDef<TValues>;
  readonly locale: string;
  readonly translations: Translations['common'];
  readonly value: unknown;
};

export const formatFieldDisplayValue = <
  TValues extends Record<string, unknown>,
>({
  field,
  locale,
  translations,
  value,
}: FormatFieldDisplayValueArgs<TValues>) => {
  if (field.type === 'boolean') {
    return value ? translations.yes : translations.no;
  }

  if (value === undefined || value === '') {
    return '';
  }

  switch (field.type) {
    case 'color': {
      const color = stringifyLeafValue(value);

      return (
        findColorOption({ options: field.options, value: color })?.label ??
        color
      );
    }
    case 'currency': {
      const numeric = typeof value === 'number' ? value : Number(value);

      return Number.isFinite(numeric)
        ? formatCurrency({ currency: field.currency, locale, value: numeric })
        : stringifyLeafValue(value);
    }
    case 'date':
    case 'datetime': {
      return formatDate({ locale, value });
    }
    case 'number': {
      const numeric = typeof value === 'number' ? value : Number(value);

      return Number.isFinite(numeric)
        ? formatNumber({ locale, value: numeric })
        : stringifyLeafValue(value);
    }
    case 'radio':
    case 'select': {
      return resolveOptionLabels({ options: field.options, value });
    }
    default: {
      return stringifyLeafValue(value);
    }
  }
};
