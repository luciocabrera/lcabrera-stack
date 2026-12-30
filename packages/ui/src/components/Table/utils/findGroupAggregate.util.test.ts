import { describe, expect, it } from 'vite-plus/test';

import type { TableGroupRowSummary } from '../Table.types';

import { findGroupAggregate } from './findGroupAggregate.util';

const bySum = { columnKey: 'paid', fn: 'sum', value: '7' } as const;
const byAlias = {
  alias: 'paid_2026',
  columnKey: 'paid',
  fn: 'avg',
  value: '3',
} as const;

const summary: TableGroupRowSummary = {
  aggregates: [bySum, byAlias],
  count: 2,
  isSubtotal: false,
  path: [],
};

describe('findGroupAggregate', () => {
  it('finds a measure by its token', () => {
    expect(findGroupAggregate({ columnKey: 'paid:sum', summary })).toBe(bySum);
  });

  it('finds a measure of a column axis by its alias', () => {
    expect(findGroupAggregate({ columnKey: 'paid_2026', summary })).toBe(
      byAlias,
    );
  });

  it('finds nothing for a column that is not a measure', () => {
    expect(findGroupAggregate({ columnKey: 'paid', summary })).toBeUndefined();
  });
});
