import type { AvatarProps } from '#ui/components/Avatar';
import type { SelectFilter } from '#ui/types/filterOperators.types';

export type ListFilterMode = 'all' | 'selected' | 'unselected';

export type OptionAvatar = Pick<
  AvatarProps,
  'color' | 'sizes' | 'src' | 'srcSet'
>;

export type VirtualListContentMode = 'empty' | 'list' | 'loading';

export type VirtualListDataState = {
  readonly data: readonly string[];
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly isLoadingMore: boolean;
  readonly totalCount?: number;
};

export type VirtualListDataStoreState = {
  readonly contentMode: VirtualListContentMode;
  readonly data: readonly string[];
  readonly filteredOptions: readonly string[];
  readonly hasMore: boolean;
  readonly isAllSelected: boolean;
  readonly isLoading: boolean;
  readonly isLoadingMore: boolean;
  readonly selectedValues: readonly string[];
  readonly shouldShowSelectAll: boolean;
  readonly totalCount?: number;
  readonly totalItems: number;
};

export type VirtualListProps = {
  readonly dataState: VirtualListDataState;
  readonly filter?: SelectFilter;
  readonly hasCheckboxes?: boolean;
  readonly hasSelectAll?: boolean;
  readonly listMaxHeight?: string;
  readonly name?: string;
  readonly onChange: (filter?: SelectFilter) => void;
  /** Called once per mount; a new function does not fetch again, so change the `key` for that. */
  readonly onFetchInitial?: (signal: AbortSignal) => Promise<void> | void;
  readonly onFetchMore?: () => Promise<void> | void;
  readonly shouldFillHeight?: boolean;
};

export type VirtualListState = VirtualListConfigState & VirtualListUiState;

export type VirtualListUiState = {
  readonly activeIndex: number;
  readonly isTopAttached: boolean;
  readonly listFilterMode: ListFilterMode;
  readonly searchTerm: string;
};

type VirtualListConfigState = {
  readonly avatars?: ReadonlyMap<string, OptionAvatar | undefined>;
  readonly hasCheckboxes: boolean;
  readonly hasFetchInitial: boolean;
  readonly hasFetchMore: boolean;
  readonly hasSelectAll: boolean;
  readonly labelId?: string;
  readonly listboxId: string;
  readonly listMaxHeight: string;
  readonly name?: string;
  readonly shouldFillHeight: boolean;
  readonly shouldShowLoadedCount: boolean;
};
