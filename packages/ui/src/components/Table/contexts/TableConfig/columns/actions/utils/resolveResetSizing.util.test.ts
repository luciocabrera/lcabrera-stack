import { describe, expect, it } from 'vite-plus/test';

import type { ColumnSizingState } from '#ui/components/Table/Table.types';

import { resolveResetSizing } from './resolveResetSizing.util';

type Row = { readonly day: string; readonly name: string };

const toSizing = (widths: Partial<Record<keyof Row, number>>) =>
  widths as ColumnSizingState<Row>;

const firstWidths = toSizing({ day: 80, name: 120 });

describe('resolveResetSizing', () => {
  it('holds nothing once every other column has its first width', () => {
    expect(
      resolveResetSizing<Row>({
        columnKey: 'name',
        columnSizing: toSizing({ day: 80.9, name: 200 }),
        firstWidths,
      }),
    ).toStrictEqual({});
  });

  it.each([79, 81, 140])(
    'gives the column its first width beside one that was resized to %s',
    (day) => {
      expect(
        resolveResetSizing<Row>({
          columnKey: 'name',
          columnSizing: toSizing({ day, name: 200 }),
          firstWidths,
        }),
      ).toStrictEqual({ day, name: 120 });
    },
  );
});
