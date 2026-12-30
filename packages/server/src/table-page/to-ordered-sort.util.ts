import type {
  QuerySort,
  RowsReadSort,
  SortOrder,
} from '../db/query-builder/query-builder.types.ts';
import type { TableEmptyValues } from './table-page.types.ts';

import { toEmptyPlacement } from './to-empty-placement.util.ts';

type ToOrderedSortArgs = {
  readonly emptyValues?: TableEmptyValues;
  readonly primaryKey: string;
  readonly sort: readonly QuerySort[];
  readonly sortOrders?: Readonly<Partial<Record<string, SortOrder>>>;
};

export const toOrderedSort = ({
  emptyValues,
  primaryKey,
  sort,
  sortOrders = {},
}: ToOrderedSortArgs) =>
  sort.map((rule): RowsReadSort => {
    const order = Object.hasOwn(sortOrders, rule.column)
      ? sortOrders[rule.column]
      : undefined;
    const nulls =
      rule.column === primaryKey
        ? undefined
        : toEmptyPlacement({ column: rule.column, emptyValues });

    return {
      ...rule,
      ...(nulls !== undefined && { nulls }),
      ...(order !== undefined && { order }),
    };
  });
