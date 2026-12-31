import type { TableQuickAction } from '#ui/components/Table/Table.types';

export type TableDefaults = {
  /** `false` keeps the bar of every table's `quickFilters` as declared; a table's own `canChooseQuickFilters` goes first. */
  readonly canChooseQuickFilters?: boolean;
  /** What the settings button of every table offers in its menu; a table's own `quickActions` goes first. */
  readonly quickActions?: readonly TableQuickAction[];
};
