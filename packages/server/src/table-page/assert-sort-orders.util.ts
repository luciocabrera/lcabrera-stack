import type { SortOrder } from '../db/query-builder/query-builder.types.ts';

import { assertCollationName } from '../db/query-builder/assert-collation-name.util.ts';

type AssertSortOrdersArgs = {
  readonly columns: readonly string[];
  readonly primaryKey: string;
  readonly sortOrders: Readonly<Partial<Record<string, SortOrder>>>;
};

export const assertSortOrders = ({
  columns,
  primaryKey,
  sortOrders,
}: AssertSortOrdersArgs) => {
  for (const [column, order] of Object.entries(sortOrders)) {
    if (!columns.includes(column)) {
      throw new RangeError(
        `sortOrders names the column "${column}", which is not one of the allowed columns.`,
      );
    }

    if (column === primaryKey) {
      throw new RangeError(
        `sortOrders names the primary key "${column}", which has to keep its own order: it is what tells rows apart that sort the same.`,
      );
    }

    if (order?.collation !== undefined) assertCollationName(order.collation);
  }
};
