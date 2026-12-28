import { describe, expect, it } from 'vite-plus/test';

import { tableBodyCellStyles as styles } from '../TableBodyCell.stylex';
import { resolveCellTopStyles } from './resolveCellTopStyles.util';

describe('resolveCellTopStyles', () => {
  it('adds nothing to a cell in the middle of its row', () => {
    expect(resolveCellTopStyles({ isTextContent: true })).toStrictEqual([]);
  });

  it('gives a text the space of a row of that height, and other content a small one', () => {
    expect(
      resolveCellTopStyles({ isTextContent: true, topRowHeight: 40 }),
    ).toStrictEqual([styles.topText(40)]);
    expect(resolveCellTopStyles({ topRowHeight: 40 })).toStrictEqual([
      styles.topContent,
    ]);
  });
});
