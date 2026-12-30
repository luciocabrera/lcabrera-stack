import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { renderTableCellCall } from '#ui/components/Table/cellRenderers/renderTableCellCall.util';
import { parseNumberValue } from '#ui/components/Table/TableBodyCell/utils/parseNumberValue.util';
import { NUMERIC_DATA_TYPES } from '#ui/components/Table/TableBodyCell/utils/resolveCellNumericStyles.util';
import { findGroupAggregate } from '#ui/components/Table/utils/findGroupAggregate.util';

type RenderMeasureCellCallArgs<TData> = {
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly locale: string;
  readonly row: TData;
  readonly summary: TableGroupRowSummary;
};

export const renderMeasureCellCall = <TData>({
  cellCall,
  col,
  columnKey,
  locale,
  row,
  summary,
}: RenderMeasureCellCallArgs<TData>) => {
  const aggregate = findGroupAggregate({ columnKey, summary });

  if (aggregate === undefined) return;

  const numeric = NUMERIC_DATA_TYPES.has(col.dataType)
    ? parseNumberValue(aggregate.value)
    : undefined;

  return renderTableCellCall({
    cellCall,
    col,
    isLoadingState: false,
    locale,
    row,
    value: numeric ?? aggregate.value,
  })?.content;
};
