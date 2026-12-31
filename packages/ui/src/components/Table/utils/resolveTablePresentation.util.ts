import type { TitleLevel } from '#ui/components/Title/Title.types';

import type {
  TableActiveFilterChips,
  TableCompactBelow,
  TableCompactLayout,
  TableEmptyNotice,
  TableEmptySearch,
  TableFeatures,
  TableLayoutMode,
  TableQuickAction,
  TableSortMode,
  TableVerticalAlign,
  TableViewMode,
} from '../Table.types';
import type { DeclaredQuickFilter } from '../TableQuickFilters/TableQuickFilters.types';

export type TablePresentation = ReturnType<typeof resolveTablePresentation>;

type ListOfferedActionsArgs = {
  readonly sortSignKey?: string;
  readonly viewSwitchKey?: string;
};

type ResolveTablePresentationArgs = {
  readonly activeFilterChips?: TableActiveFilterChips;
  readonly compactBelow?: TableCompactBelow;
  readonly compactLayout?: TableCompactLayout;
  readonly emptyNotice?: TableEmptyNotice;
  readonly emptySearch?: TableEmptySearch;
  readonly features?: TableFeatures;
  readonly hasColumnLines?: boolean;
  readonly isStriped?: boolean;
  readonly layout?: TableLayoutMode;
  readonly quickActions?: TableQuickActionsChoice;
  readonly quickFilterChoice?: TableQuickFilterChoice;
  readonly quickFilters?: readonly DeclaredQuickFilter[];
  readonly sortMode?: TableSortMode;
  readonly sortSign?: TableSortSignChoice;
  readonly titleLevel?: TitleLevel;
  readonly verticalAlign?: TableVerticalAlign;
  readonly viewMode?: TableViewMode;
  readonly viewSwitchKey?: string;
};

type TableQuickActionsChoice = {
  readonly defaults?: readonly TableQuickAction[];
  readonly key?: string;
  readonly saved?: readonly TableQuickAction[];
};

type TableQuickFilterChoice = {
  readonly canChoose?: boolean;
  readonly key?: string;
  readonly saved?: readonly string[];
};

type TableSortSignChoice = {
  readonly isHidden?: boolean;
  readonly key?: string;
};

type ToQuickFiltersKeyArgs = {
  readonly canChoose: boolean;
  readonly hasSettings: boolean;
  readonly key?: string;
  readonly quickFilters: readonly DeclaredQuickFilter[];
};

const listOfferedActions = ({
  sortSignKey,
  viewSwitchKey,
}: ListOfferedActionsArgs): readonly TableQuickAction[] => [
  ...(viewSwitchKey === undefined ? [] : (['view'] as const)),
  ...(sortSignKey === undefined ? [] : (['sortSigns'] as const)),
];

const toDefaultFilterChips = (quickFilters: readonly DeclaredQuickFilter[]) =>
  quickFilters.length === 0 ? undefined : 'hidden-in-bar';

const toQuickFiltersKey = ({
  canChoose,
  hasSettings,
  key,
  quickFilters,
}: ToQuickFiltersKeyArgs) => {
  const [firstQuickFilter] = quickFilters;

  return canChoose && hasSettings && firstQuickFilter !== undefined
    ? key
    : undefined;
};

export const resolveTablePresentation = ({
  activeFilterChips,
  compactBelow = '40rem',
  compactLayout = 'none',
  emptyNotice = {},
  emptySearch = {},
  features = {},
  hasColumnLines = true,
  isStriped = true,
  layout = 'virtual',
  quickActions = {},
  quickFilterChoice: {
    canChoose = true,
    key: choiceKey,
    saved: savedFilters,
  } = {},
  quickFilters = [],
  sortMode = 'multiple',
  sortSign = {},
  titleLevel = 2,
  verticalAlign = 'middle',
  viewMode = 'adaptive',
  viewSwitchKey,
}: ResolveTablePresentationArgs) => {
  const {
    defaults: quickActionDefaults = [],
    saved: savedActions = quickActionDefaults,
  } = quickActions;
  const pickedActions = new Set(savedActions);
  const isOnByDefault = layout === 'virtual';
  const hasColumnMenu = features.columnMenu ?? isOnByDefault;
  const hasSortSign = features.sortSign ?? true;
  const hasCards = layout === 'static' && compactLayout === 'cards';

  const sortSignKey = hasColumnMenu && hasSortSign ? sortSign.key : undefined;
  const ownViewSwitchKey = hasCards ? viewSwitchKey : undefined;
  const hasSettings = features.settings ?? isOnByDefault;
  const quickFiltersKey = toQuickFiltersKey({
    canChoose,
    hasSettings,
    key: choiceKey,
    quickFilters,
  });
  const offeredActions = listOfferedActions({
    sortSignKey,
    viewSwitchKey: ownViewSwitchKey,
  });

  return {
    activeFilterChips: activeFilterChips ?? toDefaultFilterChips(quickFilters),
    compactBelow,
    compactLayout: hasCards ? compactLayout : 'none',
    emptyNotice,
    emptySearch,
    features: {
      columnMenu: hasColumnMenu,
      details: features.details ?? false,
      resize: features.resize ?? isOnByDefault,
      settings: hasSettings,
      sortSign: hasSortSign && sortSign.isHidden !== true,
      toolbar: features.toolbar ?? isOnByDefault,
    },
    hasColumnLines,
    isStriped,
    layout,
    offeredActions,
    quickActionDefaults,
    quickActions: offeredActions.filter((action) => pickedActions.has(action)),
    quickActionsKey: quickActions.key,
    quickFilters,
    quickFiltersKey,
    savedQuickFilters: quickFiltersKey === undefined ? undefined : savedFilters,
    sortMode,
    sortSignKey,
    titleLevel,
    verticalAlign: layout === 'static' ? verticalAlign : 'middle',
    viewMode,
    viewSwitchKey: ownViewSwitchKey,
  };
};
