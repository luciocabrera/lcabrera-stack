import { describe, expect, it } from 'vite-plus/test';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';
import { getPlainLabelStyles } from './getPlainLabelStyles.util';

const { content, contentAlignCenter, contentAlignEnd, staticLabel } =
  tableHeaderCellStyles;

describe('getPlainLabelStyles', () => {
  it('aligns the label as the column says', () => {
    expect(
      ([undefined, 'start', 'center', 'end'] as const).map((align) =>
        getPlainLabelStyles({ column: { align }, layout: 'virtual' }),
      ),
    ).toStrictEqual([
      [content, undefined],
      [content, undefined],
      [content, contentAlignCenter],
      [content, contentAlignEnd],
    ]);
  });

  it('keeps a static label out of the column width, unless the column asks to fit it', () => {
    expect(
      ([{}, { align: 'end' }, { shouldFitLabel: true }] as const).map(
        (column) =>
          getPlainLabelStyles({
            column,
            layout: 'static',
          }),
      ),
    ).toStrictEqual([
      [content, undefined, staticLabel],
      [content, contentAlignEnd, staticLabel],
      [content, undefined],
    ]);
  });
});
