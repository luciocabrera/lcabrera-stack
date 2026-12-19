import type { TableAggregateFn } from '#ui/components/Table/Table.types';

import {
  BarChartIcon,
  CollapseAllIcon,
  EraserIcon,
  ExpandAllIcon,
  GroupRowsIcon,
  MenuCloseIcon,
  UngroupRowsIcon,
} from '#ui/components/Icons';

import type { CommandDescriptor, CommandId } from '../commands.types';

export const GROUP_BY_COLUMN_COMMAND = {
  icon: GroupRowsIcon,
  id: 'column.group.by' as CommandId,
} satisfies CommandDescriptor;

export const REMOVE_GROUP_KEY_COMMAND = {
  icon: MenuCloseIcon,
  id: 'column.group.remove' as CommandId,
} satisfies CommandDescriptor;

export const CLEAR_GROUPING_COMMAND = {
  icon: UngroupRowsIcon,
  id: 'column.group.clear' as CommandId,
} satisfies CommandDescriptor;

export const EXPAND_ALL_GROUPS_COMMAND = {
  icon: ExpandAllIcon,
  id: 'group.expand.all' as CommandId,
} satisfies CommandDescriptor;

export const COLLAPSE_ALL_GROUPS_COMMAND = {
  icon: CollapseAllIcon,
  id: 'group.collapse.all' as CommandId,
} satisfies CommandDescriptor;

export const EXPAND_GROUP_LEVEL_COMMAND = {
  icon: ExpandAllIcon,
  id: 'column.group.expand.level' as CommandId,
} satisfies CommandDescriptor;

export const COLLAPSE_GROUP_LEVEL_COMMAND = {
  icon: CollapseAllIcon,
  id: 'column.group.collapse.level' as CommandId,
} satisfies CommandDescriptor;

export const AGGREGATE_COMMANDS: Record<TableAggregateFn, CommandDescriptor> = {
  avg: {
    icon: BarChartIcon,
    id: 'column.aggregate.avg' as CommandId,
  },
  boolAnd: {
    icon: BarChartIcon,
    id: 'column.aggregate.boolAnd' as CommandId,
  },
  boolOr: {
    icon: BarChartIcon,
    id: 'column.aggregate.boolOr' as CommandId,
  },
  count: {
    icon: BarChartIcon,
    id: 'column.aggregate.count' as CommandId,
  },
  countDistinct: {
    icon: BarChartIcon,
    id: 'column.aggregate.countDistinct' as CommandId,
  },
  max: {
    icon: BarChartIcon,
    id: 'column.aggregate.max' as CommandId,
  },
  min: {
    icon: BarChartIcon,
    id: 'column.aggregate.min' as CommandId,
  },
  sum: {
    icon: BarChartIcon,
    id: 'column.aggregate.sum' as CommandId,
  },
};

export const CLEAR_COLUMN_AGGREGATE_COMMAND = {
  icon: EraserIcon,
  id: 'column.aggregate.clear' as CommandId,
} satisfies CommandDescriptor;
