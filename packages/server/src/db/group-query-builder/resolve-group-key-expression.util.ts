import type { GroupKeyPeriod } from './group-query-builder.types.ts';

import { quoteIdentifier } from '../query-builder/quote-identifier.util.ts';
import {
  GROUP_PERIOD_TIME_ZONE,
  PERIOD_SQL_FIELD,
} from './group-query-builder.constants.ts';

type ResolveGroupKeyExpressionArgs = {
  readonly columnSql?: string;
  readonly key: string;
  readonly period?: GroupKeyPeriod;
  readonly timeZoneParam?: string;
  readonly typeName?: string;
};

export const resolveGroupKeyExpression = ({
  columnSql,
  key,
  period,
  timeZoneParam,
  typeName,
}: ResolveGroupKeyExpressionArgs): string => {
  const quoted = columnSql ?? quoteIdentifier(key);

  if (period === undefined) return quoted;

  const field = PERIOD_SQL_FIELD[period];

  if (field === undefined) {
    throw new Error(
      `Unknown group-key granularity "${String(period)}" for column "${key}".`,
    );
  }

  const timeZone = timeZoneParam ?? `'${GROUP_PERIOD_TIME_ZONE}'`;

  return typeName === 'timestamptz'
    ? `date_trunc('${field}', ${quoted}, ${timeZone})`
    : `date_trunc('${field}', ${quoted}::timestamp)`;
};
