import { describe, expect, it } from 'vite-plus/test';

import { styles } from '../../Navbar.stylex';
import { groupStyles } from '../NavbarGroup.stylex';
import { getGroupListStyle } from './getGroupListStyle.util';

const COLUMN = [styles.navbar, styles.navbarVertical];

describe('getGroupListStyle', () => {
  it('draws no box of its own in a horizontal Navbar', () => {
    expect(
      getGroupListStyle({
        isCompact: true,
        isFolded: false,
        orientation: 'horizontal',
      }),
    ).toEqual([groupStyles.inlineBox]);
  });

  it.each([
    { expected: [false, false], isCompact: false, isFolded: false },
    {
      expected: [styles.navbarCompact, false],
      isCompact: true,
      isFolded: false,
    },
    {
      expected: [false, groupStyles.listFolded],
      isCompact: false,
      isFolded: true,
    },
  ])(
    'stacks a vertical list with isCompact $isCompact and isFolded $isFolded',
    ({ expected, isCompact, isFolded }) => {
      expect(
        getGroupListStyle({ isCompact, isFolded, orientation: 'vertical' }),
      ).toEqual([...COLUMN, ...expected]);
    },
  );
});
