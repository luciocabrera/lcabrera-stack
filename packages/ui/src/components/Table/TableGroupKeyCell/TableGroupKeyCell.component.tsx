import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableGroupKeyCellProps } from './TableGroupKeyCell.types';

import { TableGroupKeyCellView } from './TableGroupKeyCellView/TableGroupKeyCellView.component';
import { TableGroupKeyDrawnCell } from './TableGroupKeyDrawnCell/TableGroupKeyDrawnCell.component';
import { resolveGroupKeyCellText } from './utils/resolveGroupKeyCellText.util';

export const TableGroupKeyCell = ({
  renderedKey,
  ...cell
}: TableGroupKeyCellProps) => {
  const translations = useTranslations();
  const resolved = resolveGroupKeyCellText({
    columnKey: cell.columnKey,
    groupingKeys: cell.groupingKeys,
    summary: cell.summary,
    translations: translations.grouping,
  });

  if (resolved === undefined) return;

  if (renderedKey !== undefined)
    return (
      <TableGroupKeyDrawnCell
        {...cell}
        {...resolved}
        renderedKey={renderedKey}
      />
    );

  return (
    <TableGroupKeyCellView {...cell} {...resolved} content={resolved.text} />
  );
};
