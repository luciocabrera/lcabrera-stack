import type { ReactNode } from 'react';

import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';

export type TableGroupAggregateProps = {
  readonly columnKey: string;
  /** What the column's cell renderer drew for the measure; unset, the value is written as the column's `dataType` and `format` say. */
  readonly content?: ReactNode;
  readonly summary: TableGroupRowSummary;
};
