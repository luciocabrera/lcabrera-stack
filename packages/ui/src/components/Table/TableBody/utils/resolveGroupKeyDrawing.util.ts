import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { readTableCellCallText } from '#ui/components/Table/cellRenderers/readTableCellCallText.util';
import { renderTableCellCall } from '#ui/components/Table/cellRenderers/renderTableCellCall.util';

import { readStaticOptionLabel } from './readStaticOptionLabel.util';

type ResolveGroupKeyDrawingArgs<TData> = {
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly locale: string;
  readonly row: TData;
  readonly summary: TableGroupRowSummary;
};

export const resolveGroupKeyDrawing = <TData>({
  cellCall,
  col,
  columnKey,
  locale,
  row,
  summary,
}: ResolveGroupKeyDrawingArgs<TData>) => {
  const entry = summary.path.find((level) => level.columnKey === columnKey);

  if (entry === undefined) return;

  const drawn = renderTableCellCall({
    cellCall,
    col,
    isLoadingState: false,
    locale,
    row,
    value: entry.value,
  });

  if (drawn === undefined) return;

  return {
    content: drawn.content,
    optionLabel: readStaticOptionLabel({
      descriptor: col.filterOptionsDescriptor,
      value: entry.value,
    }),
    text: readTableCellCallText({
      col,
      locale,
      outcome: cellCall?.outcome,
      row,
      value: entry.value,
    }),
  };
};
