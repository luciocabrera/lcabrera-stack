import type { PinnedColumnInfo } from '#ui/components/Table/Table.types';

import { toPinnedRightInset } from '#ui/components/Table/utils/toPinnedRightInset.util';

import { tableHeaderCellStyles } from '../TableHeaderCell.stylex';

export const getPinnedStyle = (pinInfo?: PinnedColumnInfo) => {
  if (pinInfo?.side === 'left')
    return tableHeaderCellStyles.pinnedLeft(pinInfo.offset);
  if (pinInfo?.side === 'right')
    return tableHeaderCellStyles.pinnedRight(
      toPinnedRightInset(pinInfo.offset),
    );
};
