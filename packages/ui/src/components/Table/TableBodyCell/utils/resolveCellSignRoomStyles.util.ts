import type {
  TableColumnAlign,
  TableColumnDataType,
} from '#ui/components/Table/Table.types';

import { SORT_SIGN_ROOM } from '#ui/components/Table/utils/sortSign.constants';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { tableBodyCellCardStyles } from '../TableBodyCellCard.stylex';
import { CENTERED_DATA_TYPES } from './resolveCellDataTypeAlignStyles.util';
import { NUMERIC_DATA_TYPES } from './resolveCellNumericStyles.util';

type ResolveAlignArgs = {
  readonly align?: TableColumnAlign;
  readonly dataType: TableColumnDataType;
  readonly isAlignedByDataType: boolean;
};

type ResolveCellSignRoomStylesArgs = ResolveAlignArgs & {
  readonly hasSignRoom?: boolean;
  readonly isCard: boolean;
};

const SIGN_ROOM = {
  center: { end: SORT_SIGN_ROOM / 2, start: SORT_SIGN_ROOM / 2 },
  end: { end: 0, start: SORT_SIGN_ROOM },
  start: { end: SORT_SIGN_ROOM, start: 0 },
} as const;

const resolveAlign = ({
  align,
  dataType,
  isAlignedByDataType,
}: ResolveAlignArgs): TableColumnAlign => {
  if (align !== undefined) return align;
  if (isAlignedByDataType && NUMERIC_DATA_TYPES.has(dataType)) return 'end';

  return isAlignedByDataType && CENTERED_DATA_TYPES.has(dataType)
    ? 'center'
    : 'start';
};

export const resolveCellSignRoomStyles = ({
  hasSignRoom = false,
  isCard,
  ...alignArgs
}: ResolveCellSignRoomStylesArgs) => {
  if (!hasSignRoom) return [];

  const styles = isCard ? tableBodyCellCardStyles : tableBodyCellStyles;

  const { end, start } = SIGN_ROOM[resolveAlign(alignArgs)];

  return [styles.signRoom(start, end)];
};
