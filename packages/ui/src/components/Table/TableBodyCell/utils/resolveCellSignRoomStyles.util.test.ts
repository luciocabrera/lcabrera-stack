import { describe, expect, it } from 'vite-plus/test';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { tableBodyCellCardStyles } from '../TableBodyCellCard.stylex';
import { resolveCellSignRoomStyles } from './resolveCellSignRoomStyles.util';

const base = {
  dataType: 'string',
  hasSignRoom: true,
  isAlignedByDataType: true,
  isCard: false,
} as const;

describe('resolveCellSignRoomStyles', () => {
  it('adds nothing to a column without a sign', () => {
    expect(
      resolveCellSignRoomStyles({ ...base, hasSignRoom: undefined }),
    ).toStrictEqual([]);
  });

  it.each([
    { align: 'start', end: 16, start: 0 },
    { align: 'center', end: 8, start: 8 },
    { align: 'end', end: 0, start: 16 },
  ] as const)(
    'puts the room of a column aligned to its $align away from the content',
    ({ align, end, start }) => {
      expect(
        resolveCellSignRoomStyles({ ...base, align, dataType: 'number' }),
      ).toStrictEqual([tableBodyCellStyles.signRoom(start, end)]);
    },
  );

  it.each([
    { dataType: 'string', end: 16, start: 0 },
    { dataType: 'date', end: 8, start: 8 },
    { dataType: 'boolean', end: 8, start: 8 },
    { dataType: 'number', end: 0, start: 16 },
    { dataType: 'currency', end: 0, start: 16 },
  ] as const)(
    'follows the alignment a $dataType column has by its type',
    ({ dataType, end, start }) => {
      expect(resolveCellSignRoomStyles({ ...base, dataType })).toStrictEqual([
        tableBodyCellStyles.signRoom(start, end),
      ]);
    },
  );

  it('takes content that is not aligned by its type as aligned to the start', () => {
    expect(
      resolveCellSignRoomStyles({
        ...base,
        dataType: 'number',
        isAlignedByDataType: false,
      }),
    ).toStrictEqual([tableBodyCellStyles.signRoom(0, 16)]);
  });

  it('uses the style that ends in a narrow container for a card', () => {
    expect(resolveCellSignRoomStyles({ ...base, isCard: true })).toStrictEqual([
      tableBodyCellCardStyles.signRoom(0, 16),
    ]);
  });
});
