import type {
  TableDensity,
  TableGroupFold,
  TableGroupingMode,
  TableQuickAction,
  TableSettingsTabRole,
  TableTotalsPlacement,
  TableViewMode,
} from '#ui/components/Table/Table.types';

import type {
  OrderConflictResolution,
  UnpinConflictResolution,
} from './pinningPreferences.types';
import type { PinConflictResolution, PinSide } from './ui.types';

export type GlobalGroupingPreferences = {
  readonly defaultFold?: TableGroupFold;
  readonly mode?: TableGroupingMode;
  readonly totalsPlacement?: TableTotalsPlacement;
};

export type GlobalNavigationCollapsedPreference = 'collapsed' | 'expanded';

export type GlobalNavigationPreferences = {
  readonly collapsed?: GlobalNavigationCollapsedPreference;
  /** Keyed by the group's `id`; a group the reader never folded or unfolded is absent. */
  readonly groups?: GlobalNavigationGroupFolds;
  readonly size?: GlobalNavigationSizePreference;
};

export type GlobalNavigationSizePreference =
  | 'compact'
  | 'large'
  | 'medium'
  | 'small';

export type GlobalPinningPreferences = {
  readonly orderConflictResolution?: OrderConflictResolution;
  readonly pinConflictResolution?: PinConflictResolution;
  readonly pinSide?: PinSide;
  readonly unpinConflictResolution?: UnpinConflictResolution;
};

export type GlobalSettingsState = {
  readonly grouping: GlobalGroupingPreferences;
  readonly navigation: GlobalNavigationPreferences;
  readonly pinning: GlobalPinningPreferences;
  readonly tableDisplay: GlobalTableDisplayPreferences;
  readonly tablePanel: GlobalTablePanelPreferences;
  /** Saved in a cookie of its own, so widths can never push out the other settings. */
  readonly tableWidths?: SavedTableWidths;
};

export type GlobalTableDisplayPreferences = {
  readonly density?: TableDensity;
  readonly headerDensity?: TableDensity;
  /** Keyed like `sortSigns`; an empty list turns them off, and a table that follows the app is absent. */
  readonly quickActions?: GlobalTableQuickActions;
  /** Keyed like `quickActions`: the columns the reader put in the bar, in order, without those that never leave it. */
  readonly quickFilters?: GlobalTableQuickFilters;
  /** Keyed like `views`, or by a table's `persistenceKey`; a table that shows its sort signs is absent. */
  readonly sortSigns?: GlobalTableSortSigns;
  readonly titleDensity?: TableDensity;
  /** Keyed by a table's `viewSwitchKey`; a table shown in its own `viewMode` is absent. */
  readonly views?: GlobalTableViews;
};

export type GlobalTablePanelPreferences = {
  readonly settingsTabOrder?: readonly TableSettingsTabRole[];
};

/** One text per table, the one changed last first: a short name for the table, then one for each column with its width. */
export type SavedTableWidths = readonly string[];

type GlobalNavigationGroupFolds = Readonly<
  Record<string, GlobalNavigationCollapsedPreference>
>;

type GlobalTableQuickActions = Readonly<
  Record<string, readonly TableQuickAction[]>
>;

type GlobalTableQuickFilters = Readonly<Record<string, readonly string[]>>;

type GlobalTableSortSigns = Readonly<Record<string, 'hidden'>>;

type GlobalTableViews = Readonly<Record<string, TableViewMode>>;
