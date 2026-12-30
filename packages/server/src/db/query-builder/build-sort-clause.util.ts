import type {
  ColumnReference,
  ReadScope,
  RowsReadSort,
} from './query-builder.types.ts';

import { resolveSortEntries } from './resolve-sort-entries.util.ts';
import { toSortText } from './to-sort-text.util.ts';

type BuildSortClauseArgs = {
  readonly allowedColumns?: readonly string[];
  readonly distinct?: boolean;
  readonly scope?: ReadScope;
  readonly sort?: readonly RowsReadSort<ColumnReference>[];
  readonly startParamIndex?: number;
};

export const buildSortClause = ({
  allowedColumns,
  distinct = false,
  scope,
  sort = [],
  startParamIndex = 1,
}: BuildSortClauseArgs) => {
  if (distinct && sort.some(({ order }) => order !== undefined)) {
    throw new Error(
      'A distinct read cannot take a sort with an `order`: Postgres sorts distinct rows only by what they project.',
    );
  }

  const { entries, values } = resolveSortEntries({
    allowedColumns,
    scope,
    sort,
    startParamIndex,
  });
  const clauses = entries.map(({ columnSql, direction, nulls }) =>
    toSortText({ columnSql, direction, nulls }),
  );

  return {
    nextParamIndex: startParamIndex + values.length,
    text: clauses.length === 0 ? '' : `ORDER BY ${clauses.join(', ')}`,
    values,
  };
};
