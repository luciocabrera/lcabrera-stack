import {
  ColumnsOrderIcon,
  EraserIcon,
  RefreshIcon,
} from '#ui/components/Icons';
import { useGetStaticKeys } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import {
  useClearColumnOrderSection,
  useResetColumnOrderAndVisibility,
} from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/actions';
import {
  useGetColumnOrder,
  useGetColumnPinning,
  useGetColumnsSorting,
  useGetColumnVisibility,
} from '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/selectors';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SectionToolbarButton } from '../../SectionToolbar';
import type { ColumnOrderSectionToolbarProps } from './ColumnOrderSectionToolbar.types';

import { SectionToolbar } from '../../SectionToolbar';
import { useOrderBySorting } from '../ColumnOrderSectionContext/actions';

export const ColumnOrderSectionToolbar = ({
  isBusy = false,
  variant = 'footer',
}: ColumnOrderSectionToolbarProps) => {
  const labels = useLabels();
  const sorting = useGetColumnsSorting();
  const columnOrder = useGetColumnOrder();
  const pinning = useGetColumnPinning();
  const visibility = useGetColumnVisibility();
  const staticKeys = useGetStaticKeys();

  const orderBySorting = useOrderBySorting();
  const clearColumnOrderSection = useClearColumnOrderSection();
  const resetColumnOrderAndVisibility = useResetColumnOrderAndVisibility();

  const hasSorting = sorting.length > 0;
  const hasColumnOrder = columnOrder.length > 0;
  const hasPinning = [...pinning.left, ...pinning.right].some(
    (key) => !staticKeys.has(key),
  );
  const hasHiddenColumns = visibility instanceof Set && visibility.size > 0;
  const hasClearableState = hasColumnOrder || hasPinning || hasHiddenColumns;

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: ColumnsOrderIcon,
      isDisabled: !hasSorting,
      key: 'order-by-sorting',
      label: labels.tableSettings.columnOrderBySorting,
      onClick: orderBySorting,
    },
    {
      icon: EraserIcon,
      isDisabled: !hasClearableState,
      key: 'clear',
      label: labels.tableSettings.columnOrderClear,
      onClick: clearColumnOrderSection,
    },
    {
      icon: RefreshIcon,
      key: 'reset',
      label: labels.tableSettings.columnOrderReset,
      onClick: resetColumnOrderAndVisibility,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
