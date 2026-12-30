import { describe, expect, it } from 'vite-plus/test';

import { toCostGroup } from './toCostGroup.util';

const amounts = { count: 2, deposit: '40', paidCents: '1250' };

describe('toCostGroup', () => {
  it('names the workshop its amounts belong to', () => {
    expect(
      toCostGroup({ ...amounts, workshop: 'Harbour' }).tableGroup,
    ).toMatchObject({
      isSubtotal: false,
      path: [{ columnKey: 'workshop', label: 'Harbour', value: 'Harbour' }],
    });
  });

  it('names the state under the workshop', () => {
    expect(
      toCostGroup({ ...amounts, state: 'Open', workshop: 'Harbour' }).tableGroup
        .path,
    ).toStrictEqual([
      { columnKey: 'workshop', label: 'Harbour', value: 'Harbour' },
      { columnKey: 'state', label: 'Open', value: 'Open' },
    ]);
  });

  it('makes a workshop over its states a subtotal when told so', () => {
    expect(
      toCostGroup({ ...amounts, isSubtotal: true, workshop: 'Harbour' })
        .tableGroup.isSubtotal,
    ).toBe(true);
  });

  it('makes the row without a workshop the grand total', () => {
    expect(toCostGroup(amounts).tableGroup).toStrictEqual({
      aggregates: [
        { columnKey: 'paidCents', fn: 'sum', value: '1250' },
        { columnKey: 'paidCents', fn: 'count', value: 2 },
        { columnKey: 'deposit', fn: 'sum', value: '40' },
      ],
      count: 2,
      isSubtotal: true,
      path: [],
    });
  });
});
