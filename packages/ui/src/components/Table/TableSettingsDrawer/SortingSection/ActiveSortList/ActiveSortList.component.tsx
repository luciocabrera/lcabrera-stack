import * as stylex from '@stylexjs/stylex';

import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { InfoBox } from '#ui/components/InfoBox';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import { resolveAggregateColumnLabel } from '#ui/components/Table/utils/resolveAggregateColumnLabel.util';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SortItem } from '../SortingSection.types';
import type { ActiveSortListProps } from './ActiveSortList.types';

import { useSetColumnsSortings } from '../../TableDrawerContext/actions';
import { useGetColumnsSorting } from '../../TableDrawerContext/selectors';
import { useGroupedSortScope } from '../hooks';
import { SortingSectionToolbar } from '../SortingSectionToolbar';
import { styles } from './ActiveSortList.stylex';
import { SortItemContent } from './SortItemContent';

export const ActiveSortList = ({ isBusy = false }: ActiveSortListProps) => {
  const translations = useTranslations();
  const columns = useGetColumns();
  const sorting = useGetColumnsSorting();
  const onSortChange = useSetColumnsSortings();
  const isInSortScope = useGroupedSortScope();

  const sortableColumns = columns.filter(
    (col) => resolveColumnCapabilities(col).isSortable,
  );

  const toSortItem = (sort: (typeof sorting)[number]): SortItem => ({
    columnKey: sort.columnKey,
    direction: sort.direction,
    label:
      sortableColumns.find((col) => String(col.key) === sort.columnKey)
        ?.label ??
      resolveAggregateColumnLabel({
        columnKey: sort.columnKey,
        columns,
        translations,
      }) ??
      sort.columnKey,
  });

  const isMeasure = (columnKey: string) =>
    resolveAggregateColumnLabel({ columnKey, columns, translations }) !==
    undefined;

  const scopedSorting = sorting.filter((sort) => isInSortScope(sort.columnKey));
  const unscopedSorting = sorting.filter(
    (sort) => !isInSortScope(sort.columnKey),
  );

  const sortItems: SortItem[] = [
    ...scopedSorting.filter((sort) => !isMeasure(sort.columnKey)),
    ...scopedSorting.filter((sort) => isMeasure(sort.columnKey)),
  ].map((sort) => toSortItem(sort));

  const handleRemoveSort = (columnKey: string) => {
    onSortChange(sorting.filter((s) => s.columnKey !== columnKey));
  };

  const handleToggleDirection = (columnKey: string) => {
    onSortChange(
      sorting.map((s) =>
        s.columnKey === columnKey
          ? { ...s, direction: s.direction === 'asc' ? 'desc' : 'asc' }
          : s,
      ),
    );
  };

  const handleReorder = (reorderedItems: DraggableItem[]) => {
    const newSorting = reorderedItems.map((item) => {
      const existingSort = sorting.find((s) => s.columnKey === item.id);
      return {
        columnKey: item.id,
        direction: existingSort?.direction ?? 'asc',
      };
    });
    onSortChange([...newSorting, ...unscopedSorting]);
  };

  const draggableItems: DraggableItem[] = sortItems.map((item) => ({
    content: (
      <SortItemContent
        isBusy={isBusy}
        item={item}
        onRemove={handleRemoveSort}
        onToggleDirection={handleToggleDirection}
      />
    ),
    groupId: isMeasure(item.columnKey) ? 'measure' : 'column',
    id: item.columnKey,
    label: item.label,
  }));

  return (
    <SidePanelSection>
      <SidePanelSectionHeader
        title={translations.tableSettings.sortOrder(sortItems.length)}
        toolbar={<SortingSectionToolbar isBusy={isBusy} variant='toolbar' />}
      />
      {sortItems.length === 0 ? (
        <InfoBox>{translations.tableSettings.sortingEmpty}</InfoBox>
      ) : (
        <div {...stylex.props(styles.sortList)}>
          <DraggableList
            isBusy={isBusy}
            items={draggableItems}
            onOrderChange={handleReorder}
          />
        </div>
      )}
    </SidePanelSection>
  );
};
