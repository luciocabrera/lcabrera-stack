import { describe, expect, it } from 'vite-plus/test';

import type { PinnedColumnInfo } from '#ui/components/Table/Table.types';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { toPinnedRightInset } from '#ui/components/Table/utils/toPinnedRightInset.util';

import { tableBodyCellCardStyles as styles } from '../TableBodyCellCard.stylex';
import { resolveCellCardStyles } from './resolveCellCardStyles.util';

const WIDTHS = { maxWidth: 200, minWidth: 80, width: 120 };

const PIN: PinnedColumnInfo = {
  isFirstPinnedRight: false,
  isLastPinnedLeft: false,
  offset: 40,
  side: 'left',
};

const cardIn = (slot: TableCard['slot']): TableCard => ({
  isLead: false,
  label: 'Name',
  slot,
});

const resolve = (args: Parameters<typeof resolveCellCardStyles>[0]) =>
  resolveCellCardStyles({ staticWidths: WIDTHS, ...args }).filter(Boolean);

describe('resolveCellCardStyles', () => {
  it('adds nothing without a card or without static widths', () => {
    expect(resolveCellCardStyles({ staticWidths: WIDTHS })).toStrictEqual([]);
    expect(resolveCellCardStyles({ card: cardIn('field') })).toStrictEqual([]);
  });

  it.each(['field', 'full', 'hidden'] as const)(
    'gives a %s its place and no part of the first line',
    (slot) => {
      expect(resolve({ card: cardIn(slot) })).toStrictEqual([
        styles.cell(WIDTHS),
        styles[slot],
      ]);
    },
  );

  it.each(['aside', 'title'] as const)(
    'gives a %s its place on the first line',
    (slot) => {
      expect(resolve({ card: cardIn(slot) })).toStrictEqual([
        styles.cell(WIDTHS),
        styles[slot],
        styles.line,
      ]);
    },
  );

  it('keeps the least width of the actions', () => {
    expect(resolve({ card: cardIn('actions') })).toStrictEqual([
      styles.cell(WIDTHS),
      styles.actions,
      styles.actionsWidth(WIDTHS.minWidth),
      styles.line,
    ]);
  });

  it('puts a field that leads on the first line', () => {
    expect(
      resolve({ card: { ...cardIn('field'), isLead: true } }),
    ).toStrictEqual([
      styles.cell(WIDTHS),
      styles.field,
      styles.lead,
      styles.line,
    ]);
  });

  it.each([
    {
      expected: [styles.pinnedLeft(40)],
      name: 'left',
      pinInfo: PIN,
    },
    {
      expected: [styles.pinnedLeft(40), styles.pinnedShadowLeft],
      name: 'last left',
      pinInfo: { ...PIN, isLastPinnedLeft: true },
    },
    {
      expected: [styles.pinnedRight(toPinnedRightInset(40))],
      name: 'right',
      pinInfo: { ...PIN, side: 'right' as const },
    },
    {
      expected: [
        styles.pinnedRight(toPinnedRightInset(40)),
        styles.pinnedShadowRight,
      ],
      name: 'first right',
      pinInfo: { ...PIN, isFirstPinnedRight: true, side: 'right' as const },
    },
  ])('resets the pin of a $name column', ({ expected, pinInfo }) => {
    expect(resolve({ card: cardIn('field'), pinInfo })).toStrictEqual([
      styles.cell(WIDTHS),
      styles.pinned,
      ...expected,
      styles.field,
    ]);
  });
});
