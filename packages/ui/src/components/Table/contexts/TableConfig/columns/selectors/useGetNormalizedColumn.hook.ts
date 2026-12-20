import type {
  DataKey,
  NormalizedColumnsState,
} from '#ui/components/Table/Table.types';

import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook';
import { withLocalizedLabel } from '#ui/components/Table/utils/withLocalizedLabel.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetNormalizedColumn = <TData>(columnKey: DataKey<TData>) => {
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const column = useColumnsStore<
    NormalizedColumnsState<TData>[DataKey<TData>],
    TData
  >((state) => state.normalizedColumns[columnKey]);

  return withLocalizedLabel({ column, locale, translations });
};
