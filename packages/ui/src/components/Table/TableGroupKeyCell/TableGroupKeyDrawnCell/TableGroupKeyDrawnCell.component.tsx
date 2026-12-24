import { useGetTableGroupingPeriods } from '#ui/components/Table/contexts/TableConfig/grouping/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableGroupKeyDrawnCellProps } from './TableGroupKeyDrawnCell.types';

import { TableGroupKeyCellView } from '../TableGroupKeyCellView/TableGroupKeyCellView.component';
import { TableGroupKeyDrawnContent } from '../TableGroupKeyDrawnContent/TableGroupKeyDrawnContent.component';
import { resolveGroupKeyCellContent } from '../utils/resolveGroupKeyCellContent.util';

export const TableGroupKeyDrawnCell = ({
  renderedKey,
  text,
  ...cell
}: TableGroupKeyDrawnCellProps) => {
  const periods = useGetTableGroupingPeriods();
  const translations = useTranslations();
  const { text: readable, wording } = resolveGroupKeyCellContent({
    isBucketed: Object.hasOwn(periods, cell.columnKey),
    isSubtotalLevel: cell.isInnermost && cell.summary.isSubtotal,
    renderedKey,
    subtotal: translations.grouping.subtotal,
    text,
  });

  return (
    <TableGroupKeyCellView
      {...cell}
      content={
        wording === undefined ? (
          readable
        ) : (
          <TableGroupKeyDrawnContent {...wording} renderedKey={renderedKey} />
        )
      }
      text={readable}
    />
  );
};
