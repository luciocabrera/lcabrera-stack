import type { NullPlacement, QuerySort } from './query-builder.types.ts';

import { toDefaultNullPlacement } from './to-default-null-placement.util.ts';

type ToSortTextArgs = {
  readonly columnSql: string;
  readonly direction: QuerySort['direction'];
  readonly nulls: NullPlacement;
};

export const toSortText = ({ columnSql, direction, nulls }: ToSortTextArgs) => {
  const text = `${columnSql} ${direction === 'desc' ? 'DESC' : 'ASC'}`;

  if (nulls === toDefaultNullPlacement(direction)) return text;

  return `${text} NULLS ${nulls === 'first' ? 'FIRST' : 'LAST'}`;
};
