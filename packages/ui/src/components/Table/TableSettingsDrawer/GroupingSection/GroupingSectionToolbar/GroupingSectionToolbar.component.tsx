import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import { useGetTableIsGroupingLocked } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SectionToolbarButton } from '../../SectionToolbar';
import type { GroupingSectionToolbarProps } from './GroupingSectionToolbar.types';

import { SectionToolbar } from '../../SectionToolbar';
import {
  useClearColumnAggregates,
  useClearGrouping,
  useClearGroupKeys,
  useResetColumnAggregates,
  useResetGrouping,
  useResetGroupKeys,
} from '../../TableDrawerContext/actions';
import {
  useGetGroupingAggregates,
  useGetGroupingKeys,
} from '../../TableDrawerContext/selectors';

export const GroupingSectionToolbar = ({
  isBusy = false,
  scope = 'grouping',
  variant = 'footer',
}: GroupingSectionToolbarProps) => {
  const translations = useTranslations();
  const groupingKeys = useGetGroupingKeys();
  const aggregates = useGetGroupingAggregates();
  const isGroupingLocked = useGetTableIsGroupingLocked();

  const clearGrouping = useClearGrouping();
  const resetGrouping = useResetGrouping();
  const clearGroupKeys = useClearGroupKeys();
  const resetGroupKeys = useResetGroupKeys();
  const clearColumnAggregates = useClearColumnAggregates();
  const resetColumnAggregates = useResetColumnAggregates();

  if (isGroupingLocked) return;

  const scoped = {
    aggregates: {
      clear: clearColumnAggregates,
      clearLabel: translations.grouping.aggregatesClear,
      isEmpty: aggregates.length === 0,
      reset: resetColumnAggregates,
      resetLabel: translations.grouping.aggregatesReset,
    },
    grouping: {
      clear: clearGrouping,
      clearLabel: translations.grouping.clear,
      isEmpty: groupingKeys.length === 0 && aggregates.length === 0,
      reset: resetGrouping,
      resetLabel: translations.grouping.reset,
    },
    keys: {
      clear: clearGroupKeys,
      clearLabel: translations.grouping.keysClear,
      isEmpty: groupingKeys.length === 0,
      reset: resetGroupKeys,
      resetLabel: translations.grouping.keysReset,
    },
  }[scope];

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: EraserIcon,
      isDisabled: scoped.isEmpty,
      label: scoped.clearLabel,
      onClick: scoped.clear,
    },
    {
      icon: RefreshIcon,
      label: scoped.resetLabel,
      onClick: scoped.reset,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
