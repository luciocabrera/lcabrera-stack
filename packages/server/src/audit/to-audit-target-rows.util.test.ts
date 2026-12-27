import { describe, expect, it } from 'vite-plus/test';

import { toAuditTargetRows } from './to-audit-target-rows.util.ts';

describe('toAuditTargetRows', () => {
  it('writes each kind of target as a row', () => {
    expect(
      JSON.parse(
        toAuditTargetRows([
          { table: 'orders' },
          { rowKey: { id: 1 }, table: 'orders' },
          { parent: { column: 'order_id', value: 2 }, table: 'lines' },
        ]),
      ),
    ).toEqual([
      { table_name: 'orders' },
      { row_key: { id: 1 }, table_name: 'orders' },
      { parent_column: 'order_id', parent_value: 2, table_name: 'lines' },
    ]);
  });

  it('refuses a target with a parent and a key', () => {
    expect(() =>
      toAuditTargetRows([
        {
          parent: { column: 'order_id', value: 2 },
          rowKey: { id: 1 },
          table: 'lines',
        },
      ]),
    ).toThrow(new RangeError('A target takes parent or rowKey, not both.'));
  });
});
