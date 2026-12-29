import type {
  ColumnReference,
  ReadScope,
  RowsReadSort,
} from './query-builder.types.ts';

import { resolveColumnReference } from './resolve-column-reference.util.ts';
import { toSortExpression } from './to-sort-expression.util.ts';

type ResolvedSortEntries = {
  readonly entries: readonly SortEntry[];
  readonly values: readonly unknown[];
};

type ResolveSortEntriesArgs = {
  readonly allowedColumns?: readonly string[];
  readonly scope?: ReadScope;
  readonly sort: readonly RowsReadSort<ColumnReference>[];
  readonly startParamIndex: number;
};

type SortEntry = {
  readonly columnSql: string;
  readonly direction: 'asc' | 'desc';
  readonly toValueSql: (placeholder: string) => string;
};

export const resolveSortEntries = ({
  allowedColumns,
  scope,
  sort,
  startParamIndex,
}: ResolveSortEntriesArgs) =>
  sort.reduce<ResolvedSortEntries>(
    ({ entries, values }, { column, direction, order }) => {
      const codesPlaceholder = `$${startParamIndex + values.length}`;
      const { sql } = resolveColumnReference({
        allowedColumns,
        reference: column,
        scope,
      });

      return {
        entries: [
          ...entries,
          {
            columnSql: toSortExpression({
              codesPlaceholder,
              operand: sql,
              order,
            }),
            direction,
            toValueSql: (operand) =>
              order?.codes === undefined
                ? operand
                : toSortExpression({ codesPlaceholder, operand, order }),
          },
        ],
        values: order?.codes === undefined ? values : [...values, order.codes],
      };
    },
    { entries: [], values: [] },
  );
