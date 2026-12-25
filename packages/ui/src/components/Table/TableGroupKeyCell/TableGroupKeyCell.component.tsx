import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableGroupKeyCellProps } from './TableGroupKeyCell.types';

import { TableGroupKeyCellView } from './TableGroupKeyCellView/TableGroupKeyCellView.component';
import { TableGroupKeyDrawnCell } from './TableGroupKeyDrawnCell/TableGroupKeyDrawnCell.component';
import { resolveGroupKeyCellText } from './utils/resolveGroupKeyCellText.util';

export const TableGroupKeyCell = ({
  drawing,
  period,
  ...cell
}: TableGroupKeyCellProps) => {
  const translations = useTranslations();
  const resolved = resolveGroupKeyCellText({
    columnKey: cell.columnKey,
    groupingKeys: cell.groupingKeys,
    period,
    summary: cell.summary,
    translations: translations.grouping,
  });

  if (resolved === undefined) return;

  if (drawing !== undefined)
    return <TableGroupKeyDrawnCell {...cell} {...resolved} drawing={drawing} />;

  return (
    <TableGroupKeyCellView {...cell} {...resolved} content={resolved.text} />
  );
};
