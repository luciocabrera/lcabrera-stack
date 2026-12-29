import { isTablePlaceholderRow } from '#ui/components/Table/utils/isTablePlaceholderRow.util';

import { useDataStore } from '../useDataStore.hook';

export const useGetTableHasPlaceholderRows = () =>
  useDataStore<boolean>((state) =>
    state.data.slice(0, 1).some((row) => isTablePlaceholderRow(row)),
  );
