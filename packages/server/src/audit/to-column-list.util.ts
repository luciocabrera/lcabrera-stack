import { assertSafeIdentifier } from '../db/query-builder/assert-safe-identifier.util.ts';

export const toColumnList = (columns: readonly string[]) => {
  for (const column of columns) {
    assertSafeIdentifier(column);
  }

  return `'{${columns.join(',')}}'`;
};
