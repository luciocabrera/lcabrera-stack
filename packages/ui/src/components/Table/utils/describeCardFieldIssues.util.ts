import type { TableCardField, TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { isLineColumn } from './isLineColumn.util';

type DescribeCardFieldIssuesArgs<TData> = {
  readonly cardFields: readonly TableCardField<TData>[];
  readonly columns: readonly TableColumn<TData>[];
};

export const describeCardFieldIssues = <TData>({
  cardFields,
  columns,
}: DescribeCardFieldIssuesArgs<TData>): readonly string[] => {
  if (columns.some((column) => isLineColumn(column)))
    return [
      '[Table] cardFields is not read, because a column has renderLines. The cards follow the compact of each column.',
    ];

  const named = new Set(cardFields.map(({ columnKey }) => columnKey));

  return columns
    .filter(
      ({ compact, key, measure }) =>
        !named.has(key) &&
        key !== ACTIONS_COLUMN_KEY &&
        compact !== 'hidden' &&
        measure === undefined,
    )
    .map(
      ({ key }) =>
        `[Table] column "${key}" is not in cardFields, so the cards do not show it. Set compact: 'hidden' on it if that is what you want.`,
    );
};
