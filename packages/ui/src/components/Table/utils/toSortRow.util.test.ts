import { describe, expect, it } from 'vite-plus/test';

import { toSortRow } from './toSortRow.util';

const row = { code: 'b', total: 2 };

describe('toSortRow', () => {
  it('puts the sort value of a column under its key', () => {
    expect(
      toSortRow({
        columns: [
          { key: 'code', sortValue: ({ code }) => `word for ${code}` },
          { key: 'total' },
        ],
        row,
      }),
    ).toStrictEqual({ code: 'word for b', total: 2 });
  });

  it('gives the function the row as it was, whatever other columns answer', () => {
    expect(
      toSortRow({
        columns: [
          { key: 'code', sortValue: ({ total }) => total },
          { key: 'total', sortValue: ({ code }) => code },
        ],
        row,
      }),
    ).toStrictEqual({ code: 2, total: 'b' });
  });

  it('answers the row itself when no column has a sort value', () => {
    expect(toSortRow({ columns: [{ key: 'code' }], row })).toBe(row);
  });

  it('leaves the row untouched', () => {
    toSortRow({ columns: [{ key: 'code', sortValue: () => 'z' }], row });

    expect(row).toStrictEqual({ code: 'b', total: 2 });
  });
});
