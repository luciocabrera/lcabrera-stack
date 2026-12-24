import type { TableColumn } from '#ui/components/Table/Table.types';

import type { TableCellCallBinding } from './cellRenderers.types';

import { isEmptyCellValue } from './isEmptyCellValue.util';
import { toTableCellCallArgs } from './toTableCellCallArgs.util';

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

  const content = outcome.renderer.render({
    ...toTableCellCallArgs({
      col,
      locale,
      params: outcome.params,
      row,
      value,
    }),
    tone,
  });

  return content === undefined ? undefined : { content };
};
