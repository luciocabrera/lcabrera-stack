import {
  CollapseAllIcon,
  EraserIcon,
  ExpandAllIcon,
  RefreshIcon,
} from '#ui/components/Icons';
import { useSetTableSettingsExpandedFilters } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import { useGetTableSettingsExpandedFilters } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SectionToolbarButton } from '../../SectionToolbar';
import type { FiltersSectionToolbarProps } from './FiltersSectionToolbar.types';

import { SectionToolbar } from '../../SectionToolbar';
import {
  useClearFilters,
  useResetFilters,
} from '../../TableDrawerContext/actions';
import { useGetColumnFilters } from '../../TableDrawerContext/selectors';
import { areAllFiltersExpanded } from '../utils/areAllFiltersExpanded.util';

export const FiltersSectionToolbar = ({
  isBusy = false,
  variant = 'footer',
}: FiltersSectionToolbarProps) => {
  const translations = useTranslations();
  const filters = useGetColumnFilters();
  const expandedFilters = useGetTableSettingsExpandedFilters();

  const clearFilters = useClearFilters();
  const resetFilters = useResetFilters();
  const setExpandedFilters = useSetTableSettingsExpandedFilters();

  const filterKeys = Object.keys(filters);
  const hasFilters = filterKeys.length > 0;
  const hasExpandedFilters = expandedFilters.length > 0;
  const isExpandAllDisabled =
    !hasFilters || areAllFiltersExpanded({ expandedFilters, filterKeys });

  const handleClear = () => {
    clearFilters();
    setExpandedFilters([]);
  };

  const handleExpandAll = () => {
    setExpandedFilters(filterKeys);
  };

  const handleCollapseAll = () => {
    setExpandedFilters([]);
  };

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: EraserIcon,
      isDisabled: !hasFilters,
      label: translations.tableSettings.filtersClear,
      onClick: handleClear,
    },
    {
      icon: RefreshIcon,
      label: translations.tableSettings.filtersReset,
      onClick: resetFilters,
    },
    {
      icon: ExpandAllIcon,
      isDisabled: isExpandAllDisabled,
      label: translations.tableSettings.filtersExpandAll,
      onClick: handleExpandAll,
    },
    {
      icon: CollapseAllIcon,
      isDisabled: !hasExpandedFilters,
      label: translations.tableSettings.filtersCollapseAll,
      onClick: handleCollapseAll,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
