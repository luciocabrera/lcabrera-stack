import type {
  TableColumn,
  TableGroupingState,
} from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

import { resolveAggregateColumnLabel } from '#ui/components/Table/utils/resolveAggregateColumnLabel.util';
import { toTableAggregateToken } from '#ui/components/Table/utils/tableAggregateToken.util';

import type { AggregateItem } from '../GroupingSection.types';

type ToAggregateItemsArgs<TData extends Record<string, unknown>> = {
  readonly aggregates: TableGroupingState['aggregates'];
  readonly columns: readonly TableColumn<TData>[];
  readonly labels: Pick<Labels, 'aggregates' | 'grouping'>;
};

export const toAggregateItems = <TData extends Record<string, unknown>>({
  aggregates,
  columns,
  labels,
}: ToAggregateItemsArgs<TData>): readonly AggregateItem[] => {
  const columnByKey = new Map(
    columns.map((column) => [String(column.key), column]),
  );

  return aggregates
    .filter(({ columnKey }) => columnByKey.has(columnKey))
    .map(({ columnKey, fn }) => ({
      columnKey,
      fn,
      id: toTableAggregateToken({ columnKey, fn }),
      label:
        resolveAggregateColumnLabel({
          columnKey: toTableAggregateToken({ columnKey, fn }),
          columns,
          labels,
        }) ?? columnKey,
    }));
};
