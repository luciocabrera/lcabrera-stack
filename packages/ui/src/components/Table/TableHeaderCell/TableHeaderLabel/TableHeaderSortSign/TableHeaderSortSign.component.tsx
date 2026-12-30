import * as stylex from '@stylexjs/stylex';

import {
  SORT_SIGN_GAP,
  SORT_SIGN_SIZE,
} from '#ui/components/Table/utils/sortSign.constants';

import type { TableHeaderSortSignProps } from './TableHeaderSortSign.types';

import {
  NARROW_SORT_SIGN_VIEW_BOXES,
  SORT_SIGN_ICONS,
} from '../TableHeaderLabel.constants';
import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';

export const TableHeaderSortSign = ({
  place,
  sortDirection,
}: TableHeaderSortSignProps) => {
  const SortSignIcon = SORT_SIGN_ICONS[sortDirection ?? 'none'];

  if (place === undefined || sortDirection === undefined)
    return (
      <SortSignIcon
        data-testid='table-header-sort-sign'
        size={SORT_SIGN_SIZE}
        {...stylex.props(tableHeaderLabelStyles.sign(SORT_SIGN_GAP))}
      />
    );

  return (
    <span
      aria-hidden='true'
      data-testid='table-header-sort-sign'
      {...stylex.props(
        tableHeaderLabelStyles.sign(SORT_SIGN_GAP),
        tableHeaderLabelStyles.numberedSign(SORT_SIGN_SIZE),
        place > 9 && tableHeaderLabelStyles.stackedSign,
      )}
    >
      <SortSignIcon
        preserveAspectRatio='none'
        viewBox={NARROW_SORT_SIGN_VIEW_BOXES[sortDirection]}
        {...stylex.props(tableHeaderLabelStyles.narrowTriangle)}
      />
      <span
        data-testid='table-header-sort-place'
        {...stylex.props(tableHeaderLabelStyles.place)}
      >
        <span {...stylex.props(tableHeaderLabelStyles.digits)}>{place}</span>
      </span>
    </span>
  );
};
