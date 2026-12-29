import { describe, expect, it } from 'vite-plus/test';

import { toCellLayout } from './toCellLayout.util';

describe('toCellLayout', () => {
  it('picks the layout fields out of a wider descriptor', () => {
    const staticWidths = { maxWidth: undefined, minWidth: 40, width: 120 };
    const card = { isLead: true, label: 'Name', slot: 'title' } as const;
    const place = { kind: 'spanning', rowSpan: 2 } as const;
    const descriptor = {
      align: 'end',
      card,
      columnKey: 'name',
      hasSignRoom: true,
      isFill: true,
      isNumeric: true,
      place,
      staticWidths,
      topRowHeight: 40,
    } as const;

    expect(toCellLayout(descriptor)).toStrictEqual({
      align: 'end',
      card,
      hasSignRoom: true,
      isFill: true,
      isNumeric: true,
      place,
      staticWidths,
      topRowHeight: 40,
    });
  });

  it('leaves each field unset when the descriptor sets none', () => {
    expect(toCellLayout({})).toStrictEqual({
      align: undefined,
      card: undefined,
      hasSignRoom: undefined,
      isFill: undefined,
      isNumeric: undefined,
      place: undefined,
      staticWidths: undefined,
      topRowHeight: undefined,
    });
  });
});
