import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

import type { TableMetadataValue } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

type FormatMetadataValueArgs = {
  readonly labels: Pick<Labels['common'], 'no' | 'yes'>;
  readonly value: TableMetadataValue;
};

export const formatMetadataValue = ({
  labels,
  value,
}: FormatMetadataValueArgs) => {
  if (typeof value === 'boolean') {
    return value ? labels.yes : labels.no;
  }

  return typeof value === 'number'
    ? formatNumber({ maximumFractionDigits: 0, value })
    : String(value);
};
