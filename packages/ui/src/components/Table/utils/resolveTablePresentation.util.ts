import type { TitleLevel } from '#ui/components/Title/Title.types';

import type {
  TableActiveFilterChips,
  TableCompactBelow,
  TableCompactLayout,
  TableEmptySearch,
  TableFeatures,
  TableLayoutMode,
  TableSortMode,
  TableVerticalAlign,
  TableViewMode,
} from '../Table.types';
import type { DeclaredQuickFilter } from '../TableQuickFilters/TableQuickFilters.types';

type ResolveTablePresentationArgs = {
  readonly activeFilterChips?: TableActiveFilterChips;
  readonly compactBelow?: TableCompactBelow;
  readonly compactLayout?: TableCompactLayout;
  readonly emptySearch?: TableEmptySearch;
  readonly features?: TableFeatures;
  readonly hasColumnLines?: boolean;
  readonly isStriped?: boolean;
  readonly layout?: TableLayoutMode;
  readonly quickFilters?: readonly DeclaredQuickFilter[];
  readonly sortMode?: TableSortMode;
  readonly titleLevel?: TitleLevel;
  readonly verticalAlign?: TableVerticalAlign;
  readonly viewMode?: TableViewMode;
  readonly viewSwitchKey?: string;
};

export const resolveTablePresentation = ({
  activeFilterChips,
  compactBelow = '40rem',
  compactLayout = 'none',
  emptySearch = {},
  features = {},
  hasColumnLines = true,
  isStriped = true,
  layout = 'virtual',
  quickFilters = [],
  sortMode = 'multiple',
  titleLevel = 2,
  verticalAlign = 'middle',
  viewMode = 'adaptive',
  viewSwitchKey,
}: ResolveTablePresentationArgs) => {
  const isOnByDefault = layout === 'virtual';
  const hasCards = layout === 'static' && compactLayout === 'cards';

  return {
    activeFilterChips:
      activeFilterChips ??
      (quickFilters.length === 0 ? undefined : 'hidden-in-bar'),
    compactBelow,
    compactLayout: hasCards ? compactLayout : 'none',
    emptySearch,
    features: {
      columnMenu: features.columnMenu ?? isOnByDefault,
      resize: features.resize ?? isOnByDefault,
      settings: features.settings ?? isOnByDefault,
      sortSign: features.sortSign ?? true,
      toolbar: features.toolbar ?? isOnByDefault,
    },
    hasColumnLines,
    isStriped,
    layout,
    quickFilters,
    sortMode,
    titleLevel,
    verticalAlign: layout === 'static' ? verticalAlign : 'middle',
    viewMode,
    viewSwitchKey: hasCards ? viewSwitchKey : undefined,
  };
};
