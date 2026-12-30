import type { NullPlacement, QuerySort } from './query-builder.types.ts';

type BuildKeysetComparisonArgs = {
  readonly direction: QuerySort['direction'];
  readonly isNullValue: boolean;
  readonly nulls: NullPlacement;
  readonly placeholder: string;
  readonly quotedColumn: string;
};

export const buildKeysetComparison = ({
  direction,
  isNullValue,
  nulls,
  placeholder,
  quotedColumn,
}: BuildKeysetComparisonArgs) => {
  if (isNullValue) {
    return nulls === 'first' ? `${quotedColumn} IS NOT NULL` : undefined;
  }

  const comparison = `${quotedColumn} ${direction === 'desc' ? '<' : '>'} ${placeholder}`;

  return nulls === 'first'
    ? comparison
    : `(${comparison} OR ${quotedColumn} IS NULL)`;
};
