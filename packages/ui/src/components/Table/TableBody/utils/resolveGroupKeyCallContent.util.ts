import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { renderTableCellCall } from '#ui/components/Table/cellRenderers/renderTableCellCall.util';

type ResolveGroupKeyCallContentArgs<TData> = {
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly locale: string;
  readonly row: TData;
  readonly summary: TableGroupRowSummary;
};

export const resolveGroupKeyCallContent = <TData>({
  cellCall,
  col,
  columnKey,
  locale,
  row,
  summary,
}: ResolveGroupKeyCallContentArgs<TData>) => {
  const entry = summary.path.find((level) => level.columnKey === columnKey);

  if (entry === undefined) return;

  return renderTableCellCall({
    cellCall,
    col,
    isLoadingState: false,
    locale,
    row,
    value: entry.value,
  })?.content;
};
