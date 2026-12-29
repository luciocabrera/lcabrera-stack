import { OLAP_GROUP_ROW_FIELD } from '@lcabrera/api/olap/olap.constants';

import type { TitleSize } from '#ui/components/Title/Title.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';
import { ICON_SIZE_SM } from '#ui/design-system/constants/iconSizes.constants';

import type {
  TableAggregateFn,
  TableColumnLayoutLock,
  TableDensity,
  TableDensityStep,
  TableGroupFold,
  TableGroupingMode,
  TableGroupKeyRefusalReason,
  TableGroupRow,
  TableSettingsTabRole,
  TableTotalsPlacement,
  TableViewMode,
} from './Table.types';

import { toSettingsTabRoleLabels } from './utils/toSettingsTabRoleLabels.util';

export const DEFAULT_MIN_COLUMN_WIDTH = 60;

export const SORT_SIGN_SIZE = ICON_SIZE_SM;

const SORT_SIGN_GAP = 2;

export const SORT_SIGN_ROOM = SORT_SIGN_SIZE + SORT_SIGN_GAP;

export const DEFAULT_MAX_COLUMN_WIDTH = 600;

export const DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH = 200;

export const DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH = DEFAULT_MAX_COLUMN_WIDTH;

export const COLUMN_RESIZE_KEYBOARD_STEP = 8;

export const COLUMN_RESIZE_KEYBOARD_COARSE_STEP = 40;

export const DEFAULT_PLACEHOLDER_ROW_COUNT = 50;

export const DEFAULT_ROW_HEIGHT = 32;

export const DEFAULT_TABLE_DENSITY = 'compact' satisfies TableDensity;

export const TABLE_DENSITY_LEVELS = [
  'dense',
  'compact',
  'comfortable',
  'spacious',
] as const satisfies readonly TableDensity[];

export const TABLE_DENSITY_LABELS: Readonly<Record<TableDensity, string>> =
  DEFAULT_TRANSLATIONS.densities;

export const TABLE_DENSITY_SCALE = {
  comfortable: {
    bodyFontSize: 'fontSizeSm',
    headerBandFontSize: 'fontSizeXs',
    headerFontSize: 'fontSizeSm',
    paddingInline: 'sm',
    rowHeight: 40,
  },
  compact: {
    bodyFontSize: 'fontSizeSm',
    headerBandFontSize: 'fontSizeXs',
    headerFontSize: 'fontSizeSm',
    paddingInline: 'xs',
    rowHeight: DEFAULT_ROW_HEIGHT,
  },
  dense: {
    bodyFontSize: 'fontSizeXs',
    headerBandFontSize: 'fontSizeXs',
    headerFontSize: 'fontSizeXs',
    paddingInline: 'xxs',
    rowHeight: 24,
  },
  spacious: {
    bodyFontSize: 'fontSizeMd',
    headerBandFontSize: 'fontSizeXs',
    headerFontSize: 'fontSizeSm',
    paddingInline: 'md',
    rowHeight: 48,
  },
} as const satisfies Readonly<Record<TableDensity, TableDensityStep>>;

export const TABLE_TITLE_DENSITY_SIZE = {
  comfortable: 'lg',
  compact: 'md',
  dense: 'sm',
  spacious: 'xl',
} as const satisfies Readonly<Record<TableDensity, TitleSize>>;

export const INITIAL_PAGE_SIZE = 50;
export const LOAD_MORE_PAGE_SIZE = 150;
export const DEFAULT_FILTER_PAGE_SIZE = 50;
export const INFINITE_SCROLL_THRESHOLD = 200;

export const FILTER_OPTIONS_TIMEOUT_MS = 30_000;

export const DEFAULT_OVERSCAN = 20;

export const IS_PREFETCH_ENABLED = true;

export const PRIMARY_KEY_ID_DELIMITER = '_';

export const ACTIONS_COLUMN_KEY = 'actions';

export const TABLE_SETTINGS_TAB_ROLES: readonly TableSettingsTabRole[] = [
  'general',
  'columns',
  'filters',
  'sorting',
  'grouping',
  'details',
  'display',
];

export const TABLE_SETTINGS_TAB_ROLE_LABELS: Record<
  TableSettingsTabRole,
  string
> = toSettingsTabRoleLabels(DEFAULT_TRANSLATIONS.tableSettings);

export const TABLE_SETTINGS_TAB_ROLE_BY_KEY: Readonly<
  Record<string, TableSettingsTabRole>
> = {
  columns: 'columns',
  details: 'details',
  display: 'display',
  filter: 'filters',
  filters: 'filters',
  general: 'general',
  grouping: 'grouping',
  pinning: 'columns',
  sorting: 'sorting',
};

export const TABLE_GROUP_ROW_FIELD: keyof TableGroupRow = OLAP_GROUP_ROW_FIELD;

export const MAX_TABLE_GROUP_KEYS = 4;

export const MAX_TABLE_COUNT_DISTINCT_AGGREGATES = 1;

export const TABLE_AGGREGATE_LABELS: Record<TableAggregateFn, string> =
  DEFAULT_TRANSLATIONS.aggregates;

export const TABLE_AGGREGATE_FNS: readonly TableAggregateFn[] = [
  'count',
  'countDistinct',
  'sum',
  'avg',
  'min',
  'max',
  'boolAnd',
  'boolOr',
];

export const TABLE_GROUP_NO_AGGREGATE_GLYPH = '—';

export const TABLE_GROUPING_MODES: readonly TableGroupingMode[] = [
  'flat',
  'rollup',
];

export const TABLE_GROUPING_MODE_LABELS: Record<TableGroupingMode, string> =
  DEFAULT_TRANSLATIONS.groupingModes;

export const TABLE_GROUP_KEY_REFUSAL_LABELS: Record<
  TableGroupKeyRefusalReason,
  string
> = DEFAULT_TRANSLATIONS.groupKeyRefusals;

export const TABLE_COLUMN_LAYOUT_LOCK_LABELS: Record<
  TableColumnLayoutLock,
  string
> = DEFAULT_TRANSLATIONS.columnLayoutLocks;

export const TABLE_TOTALS_PLACEMENTS: readonly TableTotalsPlacement[] = [
  'last',
  'first',
];

export const TABLE_TOTALS_PLACEMENT_LABELS: Record<
  TableTotalsPlacement,
  string
> = DEFAULT_TRANSLATIONS.totalsPlacements;

export const TABLE_GROUP_FOLDS: readonly TableGroupFold[] = [
  'expanded',
  'collapsed',
];

export const TABLE_GROUP_FOLD_LABELS: Record<TableGroupFold, string> =
  DEFAULT_TRANSLATIONS.groupFolds;

export const TABLE_TOTALS_PLACEMENT_PARAM = 'totals';

export const TABLE_NESTED_URL_STATE_PREFIX = 'nested.';

export const TABLE_SHAREABLE_AGGREGATE_FNS: readonly TableAggregateFn[] = [
  'count',
  'sum',
];

export const TABLE_SHARE_UNAVAILABLE_GLYPH = '—';

export const TABLE_VIEW_MODES = [
  'adaptive',
  'table',
  'cards',
] as const satisfies readonly TableViewMode[];
