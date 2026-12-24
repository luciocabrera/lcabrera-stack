import { formatCurrency } from '@lcabrera/utils/formatters/format-currency.util';
import { formatDate } from '@lcabrera/utils/formatters/format-date.util';
import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';
import { resolveLocale } from '@lcabrera/utils/formatters/resolve-locale.util';

import type {
  TableColumnDataType,
  TableColumnFormat,
} from '#ui/components/Table/Table.types';

import { TableCheckDisplay } from '#ui/components/Table/TableCheckDisplay';

import { parseNumberValue } from './parseNumberValue.util';

type RenderCellContentArgs = {
  readonly dataType: TableColumnDataType;
  readonly format?: TableColumnFormat;
  readonly label?: string;
  readonly locale?: string;
  readonly value: unknown;
};

const stringifyCellValue = (value: unknown) => {
  if (typeof value === 'string') {
    return value;
  }

  if (
    typeof value === 'boolean' ||
    typeof value === 'number' ||
    typeof value === 'bigint'
  ) {
    return String(value);
  }

  if (value === null || value === undefined) {
    return '';
  }

  return typeof value === 'object' ? JSON.stringify(value) : '';
};

export const renderCellContent = ({
  dataType,
  format,
  label,
  locale,
  value,
}: RenderCellContentArgs) => {
  switch (dataType) {
    case 'boolean': {
      return <TableCheckDisplay label={label} value={value} />;
    }
    case 'currency': {
      const numValue = parseNumberValue(value);

      if (numValue !== undefined) {
        return formatCurrency({
          currency: format?.currency?.currency,
          locale: resolveLocale({
            fallback: locale,
            locale: format?.currency?.locale,
          }),
          value: numValue,
        });
      }

      return stringifyCellValue(value);
    }
    case 'date': {
      return formatDate({
        ...format?.date,
        locale: resolveLocale({
          fallback: locale,
          locale: format?.date?.locale,
        }),
        value,
      });
    }
    case 'number': {
      const numValue = parseNumberValue(value);

      if (numValue !== undefined) {
        return formatNumber({
          locale: resolveLocale({
            fallback: locale,
            locale: format?.number?.locale,
          }),
          maximumFractionDigits: format?.number?.maximumFractionDigits,
          minimumFractionDigits: format?.number?.minimumFractionDigits,
          useGrouping: format?.number?.useGrouping,
          value: numValue,
        });
      }

      return stringifyCellValue(value);
    }
    default: {
      return typeof value === 'string' ? value : '';
    }
  }
};
