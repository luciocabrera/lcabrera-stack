import type { TableGroupRowSummary } from '../Table.types';

import { toTableAggregateToken } from './tableAggregateToken.util';

type FindGroupAggregateArgs = {
  readonly columnKey: string;
  readonly summary: TableGroupRowSummary;
};

export const findGroupAggregate = ({
  columnKey,
  summary,
}: FindGroupAggregateArgs) =>
  summary.aggregates.find(
    (entry) =>
      entry.alias === columnKey || toTableAggregateToken(entry) === columnKey,
  );
