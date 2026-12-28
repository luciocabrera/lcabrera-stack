import { describe, expect, it } from 'vite-plus/test';

import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { tableBodyCellCardStyles as cardStyles } from '../TableBodyCellCard.stylex';
import { resolveCellPlaceStyles } from './resolveCellPlaceStyles.util';

const cardIn = (slot: TableCard['slot']): TableCard => ({
  isLead: false,
  label: 'Field',
  slot,
});

const lineAt = (index: number) =>
  ({ content: 'Price', index, isLast: true, kind: 'line' }) as const;

const resolve = (args: Parameters<typeof resolveCellPlaceStyles>[0]) =>
  resolveCellPlaceStyles(args).filter(Boolean);

describe('resolveCellPlaceStyles', () => {
  it('adds nothing in a table without lines', () => {
    expect(resolveCellPlaceStyles({ card: cardIn('full') })).toStrictEqual([]);
  });

  it('draws the line under a row only below its last line', () => {
    expect(resolve({ place: { ...lineAt(0), isLast: false } })).toStrictEqual([
      tableBodyCellStyles.innerLine,
    ]);
    expect(resolve({ place: lineAt(0) })).toStrictEqual([]);
  });

  it.each([
    { order: 20, slot: 'hidden' },
    { order: 21, slot: 'lineTitle' },
    { order: 22, slot: 'field' },
    { order: 23, slot: 'full' },
  ] as const)('places the $slot of the second line at $order', (expected) => {
    const { order, slot } = expected;

    expect(resolve({ card: cardIn(slot), place: lineAt(1) })).toStrictEqual([
      cardStyles.order(order),
    ]);
  });

  it('places a full value of the row after its last line and leaves the rest', () => {
    const place = { kind: 'spanning', rowSpan: 2 } as const;

    expect(resolve({ card: cardIn('full'), place })).toStrictEqual([
      cardStyles.order(30),
    ]);
    expect(resolve({ card: cardIn('field'), place })).toStrictEqual([]);
    expect(resolve({ place })).toStrictEqual([]);
  });
});
