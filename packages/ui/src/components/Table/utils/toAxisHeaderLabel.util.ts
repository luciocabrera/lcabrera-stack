import { formatDate } from '@lcabrera/utils/formatters/format-date.util';

type ToAxisHeaderLabelArgs = {
  readonly locale?: string;
  readonly value: unknown;
};

export const toAxisHeaderLabel = ({ locale, value }: ToAxisHeaderLabelArgs) => {
  if (typeof value === 'string') return value;

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return value instanceof Date ? formatDate({ locale, value }) : '';
};
