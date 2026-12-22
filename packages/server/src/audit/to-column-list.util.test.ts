import { describe, expect, it } from 'vite-plus/test';

import { toColumnList } from './to-column-list.util.ts';

describe('toColumnList', () => {
  it.each([
    { columns: ['tenant_id', 'id'], expected: "'{tenant_id,id}'" },
    { columns: ['id'], expected: "'{id}'" },
    { columns: [], expected: "'{}'" },
  ])('writes $columns as a text-array literal', ({ columns, expected }) => {
    expect(toColumnList(columns)).toBe(expected);
  });

  it.each([['Id'], ["x}', '{"], ['secret,token'], ['id"'], ['']])(
    'refuses the column %j',
    (column) => {
      expect(() => toColumnList(['id', column])).toThrow(
        `Unsafe identifier: "${column}"`,
      );
    },
  );
});
