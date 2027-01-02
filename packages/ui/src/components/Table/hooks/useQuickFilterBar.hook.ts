import { use } from 'react';

import { useGetColumns } from '../contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { resolveQuickFilterBar } from '../TableQuickFilters/resolveQuickFilterBar.util';

export const useQuickFilterBar = () => {
  const { quickFilters, quickFiltersKey, savedQuickFilters } = use(
    TablePresentationContext,
  );
  const columns = useGetColumns<Record<string, unknown>>();

  return resolveQuickFilterBar({
    canChoose: quickFiltersKey !== undefined,
    columns,
    quickFilters,
    saved: savedQuickFilters,
  });
};
