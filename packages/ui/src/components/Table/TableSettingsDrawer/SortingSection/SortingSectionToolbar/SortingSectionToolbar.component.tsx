import { EraserIcon, ListOrderedIcon, RefreshIcon } from '#ui/components/Icons';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SectionToolbarButton } from '../../SectionToolbar';
import type { SortingSectionToolbarProps } from './SortingSectionToolbar.types';

import { SectionToolbar } from '../../SectionToolbar';
import {
  useClearSorting,
  useResetSorting,
  useSortByColumnOrder,
} from '../../TableDrawerContext/actions';
import { useGetColumnsSorting } from '../../TableDrawerContext/selectors';

export const SortingSectionToolbar = ({
  isBusy = false,
  variant = 'footer',
}: SortingSectionToolbarProps) => {
  const labels = useLabels();
  const sorting = useGetColumnsSorting();

  const sortByColumnOrder = useSortByColumnOrder();
  const clearSorting = useClearSorting();
  const resetSorting = useResetSorting();

  const hasSorting = sorting.length > 0;

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: ListOrderedIcon,
      key: 'order-by-column-order',
      label: labels.tableSettings.sortByColumnOrder,
      onClick: sortByColumnOrder,
    },
    {
      icon: EraserIcon,
      isDisabled: !hasSorting,
      key: 'clear',
      label: labels.tableSettings.sortingClear,
      onClick: clearSorting,
    },
    {
      icon: RefreshIcon,
      key: 'reset',
      label: labels.tableSettings.sortingReset,
      onClick: resetSorting,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
