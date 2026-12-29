import { useEffect, useEffectEvent } from 'react';

import type { ColumnFiltersState } from '../Table.types';

import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';

type AppliedFiltersChange = {
  readonly applied: ColumnFiltersState;
  readonly next: ColumnFiltersState;
};

export const useAppliedFiltersChange = (
  onChange: (change: AppliedFiltersChange) => void,
) => {
  const { columnsStore } = useTableConfigContextValue();
  const handleChange = useEffectEvent(onChange);

  useEffect(() => {
    let applied = columnsStore.get().columnFilters;

    return columnsStore.subscribe(() => {
      const next = columnsStore.get().columnFilters;

      if (next === applied) return;

      handleChange({ applied, next });
      applied = next;
    });
  }, [columnsStore]);
};
