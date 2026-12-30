import type { KeysetSortEntry } from './build-keyset-branch.util.ts';
import type {
  ColumnReference,
  QueryCursor,
  ReadScope,
  RowsReadSort,
} from './query-builder.types.ts';

import { assertKeysetCursor } from './assert-keyset-cursor.util.ts';
import { buildKeysetBranch } from './build-keyset-branch.util.ts';
import { resolveSortEntries } from './resolve-sort-entries.util.ts';

type BuildKeysetClauseArgs = {
  readonly allowedColumns?: readonly string[];
  readonly cursor?: QueryCursor;
  readonly scope?: ReadScope;
  readonly sort?: readonly RowsReadSort<ColumnReference>[];
  readonly startParamIndex?: number;
};

type KeysetClauseResult = {
  readonly nextParamIndex: number;
  readonly text: string;
  readonly values: readonly unknown[];
};

export const buildKeysetClause = ({
  allowedColumns,
  cursor,
  scope,
  sort = [],
  startParamIndex = 1,
}: BuildKeysetClauseArgs): KeysetClauseResult => {
  if (cursor === undefined) {
    return { nextParamIndex: startParamIndex, text: '', values: [] };
  }

  assertKeysetCursor({ cursor, sort });

  const resolved = resolveSortEntries({
    allowedColumns,
    scope,
    sort,
    startParamIndex: startParamIndex + sort.length,
  });
  const entries: readonly KeysetSortEntry[] = resolved.entries.map(
    ({ columnSql, direction, nulls, toValueSql }, index) => ({
      direction,
      isNullValue:
        cursor.values[index] === null || cursor.values[index] === undefined,
      nulls,
      placeholder: toValueSql(`$${startParamIndex + index}`),
      quotedColumn: columnSql,
    }),
  );
  const values =
    resolved.values.length === 0
      ? cursor.values
      : [...cursor.values, ...resolved.values];

  const branches = entries
    .map((_, index) => buildKeysetBranch({ entries, index }))
    .filter((branch) => branch !== undefined)
    .map((branch) => `(${branch})`);

  return {
    nextParamIndex: startParamIndex + values.length,
    text: `(${branches.join(' OR ')})`,
    values,
  };
};
