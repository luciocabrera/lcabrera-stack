import { describe, expect, it } from 'vite-plus/test';

import { resolveSortEntries } from './resolve-sort-entries.util.ts';

describe('resolveSortEntries', () => {
  it('binds one value per list of codes, and none for the other columns', () => {
    const { entries, values } = resolveSortEntries({
      sort: [
        { column: 'name', direction: 'asc', order: { collation: 'C' } },
        { column: 'status', direction: 'desc', order: { codes: ['b', 'a'] } },
        { column: 'kind', direction: 'asc', order: { codes: ['x'] } },
        { column: 'id', direction: 'asc' },
      ],
      startParamIndex: 3,
    });

    expect(values).toStrictEqual([['b', 'a'], ['x']]);
    expect(entries.map(({ direction }) => direction)).toStrictEqual([
      'asc',
      'desc',
      'asc',
      'asc',
    ]);
    expect(entries[1]?.columnSql).toContain('array_position($3::text[]');
    expect(entries[2]?.columnSql).toContain('array_position($4::text[]');
  });

  it('applies a list of codes to a compared value too, and leaves the others alone', () => {
    const { entries } = resolveSortEntries({
      sort: [
        { column: 'status', direction: 'asc', order: { codes: ['a'] } },
        { column: 'name', direction: 'asc', order: { collation: 'C' } },
        { column: 'id', direction: 'asc' },
      ],
      startParamIndex: 9,
    });

    expect(entries.map(({ toValueSql }) => toValueSql('$1'))).toStrictEqual([
      'CASE WHEN $1::text IS NULL THEN NULL ELSE COALESCE(array_position($9::text[], $1::text), cardinality($9::text[]) + 1) END',
      '$1',
      '$1',
    ]);
  });

  it('refuses a column outside the allowed ones', () => {
    expect(() =>
      resolveSortEntries({
        allowedColumns: ['id'],
        sort: [{ column: 'status', direction: 'asc', order: { codes: [] } }],
        startParamIndex: 1,
      }),
    ).toThrow(/not in the allowed list/);
  });
});
