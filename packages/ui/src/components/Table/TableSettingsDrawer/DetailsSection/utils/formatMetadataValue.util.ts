import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

import type { TableMetadataValue } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

type FormatMetadataValueArgs = {
  readonly locale: string;
  readonly translations: Pick<Translations['common'], 'no' | 'yes'>;
  readonly value: TableMetadataValue;
};

export const formatMetadataValue = ({
  locale,
  translations,
  value,
}: FormatMetadataValueArgs) => {
  if (typeof value === 'boolean') {
    return value ? translations.yes : translations.no;
  }

  return typeof value === 'number'
    ? formatNumber({ locale, maximumFractionDigits: 0, value })
    : String(value);
};
