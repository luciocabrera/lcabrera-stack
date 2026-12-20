import type { SortingState } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableDrawerContextValue } from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/useTableDrawerContextValue.hook';
import { orderColumnsByKeys } from '#ui/components/Table/utils/orderColumnsByKeys.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useColumnOrderSectionContextValue } from '../useColumnOrderSectionContextValue.hook';
import { buildOrderBySorting } from './utils/buildOrderBySorting.util';
import { readPinActionState } from './utils/readPinActionState.util';
import { resolveOrderConflictUpdate } from './utils/resolveOrderConflictUpdate.util';

export const useOrderBySorting = () => {
  const translations = useTranslations();
  const { columnsStore: tableColumnsStore } = useTableConfigContextValue();
  const { columnsStore: drawerColumnsStore } = useTableDrawerContextValue();
  const { modalsStore } = useColumnOrderSectionContextValue();

  return () => {
    const drawerState = drawerColumnsStore.get();
    const {
      columnPinning,
      columns,
      columnsOrder,
      staticKeys: rawStaticKeys,
    } = readPinActionState({
      drawerState,
      tableState: tableColumnsStore.get(),
    });
    const sorting = drawerState?.sorting ?? ([] as SortingState);
    const staticKeys = rawStaticKeys ?? new Set<string>();

    const renderedOrder = orderColumnsByKeys({
      columnOrder: columnsOrder,
      columns,
    }).map((column) => column.key);

    const newOrder = buildOrderBySorting({
      columnOrder: renderedOrder,
      sorting,
      staticKeys,
    });

    const resolvedUpdate = resolveOrderConflictUpdate({
      columnPinning,
      conflictDescription: translations.pinning.orderConflictSorted,
      newOrder,
      staticKeys,
    });

    if (resolvedUpdate.kind === 'apply-order') {
      drawerColumnsStore.set({ columnOrder: newOrder });
      return;
    }

    modalsStore.set({
      orderConflict: resolvedUpdate.orderConflict,
    });
  };
};
