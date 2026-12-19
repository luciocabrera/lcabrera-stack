import type { DraggableItem } from '#ui/components/DraggableList';
import type { ColumnOrderState } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import {
  recalculatePinSides,
  restoreStaticColumnOrder,
} from '#ui/components/Table/TableSettingsDrawer/ColumnOrderSection/utils';
import { useTableDrawerContextValue } from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/useTableDrawerContextValue.hook';
import { useGetGlobalOrderConflictResolutionPreference } from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useColumnOrderSectionContextValue } from '../useColumnOrderSectionContextValue.hook';
import { useAcceptOrderConflict } from './useAcceptOrderConflict.hook';
import { resolveOrderConflictUpdate } from './utils/resolveOrderConflictUpdate.util';

export const useReorderColumns = () => {
  const translations = useTranslations();
  const { columnsStore: tableColumnsStore } = useTableConfigContextValue();
  const { columnsStore: drawerColumnsStore } = useTableDrawerContextValue();
  const { modalsStore } = useColumnOrderSectionContextValue();
  const orderConflictResolutionPreference =
    useGetGlobalOrderConflictResolutionPreference();
  const acceptOrderConflict = useAcceptOrderConflict();

  return (reorderedItems: DraggableItem[]) => {
    const drawerColumnsState = drawerColumnsStore.get();
    const currentOrder =
      drawerColumnsState?.columnOrder ?? ([] as ColumnOrderState);
    const staticKeys = tableColumnsStore.get()?.staticKeys ?? new Set<string>();

    const finalOrder = restoreStaticColumnOrder({
      currentOrder,
      newOrder: reorderedItems.map((item) => item.id) as ColumnOrderState,
      staticKeys,
    });

    const columnPinning = drawerColumnsState?.columnPinning ?? {
      left: [],
      right: [],
    };

    const recalculatedPinning = recalculatePinSides({
      columnPinning,
      newOrder: finalOrder,
      staticKeys,
    });

    const resolvedUpdate = resolveOrderConflictUpdate({
      columnPinning: recalculatedPinning,
      conflictDescription: translations.pinning.orderConflictDragged,
      newOrder: finalOrder,
      orderConflictResolutionPreference,
      staticKeys,
    });

    if (resolvedUpdate.kind === 'apply-order') {
      drawerColumnsStore.set({
        columnOrder: resolvedUpdate.newOrder,
        columnPinning: resolvedUpdate.pendingPinning,
      });
      return;
    }

    modalsStore.set({
      orderConflict: resolvedUpdate.orderConflict,
    });

    if (resolvedUpdate.kind === 'auto-accept-conflict') {
      acceptOrderConflict(resolvedUpdate.resolution);
    }
  };
};
