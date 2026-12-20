import type {
  DataKey,
  NormalizedColumnsState,
} from '#ui/components/Table/Table.types';

import { withLocalizedLabel } from '#ui/components/Table/utils/withLocalizedLabel.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetNormalizedColumn = <TData>(columnKey: DataKey<TData>) => {
  const translations = useTranslations();
  const column = useColumnsStore<
    NormalizedColumnsState<TData>[DataKey<TData>],
    TData
  >((state) => state.normalizedColumns[columnKey]);

  return withLocalizedLabel({ column, translations });
};
