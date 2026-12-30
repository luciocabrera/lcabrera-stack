import { use, useState } from 'react';

import {
  useGetColumnFilters,
  useGetColumns,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useGetTableIsLoading } from '#ui/components/Table/contexts/TableData/data/selectors';
import { getQuickControls } from '#ui/components/Table/TableQuickFilters/getQuickControls.util';

import { splitActiveFilters } from './utils/splitActiveFilters.util';

export const useActiveFilters = () => {
  const { quickFilters } = use(TablePresentationContext);
  const columns = useGetColumns<Record<string, unknown>>();
  const columnFilters = useGetColumnFilters<Record<string, unknown>>();
  const isLoading = useGetTableIsLoading();
  const [answered, setAnswered] = useState(columnFilters);

  if (!isLoading && answered !== columnFilters) setAnswered(columnFilters);

  return splitActiveFilters({
    columnFilters: answered,
    searchKeys: getQuickControls({ columns, quickFilters })
      .filter(({ control }) => control === 'search')
      .map(({ column }) => column.key),
  });
};
