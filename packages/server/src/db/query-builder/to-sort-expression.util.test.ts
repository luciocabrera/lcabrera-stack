import { describe, expect, it } from 'vite-plus/test';

import { toSortExpression } from './to-sort-expression.util.ts';

const BASE = { codesPlaceholder: '$4', operand: '"status"' };

describe('toSortExpression', () => {
  it('is the operand itself without an order', () => {
    expect(toSortExpression({ ...BASE, order: undefined })).toBe('"status"');
  });

  it('names the collation as an identifier', () => {
    expect(
      toSortExpression({ ...BASE, order: { collation: 'es-x-icu' } }),
    ).toBe('"status" COLLATE "es-x-icu"');
  });

  it('refuses a collation that is no name', () => {
    expect(() =>
      toSortExpression({ ...BASE, order: { collation: 'C" DESC, "id' } }),
    ).toThrow(/is not the name of a collation/);
  });

  it('is the place in the list, one past it for another code, and nothing for an empty value', () => {
    expect(toSortExpression({ ...BASE, order: { codes: ['new'] } })).toBe(
      'CASE WHEN "status"::text IS NULL THEN NULL ELSE COALESCE(array_position($4::text[], "status"::text), cardinality($4::text[]) + 1) END',
    );
  });
});
