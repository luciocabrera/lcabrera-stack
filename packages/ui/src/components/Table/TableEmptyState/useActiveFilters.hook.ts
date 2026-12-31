import { useState } from 'react';

import { useGetColumnFilters } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetTableIsLoading } from '#ui/components/Table/contexts/TableData/data/selectors';
import { useQuickFilterBar } from '#ui/components/Table/hooks/useQuickFilterBar.hook';

import { splitActiveFilters } from './utils/splitActiveFilters.util';

export const useActiveFilters = () => {
  const { controls } = useQuickFilterBar();
  const columnFilters = useGetColumnFilters<Record<string, unknown>>();
  const isLoading = useGetTableIsLoading();
  const [answered, setAnswered] = useState(columnFilters);

  if (!isLoading && answered !== columnFilters) setAnswered(columnFilters);

  return splitActiveFilters({
    columnFilters: answered,
    searchKeys: controls
      .filter(({ control }) => control === 'search')
      .map(({ column }) => column.key),
  });
};
