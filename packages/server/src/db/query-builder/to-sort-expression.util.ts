import type { SortOrder } from './query-builder.types.ts';

import { assertCollationName } from './assert-collation-name.util.ts';
import { quoteIdentifier } from './quote-identifier.util.ts';

type ToSortExpressionArgs = {
  readonly codesPlaceholder: string;
  readonly operand: string;
  readonly order: SortOrder | undefined;
};

export const toSortExpression = ({
  codesPlaceholder,
  operand,
  order,
}: ToSortExpressionArgs) => {
  if (order === undefined) return operand;

  if (order.collation !== undefined) {
    assertCollationName(order.collation);

    return `${operand} COLLATE ${quoteIdentifier(order.collation)}`;
  }

  const codes = `${codesPlaceholder}::text[]`;

  return `CASE WHEN ${operand}::text IS NULL THEN NULL ELSE COALESCE(array_position(${codes}, ${operand}::text), cardinality(${codes}) + 1) END`;
};
