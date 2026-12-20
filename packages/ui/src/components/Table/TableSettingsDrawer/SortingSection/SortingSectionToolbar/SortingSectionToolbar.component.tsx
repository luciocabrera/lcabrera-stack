import { EraserIcon, ListOrderedIcon, RefreshIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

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
  const translations = useTranslations();
  const sorting = useGetColumnsSorting();

  const sortByColumnOrder = useSortByColumnOrder();
  const clearSorting = useClearSorting();
  const resetSorting = useResetSorting();

  const hasSorting = sorting.length > 0;

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: ListOrderedIcon,
      label: translations.tableSettings.sortByColumnOrder,
      onClick: sortByColumnOrder,
    },
    {
      icon: EraserIcon,
      isDisabled: !hasSorting,
      label: translations.tableSettings.sortingClear,
      onClick: clearSorting,
    },
    {
      icon: RefreshIcon,
      label: translations.tableSettings.sortingReset,
      onClick: resetSorting,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
