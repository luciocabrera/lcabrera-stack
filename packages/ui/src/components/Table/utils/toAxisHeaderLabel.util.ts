import type { DateFormatOptions } from '@lcabrera/utils/formatters/formatters.types';

import { formatDate } from '@lcabrera/utils/formatters/format-date.util';
import { resolveLocale } from '@lcabrera/utils/formatters/resolve-locale.util';

type ToAxisHeaderLabelArgs = {
  readonly format?: DateFormatOptions;
  readonly locale?: string;
  readonly value: unknown;
};

export const toAxisHeaderLabel = ({
  format,
  locale,
  value,
}: ToAxisHeaderLabelArgs) => {
  if (typeof value === 'string') return value;

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return formatDate({
    ...format,
    locale: resolveLocale({ fallback: locale, locale: format?.locale }),
    value,
  });
};
