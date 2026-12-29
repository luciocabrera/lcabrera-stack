import type {
  QuerySort,
  RowsReadSort,
  SortOrder,
} from '../db/query-builder/query-builder.types.ts';

type ToOrderedSortArgs = {
  readonly sort: readonly QuerySort[];
  readonly sortOrders?: Readonly<Partial<Record<string, SortOrder>>>;
};

export const toOrderedSort = ({ sort, sortOrders = {} }: ToOrderedSortArgs) =>
  sort.map((rule): RowsReadSort => {
    const order = Object.hasOwn(sortOrders, rule.column)
      ? sortOrders[rule.column]
      : undefined;

    return order === undefined ? rule : { ...rule, order };
  });
