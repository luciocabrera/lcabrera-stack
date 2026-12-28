import type { TitleLevel } from '#ui/components/Title/Title.types';

import type {
  TableCompactBelow,
  TableCompactLayout,
  TableFeatures,
  TableLayoutMode,
  TableSortMode,
  TableVerticalAlign,
} from '../Table.types';

type ResolveTablePresentationArgs = {
  readonly compactBelow?: TableCompactBelow;
  readonly compactLayout?: TableCompactLayout;
  readonly features?: TableFeatures;
  readonly hasColumnLines?: boolean;
  readonly isStriped?: boolean;
  readonly layout?: TableLayoutMode;
  readonly sortMode?: TableSortMode;
  readonly titleLevel?: TitleLevel;
  readonly verticalAlign?: TableVerticalAlign;
};

export const resolveTablePresentation = ({
  compactBelow = '40rem',
  compactLayout = 'none',
  features = {},
  hasColumnLines = true,
  isStriped = true,
  layout = 'virtual',
  sortMode = 'multiple',
  titleLevel = 2,
  verticalAlign = 'middle',
}: ResolveTablePresentationArgs) => {
  const isOnByDefault = layout === 'virtual';

  return {
    compactBelow,
    compactLayout: layout === 'static' ? compactLayout : 'none',
    features: {
      columnMenu: features.columnMenu ?? isOnByDefault,
      resize: features.resize ?? isOnByDefault,
      settings: features.settings ?? isOnByDefault,
      toolbar: features.toolbar ?? isOnByDefault,
    },
    hasColumnLines,
    isStriped,
    layout,
    sortMode,
    titleLevel,
    verticalAlign: layout === 'static' ? verticalAlign : 'middle',
  };
};
