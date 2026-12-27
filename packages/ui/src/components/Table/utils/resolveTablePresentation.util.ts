import type { TitleLevel } from '#ui/components/Title/Title.types';

import type {
  TableCompactLayout,
  TableFeatures,
  TableLayoutMode,
  TableSortMode,
} from '../Table.types';

type ResolveTablePresentationArgs = {
  readonly compactLayout?: TableCompactLayout;
  readonly features?: TableFeatures;
  readonly hasColumnLines?: boolean;
  readonly isStriped?: boolean;
  readonly layout?: TableLayoutMode;
  readonly sortMode?: TableSortMode;
  readonly titleLevel?: TitleLevel;
};

export const resolveTablePresentation = ({
  compactLayout = 'none',
  features = {},
  hasColumnLines = true,
  isStriped = true,
  layout = 'virtual',
  sortMode = 'multiple',
  titleLevel = 2,
}: ResolveTablePresentationArgs) => {
  const isOnByDefault = layout === 'virtual';

  return {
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
  };
};
