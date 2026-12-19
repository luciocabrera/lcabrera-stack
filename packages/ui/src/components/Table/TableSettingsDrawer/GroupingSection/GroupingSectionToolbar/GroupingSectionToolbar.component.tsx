import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import { useGetTableIsGroupingLocked } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useLabels } from '#ui/hooks/useLabels.hook';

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
  const labels = useLabels();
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
      clearLabel: labels.grouping.aggregatesClear,
      isEmpty: aggregates.length === 0,
      reset: resetColumnAggregates,
      resetLabel: labels.grouping.aggregatesReset,
    },
    grouping: {
      clear: clearGrouping,
      clearLabel: labels.grouping.clear,
      isEmpty: groupingKeys.length === 0 && aggregates.length === 0,
      reset: resetGrouping,
      resetLabel: labels.grouping.reset,
    },
    keys: {
      clear: clearGroupKeys,
      clearLabel: labels.grouping.keysClear,
      isEmpty: groupingKeys.length === 0,
      reset: resetGroupKeys,
      resetLabel: labels.grouping.keysReset,
    },
  }[scope];

  const buttons: readonly SectionToolbarButton[] = [
    {
      icon: EraserIcon,
      isDisabled: scoped.isEmpty,
      key: 'clear',
      label: scoped.clearLabel,
      onClick: scoped.clear,
    },
    {
      icon: RefreshIcon,
      key: 'reset',
      label: scoped.resetLabel,
      onClick: scoped.reset,
    },
  ];

  return <SectionToolbar buttons={buttons} isBusy={isBusy} variant={variant} />;
};
