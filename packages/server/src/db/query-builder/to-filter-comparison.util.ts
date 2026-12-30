import { stripAccents } from '@lcabrera/utils/strings/strip-accents.util';

import type { ColumnReference, QueryFilter } from './query-builder.types.ts';

import { isUnaryFilter } from './is-unary-filter.util.ts';
import { toAccentFreeSql } from './to-accent-free-sql.util.ts';

type ToFilterComparisonArgs = {
  readonly filter: QueryFilter<ColumnReference>;
  readonly term: string;
};

export const toFilterComparison = ({
  filter,
  term,
}: ToFilterComparisonArgs) => {
  if (isUnaryFilter(filter) || filter.ignoreAccents !== true) {
    return { comparison: filter, term };
  }

  const { operator, value } = filter;

  return operator === 'ilike' || operator === 'notIlike'
    ? {
        comparison: { operator, value: stripAccents(String(value)) },
        term: toAccentFreeSql(term),
      }
    : { comparison: filter, term };
};
