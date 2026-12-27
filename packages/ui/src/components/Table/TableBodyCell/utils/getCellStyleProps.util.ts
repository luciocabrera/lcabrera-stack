import * as stylex from '@stylexjs/stylex';

import type {
  TableColumnAlign,
  TableColumnDataType,
} from '#ui/components/Table/Table.types';
import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import type { TableBodyCellProps } from '../TableBodyCell.types';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { resolveCellCardStyles } from './resolveCellCardStyles.util';
import { resolveCellDataTypeAlignStyles } from './resolveCellDataTypeAlignStyles.util';
import { resolveCellLayoutStyles } from './resolveCellLayoutStyles.util';
import { resolveCellNumericStyles } from './resolveCellNumericStyles.util';
import { resolveCellPinStyles } from './resolveCellPinStyles.util';

type GetCellStylePropsArgs = Pick<
  TableBodyCellProps<Record<string, unknown>>,
  'customStylex' | 'minWidth' | 'pinInfo' | 'width'
> & {
  readonly align?: TableColumnAlign;
  readonly card?: TableCard;
  readonly dataType: TableColumnDataType;
  readonly isAlignedByDataType: boolean;
  readonly isFill?: boolean;
  readonly isNumeric?: boolean;
  readonly staticWidths?: TableStaticColumnWidths;
};

export const getCellStyleProps = ({
  align,
  card,
  customStylex,
  dataType,
  isAlignedByDataType,
  isFill,
  isNumeric,
  minWidth,
  pinInfo,
  staticWidths,
  width,
}: GetCellStylePropsArgs) =>
  stylex.props(
    tableBodyCellStyles.base(minWidth, width),
    ...resolveCellDataTypeAlignStyles({ align, dataType, isAlignedByDataType }),
    resolveCellNumericStyles({ dataType, isAlignedByDataType, isNumeric }),
    ...resolveCellPinStyles(pinInfo),
    ...resolveCellLayoutStyles({ align, isFill, staticWidths }),
    ...resolveCellCardStyles({ card, pinInfo, staticWidths }),
    customStylex,
  );
