import { describe, expect, it } from 'vite-plus/test';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';
import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';
import { getSignedLabelStyles } from './getSignedLabelStyles.util';

describe('getSignedLabelStyles', () => {
  it('starts the label and its sign at the start of a virtual column', () => {
    expect(
      getSignedLabelStyles({ column: {}, layout: 'virtual' }),
    ).toStrictEqual([
      tableHeaderLabelStyles.frame,
      tableHeaderCellStyles.alignStart,
    ]);
  });

  it('moves the label and its sign to where the column is aligned', () => {
    expect(
      (['center', 'end'] as const).map((align) =>
        getSignedLabelStyles({ column: { align }, layout: 'virtual' }).at(-1),
      ),
    ).toStrictEqual([
      tableHeaderCellStyles.alignCenter,
      tableHeaderCellStyles.alignEnd,
    ]);
  });

  it('keeps a static label from widening its column unless the column asks for it', () => {
    expect(
      [{}, { shouldFitLabel: false }, { shouldFitLabel: true }].map((column) =>
        getSignedLabelStyles({
          column,
          layout: 'static',
        }).includes(tableHeaderCellStyles.staticLabel),
      ),
    ).toStrictEqual([true, true, false]);
  });
});
