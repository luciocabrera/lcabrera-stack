import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';

import { TableGroupAggregate } from '#ui/components/Table/TableGroupAggregate';
import { TableGroupKeyCell } from '#ui/components/Table/TableGroupKeyCell';

import { resolveGroupKeyCallContent } from './resolveGroupKeyCallContent.util';

type ResolveGroupCellChildrenArgs<TData> = {
  readonly carriedGroupKeys: ReadonlySet<string>;
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly disclosure: TableGroupDisclosureState | undefined;
  readonly groupingKeys: readonly string[];
  readonly locale: string;
  readonly row: TData;
  readonly summary: TableGroupRowSummary;
};

export const EMPTY_CELL = <></>;
export const resolveGroupCellChildren = <TData,>({
  carriedGroupKeys,
  cellCall,
  col,
  columnKey,
  disclosure,
  groupingKeys,
  locale,
  row,
  summary,
}: ResolveGroupCellChildrenArgs<TData>) => {
  if (groupingKeys.includes(columnKey)) {
    return (
      <TableGroupKeyCell
        columnKey={columnKey}
        disclosure={disclosure}
        groupingKeys={groupingKeys}
        isCarried={carriedGroupKeys.has(columnKey)}
        renderedKey={resolveGroupKeyCallContent({
          cellCall,
          col,
          columnKey,
          locale,
          row,
          summary,
        })}
        summary={summary}
      />
    );
  }

  return <TableGroupAggregate columnKey={columnKey} summary={summary} />;
};
