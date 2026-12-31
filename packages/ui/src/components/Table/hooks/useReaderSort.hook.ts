import type { DataKey } from '#ui/components/Table/Table.types';

import { useRestoreStartingSort } from '#ui/components/Table/contexts/TableConfig/columns/actions/useRestoreStartingSort.hook';
import {
  useGetColumns,
  useGetPinnedColumnPartition,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { hasSameSorting } from '#ui/components/Table/utils/hasSameSorting.util';
import { withMeasureName } from '#ui/components/Table/utils/withMeasureName.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useStartingSorting } from './useStartingSorting.hook';

export const useReaderSort = () => {
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();
  const declared = useGetColumns<Record<string, unknown>>();
  const columns = [
    ...leftPinnedCols,
    ...centerCols,
    ...rightPinnedCols,
    ...declared,
  ];
  const sorting = useGetColumnsSorting<Record<string, unknown>>();
  const startingSorting = useStartingSorting();
  const isDefaultSortingActive = useMetaStore(
    (state) => state.isDefaultSortingActive === true,
  );
  const restore = useRestoreStartingSort();
  const { backToStartingSort, clearSort, notSorted, sortedBy } =
    translations.table;
  const isStartingSort =
    isDefaultSortingActive ||
    hasSameSorting({ left: startingSorting, right: sorting });

  const labelOf = (columnKey: DataKey<Record<string, unknown>>) => {
    const column = columns.find(({ key }) => key === columnKey);

    return column === undefined
      ? columnKey
      : withMeasureName({ column, locale, translations }).label;
  };
  const [startingSort] = startingSorting;
  const [sort] = sorting;

  return {
    isStartingSort,
    restore,
    restoreText:
      startingSort === undefined
        ? clearSort
        : backToStartingSort({
            column: labelOf(startingSort.columnKey),
            others: startingSorting.length - 1,
          }),
    returnsToStart: startingSort !== undefined,
    sortText:
      sort === undefined
        ? notSorted
        : sortedBy({
            column: labelOf(sort.columnKey),
            others: sorting.length - 1,
          }),
  };
};
