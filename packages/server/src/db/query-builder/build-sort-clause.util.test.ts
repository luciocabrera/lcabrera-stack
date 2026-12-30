import { describe, expect, it } from 'vite-plus/test';

import { buildSortClause } from './build-sort-clause.util.ts';

const BY_STATUS = [
  { column: 'status', direction: 'desc', order: { codes: ['new', 'done'] } },
  { column: 'id', direction: 'asc' },
] as const;

describe('buildSortClause', () => {
  it('is empty without a sort', () => {
    expect(buildSortClause({ startParamIndex: 5 })).toStrictEqual({
      nextParamIndex: 5,
      text: '',
      values: [],
    });
  });

  it('starts at the first parameter unless told otherwise', () => {
    const { nextParamIndex, text } = buildSortClause({ sort: BY_STATUS });

    expect(nextParamIndex).toBe(2);
    expect(text).toContain('$1::text[]');
  });

  it('binds the codes and moves the next parameter on', () => {
    expect(
      buildSortClause({ sort: BY_STATUS, startParamIndex: 3 }),
    ).toStrictEqual({
      nextParamIndex: 4,
      text: 'ORDER BY CASE WHEN "status"::text IS NULL THEN NULL ELSE COALESCE(array_position($3::text[], "status"::text), cardinality($3::text[]) + 1) END DESC, "id" ASC',
      values: [['new', 'done']],
    });
  });

  it('says where NULL stands for a column that asks', () => {
    expect(
      buildSortClause({
        sort: [
          { column: 'sent', direction: 'desc', nulls: 'last' },
          { column: 'name', direction: 'asc', nulls: 'first' },
          { column: 'id', direction: 'desc' },
        ],
      }).text,
    ).toBe(
      'ORDER BY "sent" DESC NULLS LAST, "name" ASC NULLS FIRST, "id" DESC',
    );
  });

  it('refuses an order on a distinct read, and only that', () => {
    expect(() => buildSortClause({ distinct: true, sort: BY_STATUS })).toThrow(
      /A distinct read cannot take a sort with an `order`/,
    );
    expect(
      buildSortClause({
        distinct: true,
        sort: [{ column: 'id', direction: 'asc' }],
      }).text,
    ).toBe('ORDER BY "id" ASC');
  });
});
