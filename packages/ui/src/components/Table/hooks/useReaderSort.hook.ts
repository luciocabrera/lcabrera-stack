import { use } from 'react';

import { useRestoreStartingSort } from '#ui/components/Table/contexts/TableConfig/columns/actions/useRestoreStartingSort.hook';
import {
  useGetColumns,
  useGetPinnedColumnPartition,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { hasSameSorting } from '#ui/components/Table/utils/hasSameSorting.util';
import { withMeasureName } from '#ui/components/Table/utils/withMeasureName.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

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
  const initialSorting = use(InitialSortingContext) ?? [];
  const isDefaultSortingActive = useMetaStore(
    (state) => state.isDefaultSortingActive === true,
  );
  const restore = useRestoreStartingSort();
  const isStartingSort =
    isDefaultSortingActive ||
    hasSameSorting({ left: [...initialSorting], right: sorting });

  return {
    labels: isStartingSort
      ? []
      : sorting.map(({ columnKey }) => {
          const column = columns.find(({ key }) => key === columnKey);

          return column === undefined
            ? columnKey
            : withMeasureName({ column, locale, translations }).label;
        }),
    restore,
  };
};
