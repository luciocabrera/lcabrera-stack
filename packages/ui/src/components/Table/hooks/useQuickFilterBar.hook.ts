import { use } from 'react';

import { useGetColumns } from '../contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { resolveQuickFilterBar } from '../TableQuickFilters/resolveQuickFilterBar.util';

export const useQuickFilterBar = () => {
  const { quickFilters, savedQuickFilters } = use(TablePresentationContext);
  const columns = useGetColumns<Record<string, unknown>>();

  return resolveQuickFilterBar({
    columns,
    quickFilters,
    saved: savedQuickFilters,
  });
};
