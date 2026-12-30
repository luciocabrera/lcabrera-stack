import type { TableQuickAction } from '#ui/components/Table/Table.types';

export type TableDefaults = {
  /** What the settings button of every table offers in its menu; a table's own `quickActions` goes first. */
  readonly quickActions?: readonly TableQuickAction[];
};
