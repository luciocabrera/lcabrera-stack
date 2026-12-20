import type { TableColumn } from '#ui/components/Table/Table.types';

import { detectDataType } from '#ui/components/Table/TableBodyCell/utils/detectDataType.util';
import { renderCellContent } from '#ui/components/Table/TableBodyCell/utils/renderCellContent.util';

import type { TableCellCallBinding } from './cellRenderers.types';

import { isEmptyCellValue } from './isEmptyCellValue.util';

type RenderTableCellCallArgs<TData> = {
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly isLoadingState: boolean;
  readonly locale: string;
  readonly row: TData;
  readonly value: unknown;
};

export const renderTableCellCall = <TData>({
  cellCall,
  col,
  isLoadingState,
  locale,
  row,
  value,
}: RenderTableCellCallArgs<TData>) => {
  if (isLoadingState && isEmptyCellValue(value)) return;
  if (cellCall?.outcome?.status !== 'resolved') return;

  const { outcome, tone } = cellCall;

  const formatted = renderCellContent({
    dataType: col.dataType ?? detectDataType(value),
    format: col.format,
    label: col.label,
    locale,
    value,
  });

  const content = outcome.renderer.render({
    formatted,
    locale,
    params: outcome.params,
    row,
    tone,
    value,
  });

  return content === undefined ? undefined : { content };
};
