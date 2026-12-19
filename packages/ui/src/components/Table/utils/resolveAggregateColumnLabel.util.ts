import type { TableColumn } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

import { parseTableAggregateToken } from './tableAggregateToken.util';

type ResolveAggregateColumnLabelArgs<TData> = {
  readonly columnKey: string;
  readonly columns: readonly TableColumn<TData>[];
  readonly labels: Pick<Labels, 'aggregates' | 'grouping'>;
};

export const resolveAggregateColumnLabel = <TData>({
  columnKey,
  columns,
  labels,
}: ResolveAggregateColumnLabelArgs<TData>) => {
  if (columns.some((column) => String(column.key) === columnKey)) return;

  const aggregate = parseTableAggregateToken(columnKey);

  if (aggregate === undefined) return;

  const source = columns.find(
    (column) => String(column.key) === aggregate.columnKey,
  );

  return labels.grouping.aggregateOf({
    aggregate: labels.aggregates[aggregate.fn],
    column: source?.label ?? aggregate.columnKey,
  });
};
