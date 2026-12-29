import type {
  ColumnReference,
  QuerySort,
  ReadScope,
} from './query-builder.types.ts';

import { buildSortClause } from './build-sort-clause.util.ts';

type BuildOrderByClauseArgs = {
  readonly allowedColumns?: readonly string[];
  readonly scope?: ReadScope;
  /** A sort with an `order` binds values, so only a whole read can take one. */
  readonly sort?: readonly (QuerySort<ColumnReference> & {
    readonly order?: never;
  })[];
};

export const buildOrderByClause = (args: BuildOrderByClauseArgs): string =>
  buildSortClause(args).text;
