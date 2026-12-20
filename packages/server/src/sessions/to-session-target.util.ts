import type { SessionTable } from './sessions.types.ts';

import { assertSafeIdentifier } from '../db/query-builder/assert-safe-identifier.util.ts';
import { quoteIdentifier } from '../db/query-builder/quote-identifier.util.ts';

export const toSessionTarget = ({
  schema,
  table,
}: Pick<SessionTable, 'schema' | 'table'>) => {
  assertSafeIdentifier(schema);
  assertSafeIdentifier(table);

  return `${quoteIdentifier(schema)}.${quoteIdentifier(table)}`;
};
