import type {
  VirtualListState,
  VirtualListUiState,
} from '../../VirtualList.types';
import type { VirtualListStateProps } from '../VirtualListContext.types';

import { LIST_MAX_HEIGHT } from '../../VirtualList.constants';
import { INITIAL_LIST_STATE } from '../VirtualListContext.constants';

type GetInitialListStateArgs = Partial<VirtualListUiState> &
  VirtualListStateProps & { readonly listboxId: string };

export const getInitialListState = ({
  activeIndex = INITIAL_LIST_STATE.activeIndex,
  avatars,
  hasCheckboxes = true,
  hasSelectAll = true,
  isTopAttached = INITIAL_LIST_STATE.isTopAttached,
  labelId,
  listboxId,
  listFilterMode = INITIAL_LIST_STATE.listFilterMode,
  listMaxHeight = LIST_MAX_HEIGHT,
  name,
  onFetchInitial,
  onFetchMore,
  searchTerm = INITIAL_LIST_STATE.searchTerm,
  shouldFillHeight = false,
  shouldShowLoadedCount = INITIAL_LIST_STATE.shouldShowLoadedCount,
}: GetInitialListStateArgs) => {
  const state: VirtualListState = {
    activeIndex,
    avatars,
    hasCheckboxes,
    hasFetchInitial: Boolean(onFetchInitial),
    hasFetchMore: Boolean(onFetchMore),
    hasSelectAll,
    isTopAttached,
    labelId,
    listboxId,
    listFilterMode,
    listMaxHeight,
    name,
    searchTerm,
    shouldFillHeight,
    shouldShowLoadedCount,
  };

  return state;
};
