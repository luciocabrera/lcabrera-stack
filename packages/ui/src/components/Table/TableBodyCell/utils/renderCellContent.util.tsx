import type {
  TableColumnDataType,
  TableColumnFormat,
} from '#ui/components/Table/Table.types';

import { TableCheckDisplay } from '#ui/components/Table/TableCheckDisplay';

import { formatCellText } from './formatCellText.util';

type RenderCellContentArgs = {
  readonly dataType: TableColumnDataType;
  readonly format?: TableColumnFormat;
  readonly label?: string;
  readonly locale?: string;
  readonly value: unknown;
};

export const renderCellContent = ({
  dataType,
  format,
  label,
  locale,
  value,
}: RenderCellContentArgs) =>
  dataType === 'boolean' ? (
    <TableCheckDisplay label={label} value={value} />
  ) : (
    formatCellText({ dataType, format, locale, value })
  );
