import { describe, expectTypeOf, it } from 'vite-plus/test';

import type { RowValues } from './db.types.ts';
import type { InsertQueryDescriptor } from './query-builder/query-builder.types.ts';

type OrderRow = {
  readonly id: number;
  readonly label?: string;
  readonly note: null | string;
  readonly shipped_at: Date | null;
  readonly status: 'draft' | 'sent';
};

type OrderValues = RowValues<OrderRow>;

describe('RowValues', () => {
  it('makes a nullable column optional, with undefined in place of null', () => {
    expectTypeOf<OrderValues>().toEqualTypeOf<{
      readonly id: number;
      readonly label?: string;
      readonly note?: string | undefined;
      readonly shipped_at?: Date | undefined;
      readonly status: 'draft' | 'sent';
    }>();
  });

  it('refuses null, and a row without its non-null columns', () => {
    expectTypeOf<OrderRow>().not.toExtend<OrderValues>();
    expectTypeOf<{ readonly id: number }>().not.toExtend<OrderValues>();
    expectTypeOf<{
      readonly id: number;
      readonly status: 'draft';
    }>().toExtend<OrderValues>();
  });

  it('keeps refusing an undefined non-null column among the picked ones of an update', () => {
    type Patch = RowValues<Pick<OrderRow, 'note' | 'status'>>;

    expectTypeOf<{
      readonly note: undefined;
      readonly status: 'sent';
    }>().toExtend<Patch>();
    expectTypeOf<{ readonly status: undefined }>().not.toExtend<Patch>();
  });

  it('is accepted as the values of a write', () => {
    expectTypeOf<OrderValues>().toExtend<InsertQueryDescriptor['values']>();
  });
});
