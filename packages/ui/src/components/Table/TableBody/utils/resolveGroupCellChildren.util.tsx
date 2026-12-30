import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableColumn,
  TableGroupPeriod,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';

import { TableGroupAggregate } from '#ui/components/Table/TableGroupAggregate';
import { TableGroupKeyCell } from '#ui/components/Table/TableGroupKeyCell';

import { renderMeasureCellCall } from './renderMeasureCellCall.util';
import { resolveGroupKeyDrawing } from './resolveGroupKeyDrawing.util';

type ResolveGroupCellChildrenArgs<TData> = {
  readonly carriedGroupKeys: ReadonlySet<string>;
  readonly cellCall: TableCellCallBinding | undefined;
  readonly col: TableColumn<TData>;
  readonly columnKey: string;
  readonly disclosure: TableGroupDisclosureState | undefined;
  readonly groupingKeys: readonly string[];
  readonly locale: string;
  readonly periods?: Readonly<Record<string, TableGroupPeriod>>;
  readonly row: TData;
  readonly summary: TableGroupRowSummary;
};

export const EMPTY_CELL = <></>;

const NO_PERIODS: Readonly<Record<string, TableGroupPeriod>> = {};
export const resolveGroupCellChildren = <TData,>({
  carriedGroupKeys,
  cellCall,
  col,
  columnKey,
  disclosure,
  groupingKeys,
  locale,
  periods = NO_PERIODS,
  row,
  summary,
}: ResolveGroupCellChildrenArgs<TData>) => {
  if (groupingKeys.includes(columnKey)) {
    const period = Object.hasOwn(periods, columnKey)
      ? periods[columnKey]
      : undefined;

    return (
      <TableGroupKeyCell
        columnKey={columnKey}
        disclosure={disclosure}
        drawing={resolveGroupKeyDrawing({
          cellCall,
          col,
          columnKey,
          locale,
          row,
          summary,
        })}
        groupingKeys={groupingKeys}
        isCarried={carriedGroupKeys.has(columnKey)}
        period={
          period === undefined
            ? undefined
            : { format: col.format?.date, locale, period }
        }
        summary={summary}
      />
    );
  }

  return (
    <TableGroupAggregate
      columnKey={columnKey}
      content={renderMeasureCellCall({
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
};
