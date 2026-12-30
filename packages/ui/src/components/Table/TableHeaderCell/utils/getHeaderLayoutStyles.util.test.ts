import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_MIN_COLUMN_WIDTH } from '#ui/components/Table/Table.constants';

import { tableHeaderCellStyles } from '../TableHeaderCell.stylex';
import { getHeaderLayoutStyles } from './getHeaderLayoutStyles.util';

const PIN = {
  isFirstPinnedRight: false,
  isLastPinnedLeft: false,
  offset: 0,
  side: 'left',
} as const;

describe('getHeaderLayoutStyles', () => {
  it('adds nothing for a plain virtual column', () => {
    expect(
      getHeaderLayoutStyles({ column: {}, layout: 'virtual' }),
    ).toStrictEqual([undefined]);
  });

  it('aligns the cell as the column says', () => {
    expect(
      (['start', 'center', 'end'] as const).map((align) =>
        getHeaderLayoutStyles({ column: { align }, layout: 'virtual' }),
      ),
    ).toStrictEqual([
      [undefined, tableHeaderCellStyles.alignStart],
      [undefined, tableHeaderCellStyles.alignCenter],
      [undefined, tableHeaderCellStyles.alignEnd],
    ]);
  });

  it('grows a virtual fill column only while it is unsized and unpinned', () => {
    const fill = { width: 'fill' } as const;

    expect(getHeaderLayoutStyles({ column: fill, layout: 'virtual' })[0]).toBe(
      tableHeaderCellStyles.fill,
    );
    expect(
      getHeaderLayoutStyles({
        column: fill,
        layout: 'virtual',
        sizedWidth: 90,
      })[0],
    ).toBeUndefined();
    expect(
      getHeaderLayoutStyles({
        column: fill,

        layout: 'virtual',
        pinInfo: PIN,
      })[0],
    ).toBeUndefined();
  });

  it('gives a static header the static cell layout', () => {
    expect(
      getHeaderLayoutStyles({
        column: { width: 'fill' },

        layout: 'static',
      })[0],
    ).toStrictEqual(
      tableHeaderCellStyles.staticLayout({
        maxWidth: undefined,
        minWidth: DEFAULT_MIN_COLUMN_WIDTH,
        width: '100%',
      }),
    );
  });

  it('gives a resized static header its stored width over the declared one', () => {
    expect(
      getHeaderLayoutStyles({
        column: { width: 'fill' },
        layout: 'static',
        sizedWidth: 180,
      })[0],
    ).toStrictEqual(
      tableHeaderCellStyles.staticLayout({
        maxWidth: undefined,
        minWidth: DEFAULT_MIN_COLUMN_WIDTH,
        width: 180,
      }),
    );
  });
});
