import { describe, expect, it } from 'vite-plus/test';

import type { ColumnSizingState } from '../Table.types';

import { hasHeldColumns } from './hasHeldColumns.util';

type Row = { readonly day: string; readonly name: string };

const columns = [{ key: 'name' }, { key: 'day' }] as const;

describe('hasHeldColumns', () => {
  it.each([
    { columnSizing: { day: 80, name: 120 }, isHeld: true },
    { columnSizing: { name: 120 }, isHeld: false },
    { columnSizing: {}, isHeld: false },
  ])('is $isHeld for the widths $columnSizing', ({ columnSizing, isHeld }) => {
    expect(
      hasHeldColumns<Row>({
        columns,
        columnSizing: columnSizing as ColumnSizingState<Row>,
      }),
    ).toBe(isHeld);
  });

  it('is false for a table without columns', () => {
    expect(
      hasHeldColumns<Row>({
        columns: [],
        columnSizing: { day: 80, name: 1 } as ColumnSizingState<Row>,
      }),
    ).toBe(false);
  });
});
