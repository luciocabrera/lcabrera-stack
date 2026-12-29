import * as stylex from '@stylexjs/stylex';

import type {
  TableColumnAlign,
  TableColumnDataType,
} from '#ui/components/Table/Table.types';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import type { TableBodyCellProps } from '../TableBodyCell.types';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { resolveCellCardStyles } from './resolveCellCardStyles.util';
import { resolveCellDataTypeAlignStyles } from './resolveCellDataTypeAlignStyles.util';
import { resolveCellLayoutStyles } from './resolveCellLayoutStyles.util';
import { resolveCellNumericStyles } from './resolveCellNumericStyles.util';
import { resolveCellPinStyles } from './resolveCellPinStyles.util';
import { resolveCellPlaceStyles } from './resolveCellPlaceStyles.util';
import { resolveCellSignRoomStyles } from './resolveCellSignRoomStyles.util';
import { resolveCellTopStyles } from './resolveCellTopStyles.util';

type GetCellStylePropsArgs = Pick<
  TableBodyCellProps<Record<string, unknown>>,
  'customStylex' | 'minWidth' | 'pinInfo' | 'width'
> & {
  readonly align?: TableColumnAlign;
  readonly card?: TableCard;
  readonly dataType: TableColumnDataType;
  readonly hasSignRoom?: boolean;
  readonly isAlignedByDataType: boolean;
  readonly isFill?: boolean;
  readonly isNumeric?: boolean;
  readonly isTextContent?: boolean;
  readonly place?: TableCellPlace;
  readonly staticWidths?: TableStaticColumnWidths;
  readonly topRowHeight?: number;
};

export const getCellStyleProps = ({
  align,
  card,
  customStylex,
  dataType,
  hasSignRoom,
  isAlignedByDataType,
  isFill,
  isNumeric,
  isTextContent,
  minWidth,
  pinInfo,
  place,
  staticWidths,
  topRowHeight,
  width,
}: GetCellStylePropsArgs) =>
  stylex.props(
    tableBodyCellStyles.base(minWidth, width),
    ...resolveCellDataTypeAlignStyles({ align, dataType, isAlignedByDataType }),
    resolveCellNumericStyles({ dataType, isAlignedByDataType, isNumeric }),
    ...resolveCellPinStyles(pinInfo),
    ...resolveCellLayoutStyles({ align, isFill, staticWidths }),
    ...resolveCellTopStyles({ isTextContent, topRowHeight }),
    ...resolveCellCardStyles({ card, pinInfo, staticWidths }),
    ...resolveCellPlaceStyles({ card, place }),
    ...resolveCellSignRoomStyles({
      align,
      dataType,
      hasSignRoom,
      isAlignedByDataType,
      isCard: card !== undefined,
    }),
    customStylex,
  );
