import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupPeriod,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';

import {
  EMPTY_CELL,
  resolveGroupCellChildren,
} from './resolveGroupCellChildren.util';

type ResolveStructuralCellChildrenArgs<TData> = {
  readonly carriedGroupKeys: ReadonlySet<string>;
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly disclosure: TableGroupDisclosureState | undefined;
  readonly groupingKeys: readonly string[];
  readonly groupSummary: TableGroupRowSummary | undefined;
  readonly hasStructuralMarker: boolean;
  readonly locale: string;
  readonly periods?: Readonly<Record<string, TableGroupPeriod>>;
  readonly row: TData;
};

export const resolveStructuralCellChildren = <TData,>({
  carriedGroupKeys,
  cellCall,
  col,
  columnKey,
  disclosure,
  groupingKeys,
  groupSummary,
  hasStructuralMarker,
  locale,
  periods,
  row,
}: ResolveStructuralCellChildrenArgs<TData>) => {
  if (groupSummary !== undefined)
    return resolveGroupCellChildren({
      carriedGroupKeys,
      cellCall,
      col,
      columnKey,
      disclosure,
      groupingKeys,
      locale,
      periods,
      row,
      summary: groupSummary,
    });

  if (hasStructuralMarker) return EMPTY_CELL;

  return groupingKeys.includes(columnKey) ? EMPTY_CELL : undefined;
};
