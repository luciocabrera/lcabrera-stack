import type {
  VirtualListDataStoreState,
  VirtualListState,
} from '../VirtualList.types';

import { LIST_MAX_HEIGHT } from '../VirtualList.constants';

export const INITIAL_LIST_DATA_STATE: VirtualListDataStoreState = {
  contentMode: 'empty',
  data: [],
  filteredOptions: [],
  hasMore: false,
  isAllSelected: false,
  isLoading: false,
  isLoadingMore: false,
  selectedValues: [],
  shouldShowSelectAll: false,
  totalItems: 0,
};

export const NO_ACTIVE_INDEX = -1;

export const INITIAL_LIST_STATE: Omit<VirtualListState, 'listboxId'> = {
  activeIndex: NO_ACTIVE_INDEX,
  hasCheckboxes: true,
  hasFetchInitial: false,
  hasFetchMore: false,
  hasSelectAll: true,
  isTopAttached: false,
  listFilterMode: 'all',
  listMaxHeight: LIST_MAX_HEIGHT,
  searchTerm: '',
  shouldFillHeight: false,
  shouldShowLoadedCount: true,
};
