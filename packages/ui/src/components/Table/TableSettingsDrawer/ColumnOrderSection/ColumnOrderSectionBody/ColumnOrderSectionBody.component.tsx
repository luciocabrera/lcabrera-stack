import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook';
import {
  useGetColumnOrder,
  useGetColumnPinning,
  useGetGroupingKeys,
} from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/selectors';
import { resolveDeclaredGroupingKeys } from '#ui/components/Table/utils/resolveDeclaredGroupingKeys.util';
import { withLocalizedLabel } from '#ui/components/Table/utils/withLocalizedLabel.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ColumnOrderSectionBodyProps } from './ColumnOrderSectionBody.types';

import { useReorderColumns } from '../ColumnOrderSectionContext/actions';
import { useGetRenderedColumnKeys } from '../hooks';
import {
  buildAllOrderedColumns,
  createDraggableItems,
  filterSettingsColumns,
  hoistRenderedColumns,
} from '../utils';
import { ColumnOrderItemContent } from './ColumnOrderItemContent/ColumnOrderItemContent.component';

export const ColumnOrderSectionBody = ({
  isBusy = false,
}: ColumnOrderSectionBodyProps) => {
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const columns = useGetColumns();
  const columnsOrder = useGetColumnOrder();
  const columnPinning = useGetColumnPinning();
  const groupingKeys = useGetGroupingKeys();
  const renderedColumnKeys = useGetRenderedColumnKeys();
  const reorderColumns = useReorderColumns();

  const declaredGroupingKeys = resolveDeclaredGroupingKeys({
    columns,
    groupingKeys,
  });
  const settingsColumns = filterSettingsColumns(columns).map((column) =>
    withLocalizedLabel({ column, locale, translations }),
  );
  const allOrderedColumns = hoistRenderedColumns({
    columns: buildAllOrderedColumns({ columns: settingsColumns, columnsOrder }),
    declaredGroupingKeys,
    renderedColumnKeys,
  });

  const draggableItems: readonly DraggableItem[] = createDraggableItems({
    allOrderedColumns,
    columnPinning,
    declaredGroupingKeys,
    renderedColumnKeys: new Set(renderedColumnKeys),
    renderItemContent: (itemContentProps) => (
      <ColumnOrderItemContent {...itemContentProps} isBusy={isBusy} />
    ),
  });

  return (
    <DraggableList
      isBusy={isBusy}
      items={draggableItems}
      onOrderChange={reorderColumns}
    />
  );
};
