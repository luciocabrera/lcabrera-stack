import { assertSafeIdentifier } from '../db/query-builder/assert-safe-identifier.util.ts';
import { quoteIdentifier } from '../db/query-builder/quote-identifier.util.ts';

export const toSafeName = (identifier: string) => {
  assertSafeIdentifier(identifier);

  return quoteIdentifier(identifier);
};
