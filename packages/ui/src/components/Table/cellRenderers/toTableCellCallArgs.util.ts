import type { TableColumn } from '#ui/components/Table/Table.types';

import { detectDataType } from '#ui/components/Table/TableBodyCell/utils/detectDataType.util';
import { renderCellContent } from '#ui/components/Table/TableBodyCell/utils/renderCellContent.util';

type ToTableCellCallArgsArgs<TData> = {
  readonly col: TableColumn<TData>;
  readonly locale: string;
  readonly params: unknown;
  readonly row: TData;
  readonly value: unknown;
};

export const toTableCellCallArgs = <TData>({
  col,
  locale,
  params,
  row,
  value,
}: ToTableCellCallArgsArgs<TData>) => ({
  formatted: renderCellContent({
    dataType: col.dataType ?? detectDataType(value),
    format: col.format,
    label: col.label,
    locale,
    value,
  }),
  locale,
  params,
  row,
  value,
});
