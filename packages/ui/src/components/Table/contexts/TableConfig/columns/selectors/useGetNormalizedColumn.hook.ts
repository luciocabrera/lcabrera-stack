import type {
  DataKey,
  NormalizedColumnsState,
} from '#ui/components/Table/Table.types';

import { withLocalizedLabel } from '#ui/components/Table/utils/withLocalizedLabel.util';
import { useLabels } from '#ui/hooks/useLabels.hook';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetNormalizedColumn = <TData>(columnKey: DataKey<TData>) => {
  const labels = useLabels();
  const column = useColumnsStore<
    NormalizedColumnsState<TData>[DataKey<TData>],
    TData
  >((state) => state.normalizedColumns[columnKey]);

  return withLocalizedLabel({ column, labels });
};
